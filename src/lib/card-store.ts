import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { LetterCard } from "./types";

const CARD_KEY_PREFIX = "vellum:card:";
const DATA_DIR = path.join(process.cwd(), ".data");
const CARDS_FILE = path.join(DATA_DIR, "cards.json");
const IS_VERCEL = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
// Keep cards for 1 year in Redis
const CARD_TTL_SECONDS = 60 * 60 * 24 * 365;

const globalForCards = globalThis as typeof globalThis & {
  __vellumCards?: Map<string, LetterCard>;
  __vellumCardsFileWritable?: boolean;
};

function getMemCards(): Map<string, LetterCard> {
  if (!globalForCards.__vellumCards) {
    globalForCards.__vellumCards = new Map<string, LetterCard>();
  }
  return globalForCards.__vellumCards;
}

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

async function readCardsFile(): Promise<Record<string, LetterCard> | null> {
  if (IS_VERCEL) return null;
  if (globalForCards.__vellumCardsFileWritable === false) return null;
  try {
    const raw = await fs.readFile(CARDS_FILE, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, LetterCard>)
      : {};
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return {};
    return null;
  }
}

async function writeCardsFile(map: Record<string, LetterCard>): Promise<boolean> {
  if (IS_VERCEL) return false;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(CARDS_FILE, JSON.stringify(map), "utf8");
    globalForCards.__vellumCardsFileWritable = true;
    return true;
  } catch {
    globalForCards.__vellumCardsFileWritable = false;
    return false;
  }
}

const ID_ALPHABET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export function generateShortId(length = 7): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
  }
  return out;
}

export async function saveSharedCard(
  card: LetterCard
): Promise<{ id: string; persistent: boolean; backend: "redis" | "file" | "memory" }> {
  const id = generateShortId(7);
  getMemCards().set(id, card);

  // 1. Upstash Redis (persistent across every serverless container & region)
  const redisCfg = getRedisConfig();
  if (redisCfg) {
    const res = await redisCommand<string>(redisCfg, [
      "SET",
      `${CARD_KEY_PREFIX}${id}`,
      JSON.stringify(card),
      "EX",
      CARD_TTL_SECONDS,
    ]);
    if (res.ok) {
      return { id, persistent: true, backend: "redis" };
    }
  }

  // 2. Local JSON file store (dev / self-hosted Node)
  const fileMap = await readCardsFile();
  if (fileMap !== null) {
    fileMap[id] = card;
    if (await writeCardsFile(fileMap)) {
      return { id, persistent: true, backend: "file" };
    }
  }

  // 3. Ephemeral memory fallback (caller knows persistent=false so it can fall back to ?c= if desired)
  return { id, persistent: false, backend: "memory" };
}

export async function loadSharedCard(id: string): Promise<LetterCard | null> {
  const cleanId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
  if (!cleanId) return null;

  // 1. Upstash Redis
  const redisCfg = getRedisConfig();
  if (redisCfg) {
    const res = await redisCommand<string>(redisCfg, [
      "GET",
      `${CARD_KEY_PREFIX}${cleanId}`,
    ]);
    if (res.ok && typeof res.result === "string") {
      try {
        return JSON.parse(res.result) as LetterCard;
      } catch {
        // continue
      }
    }
  }

  // 2. Local JSON file
  const fileMap = await readCardsFile();
  if (fileMap && fileMap[cleanId]) {
    return fileMap[cleanId];
  }

  // 3. Warm memory cache
  return getMemCards().get(cleanId) || null;
}
