"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import {
  AlignCenter,
  AlignLeft,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Feather,
  ImageDown,
  Palette,
  Printer,
  RefreshCw,
  Share2,
  Sparkles,
  Stamp,
} from "lucide-react";
import {
  encodeCardPayload,
  FONT_STYLE_META,
  FontStyle,
  FRAME_STYLE_META,
  FrameStyle,
  GenerateResponse,
  HERO_MORPH_CARD,
  LetterCard,
  OCCASION_META,
  OCCASION_MOTIFS,
  Occasion,
  PAPER_STOCK_META,
  PaperStock,
  PARTICLE_LABELS,
  ParticleEffect,
  REVEAL_LABELS,
  RevealMode,
  SCENE_THEME_META,
  SceneTheme,
  Tone,
  TONE_LABELS,
  WAX_FINISH_META,
  WaxFinish,
} from "@/lib/types";
import { downloadCardAsPng } from "@/lib/export-card";
import { trackEvent } from "@/lib/track-client";
import BrandMark from "./BrandMark";
import CardPaper from "./CardPaper";
import RevealStage from "./RevealStage";
import WelcomeCurtain from "./WelcomeCurtain";

type StudioTab = "write" | "design" | "seal" | "share";
type MobilePane = "edit" | "preview" | "reveal";

const TABS: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
  { id: "write", label: "Write", icon: <Feather className="h-3.5 w-3.5" /> },
  { id: "design", label: "Design", icon: <Palette className="h-3.5 w-3.5" /> },
  { id: "seal", label: "Seal", icon: <Stamp className="h-3.5 w-3.5" /> },
  { id: "share", label: "Share", icon: <Share2 className="h-3.5 w-3.5" /> },
];

const OCCASIONS: Occasion[] = [
  "birthday",
  "christmas",
  "new_year",
  "anniversary",
  "general",
];
const TONES: Tone[] = ["heartfelt", "funny", "poetic", "short"];
const REVEALS: RevealMode[] = ["wax_seal", "fold_open", "scratch_reveal"];
const PARTICLES: ParticleEffect[] = ["sparkles", "snow", "hearts", "confetti"];
const STOCKS: PaperStock[] = [
  "ivory",
  "parchment",
  "pine",
  "midnight",
  "wine",
  "obsidian",
];
const FONTS: FontStyle[] = ["serif", "italic", "script", "minimal"];
const FRAMES: FrameStyle[] = ["hairline", "filigree", "arch", "crest", "minimal"];
const WAX_FINISHES: WaxFinish[] = ["gold", "bronze", "obsidian", "ivory"];

const ALL_SCENES: SceneTheme[] = [
  "birthday",
  "christmas",
  "new_year",
  "anniversary",
  "baby_shower",
  "wedding",
  "graduation",
  "housewarming",
  "get_well",
  "celebration",
  "thank_you",
  "general",
];

function applyOccasionEdition(prev: LetterCard, occasion: Occasion): LetterCard {
  const m = OCCASION_META[occasion];
  return {
    ...prev,
    occasion,
    sceneTheme: occasion,
    paperStock: m.defaultStock,
    motif: m.defaultMotif,
    fontStyle: m.defaultFont,
    frameStyle: m.defaultFrame,
    particleEffect: m.defaultParticle,
    waxFinish: m.defaultWax,
    stampText: m.stamp,
    greetingLabel: m.defaultGreeting,
    dateLine: m.defaultDate,
  };
}

export default function CardStudio() {
  const searchParams = useSearchParams();
  const initialPromptParam = searchParams.get("prompt") || "";

  const [activeTab, setActiveTab] = useState<StudioTab>("write");
  const [writeMode, setWriteMode] = useState<"quick" | "manual">("quick");
  const [mobilePane, setMobilePane] = useState<MobilePane>("edit");
  const [note, setNote] = useState(
    initialPromptParam ||
      "Write a romantic 1-year anniversary letter for Maya from Ethan"
  );
  // Starter state uses clean neutral defaults without overwriting edits
  const [card, setCard] = useState<LetterCard>({
    ...HERO_MORPH_CARD,
    recipientName: "Friend",
    senderName: "With Love",
    headline: "A Note Worth Keeping",
    body: "Write your own heartfelt message here—or switch to Draft to compose a custom letter for any birthday, Christmas, baby shower, wedding, graduation, or moment worth celebrating.",
    paperStock: "ivory",
    occasion: "general",
    sceneTheme: "general",
    motif: "botanical",
    fontStyle: "italic",
    frameStyle: "hairline",
    alignment: "center",
    greetingLabel: "For Someone Special",
    dateLine: "Vellum Edition",
    waxFinish: "gold",
    stampText: "VELLUM POST",
  });
  const [isComposing, setIsComposing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [scanKey, setScanKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"paper" | "reveal">("paper");
  const [copiedLink, setCopiedLink] = useState(false);
  const [isCreatingLink, setIsCreatingLink] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const previewRef = useRef<HTMLDivElement | null>(null);
  const tabPanelRef = useRef<HTMLDivElement | null>(null);
  const autoRanRef = useRef(false);
  const shortLinkCacheRef = useRef<{ sig: string; path: string } | null>(null);
  const userTouchedCardRef = useRef(false);

  useEffect(() => {
    if (!tabPanelRef.current) return;
    gsap.fromTo(
      tabPanelRef.current,
      { y: 8, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.28, ease: "power3.out" }
    );
  }, [activeTab]);

  const animateCardSettle = () => {
    if (!previewRef.current) return;
    gsap.fromTo(
      previewRef.current,
      { scale: 0.985, y: 8 },
      { scale: 1, y: 0, duration: 0.48, ease: "power3.out" }
    );
  };

  const composeFromNote = useCallback(async (inputNote: string, isAutoStart = false) => {
    const clean = inputNote.trim();
    if (clean.length < 3) {
      setError("Write a short line about who and what you are celebrating.");
      return;
    }

    setError(null);
    setIsComposing(true);
    setScanKey((k) => k + 1);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: clean }),
      });
      const data = (await res.json()) as GenerateResponse & { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not compose your draft right now.");
        return;
      }
      // Never overwrite edits the user already started making during an auto-load
      if (isAutoStart && userTouchedCardRef.current) return;
      const m = OCCASION_META[data.card.occasion];
      setCard({
        ...data.card,
        sceneTheme: data.card.sceneTheme || data.card.occasion,
        paperStock: data.card.paperStock || m.defaultStock,
        motif: data.card.motif || m.defaultMotif,
        fontStyle: data.card.fontStyle || m.defaultFont,
        frameStyle: data.card.frameStyle || m.defaultFrame,
        particleEffect: data.card.particleEffect || m.defaultParticle,
        waxFinish: data.card.waxFinish || m.defaultWax,
        alignment: data.card.alignment || "center",
        greetingLabel: data.card.greetingLabel || m.defaultGreeting,
        dateLine: data.card.dateLine || m.defaultDate,
        stampText: data.card.stampText || m.stamp,
        customMonogram: data.card.customMonogram || "",
        postScript: "",
        decorIntensity: "festive",
        showTopArt: true,
        showCornerArt: true,
        showCenterArt: true,
        showScatter: true,
      });
      animateCardSettle();
    } catch {
      setError("Connection interrupted. Please try again.");
    } finally {
      window.setTimeout(() => setIsComposing(false), 520);
    }
  }, []);

  useEffect(() => {
    if (autoRanRef.current) return;
    autoRanRef.current = true;
    trackEvent({ type: "page_view", path: "/studio" });
    // ONLY auto-compose when arriving with an explicit ?prompt=... from the landing page.
    // Never overwrite the card when opening /studio directly so user edits always stay intact!
    if (initialPromptParam.trim().length >= 3) {
      void composeFromNote(initialPromptParam, true);
    }
  }, [initialPromptParam, composeFromNote]);

  const wordCount = card.body.trim().split(/\s+/).filter(Boolean).length;
  const occMeta = OCCASION_META[card.occasion];
  const activeStock: PaperStock = card.paperStock || occMeta.defaultStock;
  const activeMotif = card.motif || occMeta.defaultMotif;
  const activeFont: FontStyle = card.fontStyle || "serif";
  const activeFrame: FrameStyle = card.frameStyle || "hairline";
  const activeWax: WaxFinish = card.waxFinish || "gold";
  const activeAlign = card.alignment || "left";
  const sharePath = `/open?c=${encodeCardPayload(card)}`;

  /** Creates a short persistent /open/<id> link via Redis (falls back to ?c= only if DB unavailable). */
  const createShortShareUrl = async (): Promise<string> => {
    const sig = JSON.stringify(card);
    if (shortLinkCacheRef.current && shortLinkCacheRef.current.sig === sig) {
      return `${window.location.origin}${shortLinkCacheRef.current.path}`;
    }

    setIsCreatingLink(true);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ card }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          id?: string;
          path?: string;
          persistent?: boolean;
        };
        if (data.path && data.persistent) {
          shortLinkCacheRef.current = { sig, path: data.path };
          return `${window.location.origin}${data.path}`;
        }
      }
    } catch {
      // fallback below
    } finally {
      setIsCreatingLink(false);
    }

    return `${window.location.origin}${sharePath}`;
  };

  const handleCopyShareLink = async () => {
    try {
      const url = await createShortShareUrl();
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setShareToast("Short link copied — ready to paste & send");
      trackEvent({
        type: "card_shared",
        sceneTheme: card.sceneTheme || card.occasion,
        paperStock: card.paperStock,
        revealMode: card.suggestedReveal,
      });
      window.setTimeout(() => {
        setCopiedLink(false);
        setShareToast(null);
      }, 2600);
    } catch {
      setError("Clipboard unavailable — use Open Card instead.");
    }
  };

  const handleNativeShare = async () => {
    const url = await createShortShareUrl();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `Vellum — For ${card.recipientName || "You"}`,
          text: `A sealed letter for ${card.recipientName || "you"}. Tap to unfold:`,
          url,
        });
        trackEvent({
          type: "card_shared",
          sceneTheme: card.sceneTheme || card.occasion,
          paperStock: card.paperStock,
          revealMode: card.suggestedReveal,
          detail: "native_share",
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setShareToast("Short link copied — ready to paste & send");
      window.setTimeout(() => {
        setCopiedLink(false);
        setShareToast(null);
      }, 2600);
    } catch {
      setError("Clipboard unavailable — use Open Card instead.");
    }
  };

  const handleExportPng = async () => {
    setIsExporting(true);
    try {
      await downloadCardAsPng(card);
      trackEvent({
        type: "png_exported",
        sceneTheme: card.sceneTheme || card.occasion,
        paperStock: card.paperStock,
        revealMode: card.suggestedReveal,
      });
    } catch {
      setError("Could not save PNG right now.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDesktopViewChange = (mode: "paper" | "reveal") => {
    setViewMode(mode);
    setMobilePane(mode === "paper" ? "preview" : "reveal");
  };

  // Dynamic illustrated scene labels matching ANY event (including Baby Shower, Wedding, Graduation, etc.)
  const activeScene: SceneTheme = card.sceneTheme || card.occasion;
  const sceneMeta = SCENE_THEME_META[activeScene] || SCENE_THEME_META.general;
  const sceneLabels = sceneMeta.labels;

  return (
    <div className="atelier-grid relative flex min-h-screen w-full flex-col overflow-x-hidden">
      <WelcomeCurtain variant="quick" subtitle="Stationery Atelier" />

      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 56% 52% at 68% 46%, rgba(201, 169, 110, 0.1) 0%, rgba(27, 25, 23, 0.56) 44%, rgba(18, 17, 16, 1) 82%)",
        }}
        aria-hidden="true"
      />

      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-40 border-b border-ivory/10 bg-noir/82 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-3.5">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-ivory/16 px-2.5 py-1.5 text-[10px] font-medium tracking-[0.16em] uppercase text-ivory/72 transition hover:border-gold/55 hover:text-gold focus-gold sm:px-3 sm:text-[10.5px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Story</span>
            </Link>
            <BrandMark />
            <span className="hidden items-center gap-1.5 rounded-full border border-gold/30 bg-gold/8 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-gold md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_8px_rgba(201,169,110,0.9)]" />
              {sceneMeta.label} Edition
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ivory/20 bg-noir-soft/50 px-3 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-ivory/88 transition hover:border-gold/60 hover:text-gold focus-gold sm:px-3.5 sm:text-[10.5px]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-gold" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Copy Link</span>
                </>
              )}
            </button>

            <Link
              href={sharePath}
              target="_blank"
              className="btn-gold inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[10px] font-semibold tracking-[0.15em] uppercase sm:px-4 sm:text-[10.5px]"
            >
              <span>Open</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Sticky Mobile Switcher */}
        <div className="border-t border-ivory/8 px-4 py-2 lg:hidden">
          <div className="grid grid-cols-3 gap-1 rounded-full border border-ivory/12 bg-noir-soft/70 p-1">
            {(
              [
                { id: "edit", label: "Customize" },
                { id: "preview", label: "Preview" },
                { id: "reveal", label: "Reveal" },
              ] as const
            ).map((pane) => {
              const active = mobilePane === pane.id;
              return (
                <button
                  key={pane.id}
                  type="button"
                  onClick={() => {
                    setMobilePane(pane.id);
                    if (pane.id === "preview") setViewMode("paper");
                    if (pane.id === "reveal") setViewMode("reveal");
                  }}
                  className={`cursor-pointer rounded-full py-1.5 text-[10.5px] font-semibold tracking-[0.15em] uppercase transition ${
                    active ? "bg-gold text-noir" : "text-ivory/68"
                  }`}
                >
                  {pane.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* SPLIT ATELIER LAYOUT */}
      <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-7 px-4 py-6 sm:px-8 sm:py-7 lg:grid-cols-12 lg:gap-10">
        {/* LEFT RAIL: Write / Design / Seal / Share */}
        <aside
          onInputCapture={() => {
            userTouchedCardRef.current = true;
          }}
          onClickCapture={() => {
            userTouchedCardRef.current = true;
          }}
          className={`flex-col lg:col-span-5 lg:flex xl:col-span-4 ${
            mobilePane === "edit" ? "flex" : "hidden"
          }`}
        >
          <div className="glass-atelier flex flex-col rounded-3xl p-5 sm:p-6">
            {/* Segmented Tab Bar */}
            <div
              role="tablist"
              aria-label="Studio tools"
              className="mb-6 grid grid-cols-4 gap-1 rounded-2xl border border-ivory/10 bg-noir/80 p-1"
            >
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[9.5px] font-semibold tracking-[0.12em] uppercase transition focus-gold sm:text-[10px] ${
                      active
                        ? "bg-gold text-noir shadow-[0_0_20px_-4px_rgba(201,169,110,0.65)]"
                        : "text-ivory/62 hover:text-ivory"
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div ref={tabPanelRef} className="flex-1">
              {/* TAB 1: WRITE */}
              {activeTab === "write" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h1 className="font-editorial text-3xl font-medium leading-none text-ivory">
                      Write your letter
                    </h1>
                    <div className="inline-flex rounded-full border border-ivory/14 bg-noir/80 p-0.5 text-[9.5px] font-semibold tracking-[0.14em] uppercase">
                      <button
                        type="button"
                        onClick={() => setWriteMode("quick")}
                        className={`cursor-pointer rounded-full px-2.5 py-1 transition ${
                          writeMode === "quick"
                            ? "bg-gold text-noir"
                            : "text-ivory/60"
                        }`}
                      >
                        Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => setWriteMode("manual")}
                        className={`cursor-pointer rounded-full px-2.5 py-1 transition ${
                          writeMode === "manual"
                            ? "bg-gold text-noir"
                            : "text-ivory/60"
                        }`}
                      >
                        Edit
                      </button>
                    </div>
                  </div>

                  {writeMode === "quick" ? (
                    <div className="space-y-5">
                      {/* Quick Occasion Preset Bar */}
                      <div>
                        <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/50">
                          Choose Occasion Theme
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {OCCASIONS.map((occ) => {
                            const active = card.occasion === occ;
                            return (
                              <button
                                key={occ}
                                type="button"
                                onClick={() => {
                                  setCard((prev) => applyOccasionEdition(prev, occ));
                                  setNote(OCCASION_META[occ].samplePrompt);
                                }}
                                className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium transition focus-gold ${
                                  active
                                    ? "border-gold bg-gold/16 text-gold"
                                    : "border-ivory/14 bg-noir-soft/45 text-ivory/75 hover:border-ivory/35"
                                }`}
                              >
                                {OCCASION_META[occ].shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void composeFromNote(note);
                        }}
                        className="space-y-3.5"
                      >
                        <div className="relative overflow-hidden rounded-2xl border border-ivory/16 bg-noir/88 transition focus-within:border-gold/70 focus-within:shadow-[0_0_24px_-8px_rgba(201,169,110,0.35)]">
                          <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-gold/45 to-transparent" />
                          <textarea
                            rows={4}
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Share who it's for, the mood, and a memory or detail..."
                            aria-label="Write a short note to draft your letter"
                            className="w-full resize-none bg-transparent px-4 py-3.5 text-sm leading-relaxed text-ivory placeholder:font-editorial placeholder:text-base placeholder:italic placeholder:text-ivory/35 focus:outline-none"
                          />
                        </div>

                        {error && (
                          <p className="text-xs text-gold" role="alert">
                            {error}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={isComposing}
                          className="btn-gold flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold tracking-[0.18em] uppercase disabled:opacity-60"
                        >
                          <Feather className="h-4 w-4" />
                          <span>
                            {isComposing ? "Writing Draft..." : "Compose Letter"}
                          </span>
                        </button>
                      </form>

                      <div className="border-t border-ivory/10 pt-4">
                        <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/50">
                          {occMeta.shortLabel} Ideas
                        </span>
                        <div className="space-y-1.5">
                          {occMeta.suggestions.map((sug) => (
                            <button
                              key={sug}
                              type="button"
                              onClick={() => {
                                setNote(sug);
                                void composeFromNote(sug);
                              }}
                              className="block w-full cursor-pointer rounded-xl border border-ivory/10 bg-noir/55 px-3.5 py-2 text-left text-xs text-ivory/74 transition hover:border-gold/45 hover:text-gold"
                            >
                              {sug}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="recipient" className="mb-1 block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-ivory/52">
                            Recipient
                          </label>
                          <input
                            id="recipient"
                            type="text"
                            value={card.recipientName}
                            onChange={(e) => setCard({ ...card, recipientName: e.target.value })}
                            className="w-full rounded-xl border border-ivory/16 bg-noir/85 px-3 py-2 text-sm text-ivory focus:border-gold/70 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="sender" className="mb-1 block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-ivory/52">
                            Signed By
                          </label>
                          <input
                            id="sender"
                            type="text"
                            value={card.senderName}
                            onChange={(e) => setCard({ ...card, senderName: e.target.value })}
                            className="w-full rounded-xl border border-ivory/16 bg-noir/85 px-3 py-2 text-sm text-ivory focus:border-gold/70 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="greeting" className="mb-1 block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-ivory/52">
                            Greeting Line
                          </label>
                          <input
                            id="greeting"
                            type="text"
                            placeholder={occMeta.defaultGreeting}
                            value={card.greetingLabel || ""}
                            onChange={(e) => setCard({ ...card, greetingLabel: e.target.value })}
                            className="w-full rounded-xl border border-ivory/16 bg-noir/85 px-3 py-2 text-xs text-ivory placeholder:text-ivory/35 focus:border-gold/70 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="dateLine" className="mb-1 block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-ivory/52">
                            Date / Occasion
                          </label>
                          <input
                            id="dateLine"
                            type="text"
                            placeholder={occMeta.defaultDate}
                            value={card.dateLine || ""}
                            onChange={(e) => setCard({ ...card, dateLine: e.target.value })}
                            className="w-full rounded-xl border border-ivory/16 bg-noir/85 px-3 py-2 text-xs text-ivory placeholder:text-ivory/35 focus:border-gold/70 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="headline" className="mb-1 block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-ivory/52">
                          Headline
                        </label>
                        <input
                          id="headline"
                          type="text"
                          value={card.headline}
                          onChange={(e) => setCard({ ...card, headline: e.target.value })}
                          className="w-full rounded-xl border border-ivory/16 bg-noir/85 px-3 py-2 font-editorial text-xl text-ivory focus:border-gold/70 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="body" className="mb-1 block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-ivory/52">
                          Message
                        </label>
                        <textarea
                          id="body"
                          rows={4}
                          value={card.body}
                          onChange={(e) => setCard({ ...card, body: e.target.value })}
                          className="w-full resize-none rounded-xl border border-ivory/16 bg-noir/85 px-3 py-2 text-sm leading-relaxed text-ivory focus:border-gold/70 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="ps" className="mb-1 block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-ivory/52">
                          P.S. Keepsake Note (Optional)
                        </label>
                        <input
                          id="ps"
                          type="text"
                          placeholder="Save me a slice of cake..."
                          value={card.postScript || ""}
                          onChange={(e) => setCard({ ...card, postScript: e.target.value })}
                          className="w-full rounded-xl border border-ivory/16 bg-noir/85 px-3 py-2 font-editorial text-sm italic text-ivory placeholder:text-ivory/32 focus:border-gold/70 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: DESIGN (Deep Occasion Customization!) */}
              {activeTab === "design" && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-editorial text-2xl font-medium text-ivory">
                      Customize edition
                    </h2>
                    <p className="mt-1 text-xs text-ivory/58">
                      Select an occasion theme or tailor every detail individually.
                    </p>
                  </div>

                  {/* Occasion Presets */}
                  <div>
                    <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                      Occasion Preset
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {OCCASIONS.map((occ) => (
                        <button
                          key={occ}
                          type="button"
                          onClick={() =>
                            setCard((prev) => applyOccasionEdition(prev, occ))
                          }
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium transition focus-gold ${
                            card.occasion === occ
                              ? "border-gold bg-gold/16 text-gold"
                              : "border-ivory/14 bg-noir/55 text-ivory/72 hover:border-ivory/35"
                          }`}
                        >
                          {OCCASION_META[occ].shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Occasion-Specific Artwork Motif */}
                  <div>
                    <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                      {occMeta.shortLabel} Artwork Motif
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {OCCASION_MOTIFS[card.occasion].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setCard({ ...card, motif: m.id })}
                          className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-medium transition focus-gold ${
                            activeMotif === m.id
                              ? "border-gold bg-gold/15 text-gold"
                              : "border-ivory/14 bg-noir/55 text-ivory/75 hover:border-ivory/35"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 6 Luxury Paper Stocks */}
                  <div>
                    <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                      Card Stock Color
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {STOCKS.map((st) => {
                        const meta = PAPER_STOCK_META[st];
                        const active = activeStock === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setCard({ ...card, paperStock: st })}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition focus-gold ${
                              active
                                ? "border-gold bg-gold/12 text-ivory"
                                : "border-ivory/12 bg-noir/50 text-ivory/74 hover:border-ivory/30"
                            }`}
                          >
                            <span
                              className="h-5 w-5 shrink-0 rounded-full border border-gold/50"
                              style={{ backgroundColor: meta.swatch }}
                            />
                            <span className="truncate text-[11px] font-medium">
                              {meta.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Typography Pair */}
                  <div>
                    <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                      Headline Typography
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {FONTS.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setCard({ ...card, fontStyle: f })}
                          className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-xs transition focus-gold ${
                            activeFont === f
                              ? "border-gold bg-gold/14 text-gold"
                              : "border-ivory/14 bg-noir/55 text-ivory/75 hover:border-ivory/35"
                          }`}
                        >
                          <span>{FONT_STYLE_META[f].label}</span>
                          <span
                            className={
                              f === "script"
                                ? "font-calligraphy text-lg"
                                : f === "italic"
                                  ? "font-editorial text-sm italic"
                                  : f === "minimal"
                                    ? "font-sans text-[11px] font-semibold"
                                    : "font-editorial text-sm font-semibold"
                            }
                          >
                            {FONT_STYLE_META[f].preview}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Frame Style & Alignment */}
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                        Border & Frame
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {FRAMES.map((fr) => (
                          <button
                            key={fr}
                            type="button"
                            onClick={() => setCard({ ...card, frameStyle: fr })}
                            className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium transition focus-gold ${
                              activeFrame === fr
                                ? "border-gold bg-gold/15 text-gold"
                                : "border-ivory/14 bg-noir/55 text-ivory/72 hover:border-ivory/35"
                            }`}
                          >
                            {FRAME_STYLE_META[fr].label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="mb-1.5 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                          Layout
                        </span>
                        <div className="grid grid-cols-2 gap-1 rounded-xl border border-ivory/14 bg-noir/70 p-1">
                          <button
                            type="button"
                            onClick={() => setCard({ ...card, alignment: "left" })}
                            className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-semibold uppercase ${
                              activeAlign === "left"
                                ? "bg-gold text-noir"
                                : "text-ivory/65"
                            }`}
                          >
                            <AlignLeft className="h-3.5 w-3.5" />
                            Left
                          </button>
                          <button
                            type="button"
                            onClick={() => setCard({ ...card, alignment: "center" })}
                            className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-semibold uppercase ${
                              activeAlign === "center"
                                ? "bg-gold text-noir"
                                : "text-ivory/65"
                            }`}
                          >
                            <AlignCenter className="h-3.5 w-3.5" />
                            Center
                          </button>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="stampText" className="mb-1.5 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                          Stamp Label
                        </label>
                        <input
                          id="stampText"
                          type="text"
                          maxLength={28}
                          placeholder={occMeta.stamp}
                          value={card.stampText || ""}
                          onChange={(e) => setCard({ ...card, stampText: e.target.value })}
                          className="w-full rounded-xl border border-ivory/14 bg-noir/80 px-2.5 py-2 text-[11px] uppercase tracking-wider text-ivory focus:border-gold/70 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* All 12 Illustrated Scene Themes */}
                  <div className="border-t border-ivory/10 pt-4">
                    <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                      Event Illustration Theme
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_SCENES.map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          onClick={() => {
                            setCard({ ...card, sceneTheme: sc });
                            trackEvent({ type: "theme_selected", sceneTheme: sc });
                          }}
                          className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition focus-gold ${
                            activeScene === sc
                              ? "border-gold bg-gold/16 text-gold"
                              : "border-ivory/12 bg-noir/50 text-ivory/70 hover:border-ivory/30"
                          }`}
                        >
                          {SCENE_THEME_META[sc].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Occasion Scene Illustrations & Toggles */}
                  <div className="border-t border-ivory/10 pt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                        {sceneMeta.label} Scene Layers
                      </span>
                      <div className="inline-flex rounded-full border border-ivory/14 bg-noir/75 p-0.5 text-[9px] font-semibold uppercase tracking-wider">
                        {(["subtle", "festive", "grand"] as const).map((lvl) => {
                          const active = (card.decorIntensity || "festive") === lvl;
                          return (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => setCard({ ...card, decorIntensity: lvl })}
                              className={`cursor-pointer rounded-full px-2.5 py-0.5 transition ${
                                active ? "bg-gold text-noir" : "text-ivory/60 hover:text-ivory"
                              }`}
                            >
                              {lvl}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { key: "showTopArt", label: sceneLabels.top, val: card.showTopArt !== false },
                          { key: "showCornerArt", label: sceneLabels.corner, val: card.showCornerArt !== false },
                          { key: "showCenterArt", label: sceneLabels.center, val: card.showCenterArt !== false },
                          { key: "showScatter", label: sceneLabels.scatter, val: card.showScatter !== false },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            setCard({ ...card, [item.key]: !item.val })
                          }
                          className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-[11px] font-medium transition focus-gold ${
                            item.val
                              ? "border-gold/70 bg-gold/12 text-ivory"
                              : "border-ivory/12 bg-noir/45 text-ivory/45 line-through"
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              item.val ? "bg-gold" : "bg-ivory/25"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tone Badge */}
                  <div>
                    <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                      Mood Label
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {TONES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setCard({ ...card, tone: t })}
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium transition focus-gold ${
                            card.tone === t
                              ? "border-gold bg-gold/15 text-gold"
                              : "border-ivory/14 bg-noir/55 text-ivory/72 hover:border-ivory/35"
                          }`}
                        >
                          {TONE_LABELS[t]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SEAL & REVEAL */}
              {activeTab === "seal" && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-editorial text-2xl font-medium text-ivory">
                      Opening ceremony
                    </h2>
                    <p className="mt-1 text-xs text-ivory/60">
                      Craft the moment they break the seal and read your words.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {REVEALS.map((rev) => {
                      const active = card.suggestedReveal === rev;
                      return (
                        <button
                          key={rev}
                          type="button"
                          onClick={() => {
                            setCard({ ...card, suggestedReveal: rev });
                            handleDesktopViewChange("reveal");
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border p-4 text-left transition focus-gold ${
                            active
                              ? "border-gold bg-gold/10 text-ivory shadow-[0_0_24px_-8px_rgba(201,169,110,0.45)]"
                              : "border-ivory/14 bg-noir/55 text-ivory/78 hover:border-ivory/35"
                          }`}
                        >
                          <div>
                            <span className="block text-sm font-semibold">
                              {REVEAL_LABELS[rev].label}
                            </span>
                            <span className="mt-0.5 block text-xs text-ivory/56">
                              {REVEAL_LABELS[rev].description}
                            </span>
                          </div>
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              active
                                ? "bg-gold shadow-[0_0_10px_rgba(201,169,110,0.9)]"
                                : "border border-ivory/30"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Wax Seal Finish + Monogram */}
                  <div className="grid grid-cols-1 gap-4 border-t border-ivory/10 pt-5">
                    <div>
                      <span className="mb-2 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                        Wax Seal Finish
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {WAX_FINISHES.map((wf) => (
                          <button
                            key={wf}
                            type="button"
                            onClick={() => {
                              setCard({ ...card, waxFinish: wf });
                              handleDesktopViewChange("reveal");
                            }}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-medium transition focus-gold ${
                              activeWax === wf
                                ? "border-gold bg-gold/12 text-ivory"
                                : "border-ivory/14 bg-noir/55 text-ivory/74 hover:border-ivory/35"
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-gold/50"
                              style={{ backgroundColor: WAX_FINISH_META[wf].swatch }}
                            />
                            <span>{WAX_FINISH_META[wf].label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="monogram" className="mb-1.5 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                        Custom Seal Monogram (1–2 Letters)
                      </label>
                      <input
                        id="monogram"
                        type="text"
                        maxLength={2}
                        placeholder={occMeta.monogram}
                        value={card.customMonogram || ""}
                        onChange={(e) =>
                          setCard({ ...card, customMonogram: e.target.value.toUpperCase() })
                        }
                        className="w-28 rounded-xl border border-ivory/16 bg-noir/85 px-4 py-2 text-center font-editorial text-xl tracking-[0.2em] uppercase text-gold focus:border-gold/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Ambient Particle Effects */}
                  <div className="border-t border-ivory/10 pt-5">
                    <span className="mb-2.5 block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-ivory/52">
                      Ambient Atmosphere
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {PARTICLES.map((fx) => {
                        const active = card.particleEffect === fx;
                        return (
                          <button
                            key={fx}
                            type="button"
                            onClick={() => {
                              setCard({ ...card, particleEffect: fx });
                              handleDesktopViewChange("reveal");
                            }}
                            className={`cursor-pointer rounded-xl border py-2.5 text-xs font-medium transition focus-gold ${
                              active
                                ? "border-gold bg-gold/15 text-gold"
                                : "border-ivory/14 bg-noir/55 text-ivory/72 hover:border-ivory/35"
                            }`}
                          >
                            {PARTICLE_LABELS[fx]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SHARE */}
              {activeTab === "share" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-editorial text-2xl font-medium text-ivory">
                      Ready to deliver
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-ivory/60">
                      Send your private interactive link so they can break the
                      seal, or download a high-resolution portrait card.
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleNativeShare()}
                      className="btn-gold flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold tracking-[0.16em] uppercase"
                    >
                      <Share2 className="h-4 w-4" />
                      Share Letter
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gold/45 bg-gold/10 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-gold transition hover:bg-gold/20"
                    >
                      {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copiedLink ? "Link Copied" : "Copy Interactive Link"}
                    </button>

                    <button
                      type="button"
                      onClick={handleExportPng}
                      disabled={isExporting}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gold/40 bg-gold/10 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-gold transition hover:bg-gold/20 disabled:opacity-60"
                    >
                      <ImageDown className="h-4 w-4" />
                      {isExporting ? "Rendering Card..." : "Download High-Res PNG"}
                    </button>

                    <Link
                      href={sharePath}
                      target="_blank"
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-ivory/18 bg-noir-soft/50 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-ivory/85 transition hover:border-gold/55 hover:text-gold"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Preview Recipient View
                    </Link>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-ivory/14 py-2.5 text-[11px] font-medium tracking-[0.14em] uppercase text-ivory/72 transition hover:border-ivory/35 hover:text-ivory"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print / Save as PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT EXPANSIVE ATELIER DESK */}
        <section
          className={`flex-col gap-4 lg:col-span-7 lg:flex xl:col-span-8 ${
            mobilePane === "edit" ? "hidden" : "flex"
          }`}
        >
          {/* Desk Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="hidden items-center gap-1 rounded-full border border-ivory/14 bg-noir/80 p-1 backdrop-blur-md lg:inline-flex">
              <button
                type="button"
                onClick={() => handleDesktopViewChange("paper")}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-[10.5px] font-semibold tracking-[0.16em] uppercase transition focus-gold ${
                  viewMode === "paper"
                    ? "bg-gold text-noir"
                    : "text-ivory/72 hover:text-ivory"
                }`}
              >
                Stationery
              </button>
              <button
                type="button"
                onClick={() => handleDesktopViewChange("reveal")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[10.5px] font-semibold tracking-[0.16em] uppercase transition focus-gold ${
                  viewMode === "reveal"
                    ? "bg-gold text-noir"
                    : "text-ivory/72 hover:text-ivory"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Test Reveal</span>
              </button>
            </div>

            {/* All 6 Quick Stock Swatches */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-full border border-ivory/12 bg-noir/70 px-2.5 py-1.5">
                {STOCKS.map((st) => {
                  const meta = PAPER_STOCK_META[st];
                  const active = activeStock === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      title={meta.label}
                      aria-label={`Card stock: ${meta.label}`}
                      onClick={() => setCard({ ...card, paperStock: st })}
                      className={`h-5 w-5 cursor-pointer rounded-full border transition focus-gold ${
                        active
                          ? "scale-110 border-gold ring-2 ring-gold/40"
                          : "border-ivory/28 opacity-75 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: meta.swatch }}
                    />
                  );
                })}
              </div>

              <span className="hidden text-[10px] tracking-[0.18em] uppercase text-ivory/50 sm:inline">
                {wordCount} words · {PAPER_STOCK_META[activeStock].label}
              </span>
            </div>
          </div>

          {/* Framed Drafting Canvas */}
          <div
            ref={previewRef}
            className="relative flex min-h-[410px] w-full flex-1 flex-col items-center justify-center overflow-hidden rounded-3xl border border-ivory/12 bg-noir/62 p-4 sm:min-h-[560px] sm:p-11"
          >
            <span className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-t border-l border-gold/30" />
            <span className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-t border-r border-gold/30" />
            <span className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b border-l border-gold/30" />
            <span className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b border-r border-gold/30" />

            {viewMode === "paper" ? (
              <div className="w-full max-w-[560px]">
                <CardPaper card={card} showFooterBadge showStackEdge />
              </div>
            ) : (
              <div className="w-full max-w-[630px]">
                <RevealStage card={card} showParticles />
              </div>
            )}

            {scanKey > 0 && isComposing && (
              <div
                key={scanKey}
                className="animate-scan-blade pointer-events-none absolute inset-0 z-30"
                aria-hidden="true"
              >
                <div
                  className="h-[3px] w-full"
                  style={{
                    backgroundColor: "#C9A96E",
                    boxShadow:
                      "0 0 24px 5px rgba(201, 169, 110, 0.85), 0 -22px 32px 6px rgba(201, 169, 110, 0.22)",
                  }}
                />
              </div>
            )}
          </div>

          {/* Bottom Desk Action Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-ivory/10 bg-noir/70 px-4 py-3 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-2 text-[10.5px] tracking-[0.16em] uppercase text-ivory/58">
              <Sparkles className="h-3 w-3 shrink-0 text-gold" />
              {shareToast || (
                <>
                  {occMeta.shortLabel} · {REVEAL_LABELS[card.suggestedReveal].label} ·{" "}
                  {PARTICLE_LABELS[card.particleEffect]}
                </>
              )}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void composeFromNote(note)}
                disabled={isComposing}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ivory/16 px-3 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-ivory/82 transition hover:border-gold/55 hover:text-gold disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3 w-3 ${isComposing ? "animate-spin" : ""}`}
                />
                Redraft
              </button>

              <button
                type="button"
                onClick={handleExportPng}
                disabled={isExporting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ivory/20 px-3 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-ivory/85 transition hover:border-gold/55 hover:text-gold disabled:opacity-60"
              >
                <ImageDown className="h-3.5 w-3.5" />
                {isExporting ? "Saving..." : "PNG"}
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                disabled={isCreatingLink}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/45 bg-gold/10 px-3.5 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-gold transition hover:bg-gold/20 focus-gold disabled:opacity-60"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {isCreatingLink ? "Saving..." : "Copy Link"}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleNativeShare()}
                disabled={isCreatingLink}
                className="btn-gold inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[10px] font-semibold tracking-[0.15em] uppercase disabled:opacity-60"
              >
                <Share2 className="h-3.5 w-3.5" />
                {isCreatingLink ? "Saving..." : "Share"}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
