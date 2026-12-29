"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Download,
  Eye,
  Feather,
  ImageDown,
  Lock,
  LogOut,
  RefreshCw,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { AnalyticsEventType, AnalyticsSummary } from "@/lib/analytics";
import BrandMark from "./BrandMark";

const FILTER_OPTIONS: Array<{ id: "all" | AnalyticsEventType; label: string }> = [
  { id: "all", label: "All" },
  { id: "page_view", label: "Views" },
  { id: "letter_composed", label: "Letters" },
  { id: "card_shared", label: "Shares" },
  { id: "png_exported", label: "PNG" },
  { id: "reveal_opened", label: "Reveals" },
  { id: "theme_selected", label: "Themes" },
  { id: "error", label: "Errors" },
];

const EVENT_LABELS: Record<AnalyticsEventType, string> = {
  page_view: "Page View",
  letter_composed: "Letter Composed",
  card_shared: "Link Shared",
  png_exported: "PNG Export",
  reveal_opened: "Reveal Opened",
  theme_selected: "Theme Picked",
  error: "Error",
};

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function prettyLabel(raw: string): string {
  return raw
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function BarList({
  title,
  items,
  emptyText = "No data yet",
}: {
  title: string;
  items: Array<{ label: string; count: number }>;
  emptyText?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="glass-atelier rounded-2xl p-5">
      <h3 className="mb-4 text-[10.5px] font-semibold tracking-[0.22em] uppercase text-gold-soft">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-xs text-ivory/45">{emptyText}</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate text-ivory/84">
                  {prettyLabel(item.label)}
                </span>
                <span className="ml-2 font-mono text-[11px] text-gold">
                  {item.count}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-ivory/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold to-gold-soft transition-all duration-500"
                  style={{ width: `${Math.max(6, (item.count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const [authState, setAuthState] = useState<"checking" | "logged_out" | "logged_in">("checking");
  const [adminEmail, setAdminEmail] = useState("");
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Login form state
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Filter & clear state
  const [filterType, setFilterType] = useState<"all" | AnalyticsEventType>("all");
  const [confirmClear, setConfirmClear] = useState(false);

  const loadStats = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/stats", {
        cache: "no-store",
        credentials: "same-origin",
      });
      const data = (await res.json()) as {
        adminEmail?: string;
        summary?: AnalyticsSummary;
        error?: string;
        configured?: boolean;
      };
      if (res.status === 503) {
        setAuthState("logged_out");
        setLoginError(
          data.error ||
            "Admin access is not configured yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel and redeploy."
        );
        setSummary(null);
        return;
      }
      if (res.status === 401 || !res.ok || !data.summary) {
        setAuthState("logged_out");
        if (!res.ok && res.status !== 401 && data.error) {
          setLoginError(data.error);
        }
        setSummary(null);
        return;
      }
      setAdminEmail(data.adminEmail || "");
      setSummary(data.summary);
      setAuthState("logged_in");
    } catch {
      setAuthState("logged_out");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/stats", { cache: "no-store", credentials: "same-origin" })
      .then(async (res) => {
        if (!active) return;
        const data = (await res.json()) as {
          adminEmail?: string;
          summary?: AnalyticsSummary;
          error?: string;
        };
        if (!active) return;
        if (res.status === 503) {
          setAuthState("logged_out");
          setLoginError(
            data.error ||
              "Admin access is not configured yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel and redeploy."
          );
          setSummary(null);
          return;
        }
        if (res.status === 401 || !res.ok || !data.summary) {
          setAuthState("logged_out");
          setSummary(null);
          return;
        }
        setAdminEmail(data.adminEmail || "");
        setSummary(data.summary);
        setAuthState("logged_in");
      })
      .catch(() => {
        if (active) setAuthState("logged_out");
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsSigningIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        adminEmail?: string;
        summary?: AnalyticsSummary;
        error?: string;
      };
      if (!res.ok) {
        setLoginError(data.error || "Sign-in failed.");
        return;
      }
      setPasswordInput("");
      if (data.summary && data.adminEmail) {
        setAdminEmail(data.adminEmail);
        setSummary(data.summary);
        setAuthState("logged_in");
        return;
      }
      await loadStats();
    } catch {
      setLoginError("Network error. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthState("logged_out");
    setSummary(null);
    setAdminEmail("");
  };

  const handleClear = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    setConfirmClear(false);
    await fetch("/api/admin/stats", { method: "DELETE" });
    await loadStats();
  };

  const handleSendTestEvent = async () => {
    try {
      await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          type: "letter_composed",
          path: "/admin",
          sceneTheme: "birthday",
          paperStock: "ivory",
          revealMode: "wax_seal",
          detail: "admin_health_test",
        }),
      });
      await loadStats();
    } catch {
      // ignore
    }
  };

  const handleExportCsv = () => {
    if (!summary) return;
    const header = [
      "timestamp",
      "type",
      "path",
      "sceneTheme",
      "paperStock",
      "revealMode",
      "device",
      "latencyMs",
      "detail",
    ];
    const rows = summary.recentEvents.map((e) =>
      [
        e.timestamp,
        e.type,
        e.path || "",
        e.sceneTheme || e.occasion || "",
        e.paperStock || "",
        e.revealMode || "",
        e.device || "",
        e.latencyMs ?? "",
        (e.detail || "").replace(/"/g, '""'),
      ]
        .map((v) => `"${v}"`)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vellum-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredEvents = useMemo(() => {
    if (!summary) return [];
    if (filterType === "all") return summary.recentEvents;
    return summary.recentEvents.filter((e) => e.type === filterType);
  }, [summary, filterType]);

  const maxDayTotal = useMemo(() => {
    if (!summary) return 1;
    return Math.max(
      1,
      ...summary.last7Days.map((d) => d.views + d.composed + d.shares)
    );
  }, [summary]);

  if (authState === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-noir text-ivory">
        <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-ivory/65">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-gold shadow-[0_0_12px_rgba(201,169,110,0.9)]" />
          Verifying access...
        </div>
      </div>
    );
  }

  // LOGIN GATE
  if (authState === "logged_out") {
    return (
      <div className="atelier-grid relative flex min-h-screen w-full flex-col items-center justify-center px-5 py-10">
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 42%, rgba(201, 169, 110, 0.12) 0%, rgba(18, 17, 16, 0.98) 76%)",
          }}
          aria-hidden="true"
        />

        <div className="mb-8 flex flex-col items-center gap-3">
          <BrandMark />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[10px] font-semibold tracking-[0.22em] uppercase text-gold">
            <Lock className="h-3 w-3" />
            Private Owner Console
          </span>
        </div>

        <form
          onSubmit={handleLogin}
          className="glass-atelier w-full max-w-md space-y-5 rounded-3xl p-6 sm:p-8"
        >
          <div className="text-center">
            <h1 className="font-editorial text-3xl font-medium text-ivory">
              Admin Sign In
            </h1>
            <p className="mt-1.5 text-xs text-ivory/58">
              Restricted solely to the configured owner email.
            </p>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[10px] font-semibold tracking-[0.2em] uppercase text-ivory/55"
              >
                Owner Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-ivory/16 bg-noir/85 px-4 py-3 text-sm text-ivory placeholder:text-ivory/35 focus:border-gold/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[10px] font-semibold tracking-[0.2em] uppercase text-ivory/55"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-ivory/16 bg-noir/85 px-4 py-3 text-sm text-ivory placeholder:text-ivory/35 focus:border-gold/70 focus:outline-none"
              />
            </div>
          </div>

          {loginError && (
            <p
              className="rounded-xl border border-gold/35 bg-gold/10 px-3.5 py-2.5 text-xs leading-relaxed text-gold-soft"
              role="alert"
            >
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSigningIn}
            className="btn-gold flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold tracking-[0.18em] uppercase disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            {isSigningIn ? "Signing In..." : "Enter Dashboard"}
          </button>

          <div className="text-center pt-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-ivory/50 transition hover:text-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Vellum
            </Link>
          </div>
        </form>
      </div>
    );
  }

  // AUTHENTICATED DASHBOARD
  const t = summary?.totals;

  return (
    <div className="atelier-grid min-h-screen w-full pb-16">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-ivory/10 bg-noir/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <BrandMark />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.18em] uppercase text-gold">
              <ShieldCheck className="h-3 w-3" />
              Admin
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden rounded-full border border-ivory/14 bg-noir-soft/60 px-3 py-1.5 text-[10.5px] text-ivory/72 md:inline-flex">
              {adminEmail}
            </span>
            <span className="rounded-full border border-ivory/14 bg-noir-soft/60 px-2.5 py-1 text-[9.5px] font-semibold tracking-[0.16em] uppercase text-gold-soft">
              {summary?.storageBackend === "redis"
                ? "Redis Cloud"
                : summary?.storageBackend === "file"
                  ? "Local Store"
                  : "Memory Mode"}
            </span>
            <button
              type="button"
              onClick={() => void loadStats()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ivory/16 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-ivory/80 transition hover:border-gold/55 hover:text-gold"
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-gold transition hover:bg-gold/20"
            >
              <Download className="h-3 w-3" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ivory/16 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-ivory/75 transition hover:border-ivory/40 hover:text-ivory"
            >
              <LogOut className="h-3 w-3" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-8 sm:pt-8">
        {/* Heading + Notice if on memory mode */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-gold">
              Live Telemetry & Activity
            </p>
            <h1 className="mt-1 font-editorial text-3xl font-medium text-ivory sm:text-5xl">
              Atelier Overview
            </h1>
          </div>
          <p className="text-xs text-ivory/55">
            {summary?.totalEvents ?? 0} total tracked events ·{" "}
            {t?.todayEvents ?? 0} today
          </p>
        </div>

        {summary?.storageBackend === "memory" && (
          <div className="rounded-2xl border border-gold/35 bg-gold/10 px-4 py-3.5 text-xs leading-relaxed text-ivory/85 space-y-2">
            <p className="font-semibold text-gold-soft">
              {summary.redisConfigured && summary.redisHealthy === false
                ? "⚠ Redis connection failed — check your UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN values."
                : "Why stats stay at 0 on Vercel (Memory Mode):"}
            </p>
            <p className="text-ivory/75">
              Vercel runs each API route in temporary, separate serverless containers—so without a database attached, events cannot be shared between{" "}
              <code className="font-mono text-gold">/studio</code> and{" "}
              <code className="font-mono text-gold">/admin</code>.
            </p>
            <p className="text-ivory/75">
              <strong className="text-ivory">Fix in 30 seconds (free):</strong> In Vercel open{" "}
              <strong>Storage → Create Database → Upstash for Redis</strong>, connect it to{" "}
              <strong>VELLUM</strong>, and <strong>Redeploy</strong>. Vercel adds{" "}
              <code className="font-mono text-gold">UPSTASH_REDIS_REST_URL</code> and{" "}
              <code className="font-mono text-gold">UPSTASH_REDIS_REST_TOKEN</code> automatically and this badge turns{" "}
              <strong className="text-gold">Redis Cloud</strong>.
            </p>
            <button
              type="button"
              onClick={() => void handleSendTestEvent()}
              className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold transition hover:bg-gold/25"
            >
              Send Test Event
            </button>
          </div>
        )}

        {/* KPI Cards Grid (2 col mobile → 4 col desktop) */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[
            { label: "Page Views", value: t?.pageViews ?? 0, icon: <Eye className="h-4 w-4 text-gold" /> },
            { label: "Letters Composed", value: t?.lettersComposed ?? 0, icon: <Feather className="h-4 w-4 text-gold" /> },
            { label: "Links Shared", value: t?.cardsShared ?? 0, icon: <Share2 className="h-4 w-4 text-gold" /> },
            { label: "PNG Exports", value: t?.pngExports ?? 0, icon: <ImageDown className="h-4 w-4 text-gold" /> },
            { label: "Reveals Opened", value: t?.revealsOpened ?? 0, icon: <Sparkles className="h-4 w-4 text-gold" /> },
            { label: "Mobile Visitors", value: `${t?.mobilePct ?? 0}%`, icon: <Smartphone className="h-4 w-4 text-gold" /> },
            { label: "Avg Draft Speed", value: `${t?.avgComposeMs ?? 0} ms`, icon: <Activity className="h-4 w-4 text-gold" /> },
            { label: "Recorded Errors", value: t?.errors ?? 0, icon: <AlertTriangle className="h-4 w-4 text-gold" /> },
          ].map((kpi) => (
            <div key={kpi.label} className="glass-atelier rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-ivory/55">
                  {kpi.label}
                </span>
                {kpi.icon}
              </div>
              <p className="mt-2.5 font-editorial text-3xl font-semibold text-ivory sm:text-4xl">
                {kpi.value}
              </p>
            </div>
          ))}
        </section>

        {/* 7-Day Activity Chart */}
        <section className="glass-atelier rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[10.5px] font-semibold tracking-[0.22em] uppercase text-gold-soft">
              Last 7 Days Activity
            </h2>
            <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.14em] text-ivory/55">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-ivory/65" /> Views
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gold" /> Letters
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gold-soft" /> Shares
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-4">
            {(summary?.last7Days ?? []).map((day) => {
              const total = day.views + day.composed + day.shares;
              const pct = Math.max(total > 0 ? 10 : 3, Math.round((total / maxDayTotal) * 100));
              return (
                <div key={day.date} className="flex flex-col items-center gap-2">
                  <span className="font-mono text-[10px] text-ivory/55">{total}</span>
                  <div className="flex h-32 w-full items-end justify-center rounded-xl bg-ivory/5 p-1.5 sm:h-40">
                    <div
                      className="w-full max-w-[34px] rounded-lg bg-gradient-to-t from-gold/80 via-gold to-gold-soft transition-all duration-500"
                      style={{ height: `${pct}%` }}
                      title={`${day.date}: ${day.views} views, ${day.composed} letters, ${day.shares} shares`}
                    />
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-ivory/60">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Distribution Breakdowns */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <BarList title="Top Event Themes" items={summary?.byScene ?? []} />
          <BarList title="Paper Stocks Used" items={summary?.byStock ?? []} />
          <BarList title="Reveal Ceremonies" items={summary?.byReveal ?? []} />
          <BarList title="Top Pages" items={summary?.byPage ?? []} />
        </section>

        {/* Recent Activity Log + Error Monitor */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-atelier rounded-2xl p-5 lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[10.5px] font-semibold tracking-[0.22em] uppercase text-gold-soft">
                Recent Activity
              </h2>
              <button
                type="button"
                onClick={handleClear}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase transition ${
                  confirmClear
                    ? "border-gold bg-gold text-noir"
                    : "border-ivory/15 text-ivory/60 hover:border-gold/55 hover:text-gold"
                }`}
              >
                <Trash2 className="h-3 w-3" />
                {confirmClear ? "Click to Confirm" : "Clear Log"}
              </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-1.5">
              {FILTER_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterType(f.id)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase transition ${
                    filterType === f.id
                      ? "border-gold bg-gold/16 text-gold"
                      : "border-ivory/12 text-ivory/62 hover:border-ivory/30"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredEvents.length === 0 ? (
              <p className="py-10 text-center text-xs text-ivory/45">
                No matching events yet. Visit the landing page or Studio to generate live data.
              </p>
            ) : (
              <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                {filteredEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col gap-1.5 rounded-xl border border-ivory/10 bg-noir/65 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider ${
                          ev.type === "error"
                            ? "bg-gold/25 text-gold-soft"
                            : "bg-ivory/10 text-ivory/85"
                        }`}
                      >
                        {EVENT_LABELS[ev.type]}
                      </span>
                      {ev.sceneTheme && (
                        <span className="text-xs text-gold-soft">
                          {prettyLabel(ev.sceneTheme)}
                        </span>
                      )}
                      {ev.paperStock && (
                        <span className="text-[11px] text-ivory/55">
                          · {prettyLabel(ev.paperStock)}
                        </span>
                      )}
                      {ev.path && (
                        <span className="font-mono text-[10.5px] text-ivory/50">
                          {ev.path}
                        </span>
                      )}
                      {ev.detail && (
                        <span className="truncate text-[11px] text-ivory/60">
                          {ev.detail}
                        </span>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5 text-[10.5px] text-ivory/45">
                      {ev.device && (
                        <span className="uppercase tracking-wider">{ev.device}</span>
                      )}
                      <span className="font-mono">{formatTime(ev.timestamp)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-atelier rounded-2xl p-5 lg:col-span-4">
            <h2 className="mb-4 flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.22em] uppercase text-gold-soft">
              <AlertTriangle className="h-3.5 w-3.5 text-gold" />
              Health & Errors
            </h2>
            {(summary?.recentErrors ?? []).length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-gold/20 bg-gold/6 py-10 text-center">
                <ShieldCheck className="mb-2 h-7 w-7 text-gold" />
                <p className="text-sm font-medium text-ivory">All Systems Healthy</p>
                <p className="mt-1 text-xs text-ivory/55">
                  Zero runtime or API errors logged.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {summary?.recentErrors.map((err) => (
                  <div
                    key={err.id}
                    className="rounded-xl border border-gold/30 bg-gold/8 p-3 text-xs"
                  >
                    <p className="font-medium text-gold-soft">
                      {err.detail || "Unexpected error"}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-ivory/50">
                      {err.path} · {formatTime(err.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
