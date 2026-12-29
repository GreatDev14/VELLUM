import { promises as fs } from "fs";
import path from "path";

export type AnalyticsEventType =
  | "page_view"
  | "letter_composed"
  | "card_shared"
  | "png_exported"
  | "reveal_opened"
  | "theme_selected"
  | "error";

export interface AnalyticsEvent {
  id: string;
  type: AnalyticsEventType;
  timestamp: string;
  path?: string;
  sceneTheme?: string;
  occasion?: string;
  tone?: string;
  paperStock?: string;
  revealMode?: string;
  particleEffect?: string;
  source?: "gemini" | "local";
  latencyMs?: number;
  device?: "mobile" | "desktop";
  detail?: string;
}

export type StorageBackend = "redis" | "file" | "memory";

export interface AnalyticsSummary {
  storageBackend: StorageBackend;
  redisConfigured: boolean;
  redisHealthy: boolean | null;
  totalEvents: number;
  totals: {
    pageViews: number;
    lettersComposed: number;
    cardsShared: number;
    pngExports: number;
    revealsOpened: number;
    errors: number;
    todayEvents: number;
    avgComposeMs: number;
    mobilePct: number;
  };
  byScene: Array<{ label: string; count: number }>;
  byStock: Array<{ label: string; count: number }>;
  byReveal: Array<{ label: string; count: number }>;
  byPage: Array<{ label: string; count: number }>;
  last7Days: Array<{ date: string; label: string; views: number; composed: number; shares: number }>;
  recentEvents: AnalyticsEvent[];
  recentErrors: AnalyticsEvent[];
}

const MAX_EVENTS = 1500;
const REDIS_KEY = "vellum:analytics:events";
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "analytics.json");

const IS_VERCEL = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);

// Module-level warm memory store
const globalForStore = globalThis as typeof globalThis & {
  __vellumEvents?: AnalyticsEvent[];
  __vellumFileWritable?: boolean;
};

function getRedisConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();
  if (url && token) return { url: url.replace(/\/$/, ""), token };
  return null;
}

function getMemoryEvents(): AnalyticsEvent[] {
  if (!globalForStore.__vellumEvents) {
    globalForStore.__vellumEvents = [];
  }
  return globalForStore.__vellumEvents;
}

async function redisCommand<T>(
  cfg: { url: string; token: string },
  command: Array<string | number>
): Promise<{ ok: boolean; result: T | null }> {
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { ok: false, result: null };
    const data = (await res.json()) as { result?: T; error?: string };
    if (data.error) return { ok: false, result: null };
    return { ok: true, result: data.result ?? null };
  } catch {
    return { ok: false, result: null };
  }
}

async function canUseFileStore(): Promise<boolean> {
  // Vercel serverless filesystem is read-only (/var/task)
  if (IS_VERCEL) return false;
  if (typeof globalForStore.__vellumFileWritable === "boolean") {
    return globalForStore.__vellumFileWritable;
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.access(DATA_DIR);
    globalForStore.__vellumFileWritable = true;
    return true;
  } catch {
    globalForStore.__vellumFileWritable = false;
    return false;
  }
}

async function readEventsFromFile(): Promise<AnalyticsEvent[] | null> {
  if (!(await canUseFileStore())) return null;
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as AnalyticsEvent[]) : [];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return [];
    return null;
  }
}

async function writeEventsToFile(events: AnalyticsEvent[]): Promise<boolean> {
  if (!(await canUseFileStore())) return false;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(events.slice(0, MAX_EVENTS)), "utf8");
    return true;
  } catch {
    globalForStore.__vellumFileWritable = false;
    return false;
  }
}

export async function recordAnalyticsEvent(
  event: Omit<AnalyticsEvent, "id" | "timestamp">
): Promise<StorageBackend> {
  const fullEvent: AnalyticsEvent = {
    ...event,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };

  // Always mirror in memory so warm instances immediately see the event
  const mem = getMemoryEvents();
  mem.unshift(fullEvent);
  if (mem.length > MAX_EVENTS) mem.length = MAX_EVENTS;

  // 1. Prefer Upstash Redis / Vercel KV when configured (MUST await on Vercel!)
  const redisCfg = getRedisConfig();
  if (redisCfg) {
    const pushed = await redisCommand<number>(redisCfg, [
      "LPUSH",
      REDIS_KEY,
      JSON.stringify(fullEvent),
    ]);
    if (pushed.ok) {
      await redisCommand(redisCfg, ["LTRIM", REDIS_KEY, 0, MAX_EVENTS - 1]);
      return "redis";
    }
  }

  // 2. Local writable JSON file store (skipped automatically on Vercel)
  const existing = await readEventsFromFile();
  if (existing !== null) {
    existing.unshift(fullEvent);
    if (await writeEventsToFile(existing)) {
      return "file";
    }
  }

  // 3. In-memory fallback (works cleanly within warm container)
  return "memory";
}

export async function getAllAnalyticsEvents(): Promise<{
  events: AnalyticsEvent[];
  backend: StorageBackend;
  redisConfigured: boolean;
  redisHealthy: boolean | null;
}> {
  const redisCfg = getRedisConfig();
  if (redisCfg) {
    const res = await redisCommand<string[]>(redisCfg, [
      "LRANGE",
      REDIS_KEY,
      0,
      MAX_EVENTS - 1,
    ]);
    if (res.ok && Array.isArray(res.result)) {
      const parsed: AnalyticsEvent[] = [];
      for (const item of res.result) {
        try {
          parsed.push(JSON.parse(item) as AnalyticsEvent);
        } catch {
          // skip malformed entry
        }
      }
      return {
        events: parsed,
        backend: "redis",
        redisConfigured: true,
        redisHealthy: true,
      };
    }
    // Redis configured, but call failed — surface health flag and fall back
    return {
      events: [...getMemoryEvents()],
      backend: "memory",
      redisConfigured: true,
      redisHealthy: false,
    };
  }

  const fileEvents = await readEventsFromFile();
  if (fileEvents !== null) {
    return {
      events: fileEvents,
      backend: "file",
      redisConfigured: false,
      redisHealthy: null,
    };
  }

  return {
    events: [...getMemoryEvents()],
    backend: "memory",
    redisConfigured: false,
    redisHealthy: null,
  };
}

export async function clearAllAnalyticsEvents(): Promise<StorageBackend> {
  globalForStore.__vellumEvents = [];
  const redisCfg = getRedisConfig();
  if (redisCfg) {
    const res = await redisCommand(redisCfg, ["DEL", REDIS_KEY]);
    if (res.ok) return "redis";
  }
  const ok = await writeEventsToFile([]);
  return ok ? "file" : "memory";
}

function countSorted(
  items: Array<string | undefined>,
  limit = 10
): Array<{ label: string; count: number }> {
  const map = new Map<string, number>();
  for (const raw of items) {
    if (!raw) continue;
    const key = raw.trim().toLowerCase();
    if (!key) continue;
    map.set(key, (map.get(key) || 0) + 1);
  }
  return [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const { events, backend, redisConfigured, redisHealthy } =
    await getAllAnalyticsEvents();
  const todayStr = new Date().toISOString().slice(0, 10);

  let pageViews = 0;
  let lettersComposed = 0;
  let cardsShared = 0;
  let pngExports = 0;
  let revealsOpened = 0;
  let errors = 0;
  let todayEvents = 0;
  let composeLatencySum = 0;
  let composeLatencyCount = 0;
  let mobileCount = 0;
  let deviceTotal = 0;

  const dayBuckets = new Map<
    string,
    { label: string; views: number; composed: number; shares: number }
  >();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    });
    dayBuckets.set(key, { label, views: 0, composed: 0, shares: 0 });
  }

  for (const e of events) {
    const day = (e.timestamp || "").slice(0, 10);
    if (day === todayStr) todayEvents++;
    if (e.device) {
      deviceTotal++;
      if (e.device === "mobile") mobileCount++;
    }

    const bucket = dayBuckets.get(day);
    switch (e.type) {
      case "page_view":
        pageViews++;
        if (bucket) bucket.views++;
        break;
      case "letter_composed":
        lettersComposed++;
        if (bucket) bucket.composed++;
        if (typeof e.latencyMs === "number" && e.latencyMs >= 0) {
          composeLatencySum += e.latencyMs;
          composeLatencyCount++;
        }
        break;
      case "card_shared":
        cardsShared++;
        if (bucket) bucket.shares++;
        break;
      case "png_exported":
        pngExports++;
        break;
      case "reveal_opened":
        revealsOpened++;
        break;
      case "error":
        errors++;
        break;
    }
  }

  const last7Days = [...dayBuckets.entries()].map(([date, val]) => ({
    date,
    ...val,
  }));

  return {
    storageBackend: backend,
    redisConfigured,
    redisHealthy,
    totalEvents: events.length,
    totals: {
      pageViews,
      lettersComposed,
      cardsShared,
      pngExports,
      revealsOpened,
      errors,
      todayEvents,
      avgComposeMs:
        composeLatencyCount > 0
          ? Math.round(composeLatencySum / composeLatencyCount)
          : 0,
      mobilePct:
        deviceTotal > 0 ? Math.round((mobileCount / deviceTotal) * 100) : 0,
    },
    byScene: countSorted(
      events
        .filter((e) => e.type === "letter_composed" || e.type === "theme_selected")
        .map((e) => e.sceneTheme || e.occasion),
      8
    ),
    byStock: countSorted(events.map((e) => e.paperStock), 6),
    byReveal: countSorted(
      events
        .filter((e) => e.type === "reveal_opened" || e.type === "letter_composed")
        .map((e) => e.revealMode),
      4
    ),
    byPage: countSorted(
      events.filter((e) => e.type === "page_view").map((e) => e.path),
      6
    ),
    last7Days,
    recentEvents: events.slice(0, 80),
    recentErrors: events.filter((e) => e.type === "error").slice(0, 25),
  };
}
