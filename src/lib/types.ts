export type Occasion =
  | "birthday"
  | "christmas"
  | "new_year"
  | "anniversary"
  | "general";

export type Tone = "heartfelt" | "funny" | "poetic" | "short";

export type RevealMode = "wax_seal" | "fold_open" | "scratch_reveal";

export type ParticleEffect = "sparkles" | "snow" | "hearts" | "confetti";

export interface LetterCard {
  occasion: Occasion;
  tone: Tone;
  recipientName: string;
  senderName: string;
  headline: string;
  body: string;
  suggestedReveal: RevealMode;
  particleEffect: ParticleEffect;
}

export interface GenerateResponse {
  card: LetterCard;
  source: "gemini" | "local";
  prompt: string;
  generatedAt: string;
}

export const OCCASION_META: Record<
  Occasion,
  {
    label: string;
    shortLabel: string;
    monogram: string;
    stamp: string;
    samplePrompt: string;
    subtitle: string;
  }
> = {
  birthday: {
    label: "Birthday",
    shortLabel: "Birthday",
    monogram: "B",
    stamp: "ANOTHER YEAR BRIGHTER",
    samplePrompt:
      "A funny birthday letter for my best friend Daniel who loves football and late-night tacos",
    subtitle: "Cake, laughter & quiet milestones",
  },
  christmas: {
    label: "Merry Christmas",
    shortLabel: "Christmas",
    monogram: "C",
    stamp: "WINTER EDITION",
    samplePrompt:
      "A heartfelt Merry Christmas letter for my sister Claire wishing her warmth and rest",
    subtitle: "Velvet evenings & winter wishes",
  },
  new_year: {
    label: "Happy New Year",
    shortLabel: "New Year",
    monogram: "N",
    stamp: "MIDNIGHT CHAPTER",
    samplePrompt:
      "A poetic Happy New Year note for my friend Julian about brave fresh starts",
    subtitle: "First pages & midnight toasts",
  },
  anniversary: {
    label: "Love Anniversary",
    shortLabel: "Anniversary",
    monogram: "A",
    stamp: "KEEPSAKE NO. 01",
    samplePrompt:
      "Write a romantic 1-year anniversary letter for Maya from Ethan",
    subtitle: "Quiet vows & shared seasons",
  },
  general: {
    label: "Just Because",
    shortLabel: "Just Because",
    monogram: "V",
    stamp: "VELVET POST",
    samplePrompt:
      "A short heartfelt just because note to thank my mom for always listening",
    subtitle: "Unscheduled tenderness",
  },
};

export const TONE_LABELS: Record<Tone, string> = {
  heartfelt: "Heartfelt",
  funny: "Funny",
  poetic: "Poetic",
  short: "Short",
};

export const REVEAL_LABELS: Record<
  RevealMode,
  { label: string; description: string }
> = {
  wax_seal: {
    label: "Wax Seal",
    description: "Break the glowing cyan seal & unfold",
  },
  fold_open: {
    label: "Fold Open",
    description: "Open a 3D bifold stationery cover",
  },
  scratch_reveal: {
    label: "Scratch Foil",
    description: "Scratch away velvet foil to reveal",
  },
};

export const PARTICLE_LABELS: Record<ParticleEffect, string> = {
  sparkles: "Sparkles",
  snow: "Snow",
  hearts: "Hearts",
  confetti: "Confetti",
};

export const QUICK_PROMPTS: Array<{
  label: string;
  occasion: Occasion;
  prompt: string;
}> = [
  {
    label: "Birthday",
    occasion: "birthday",
    prompt:
      "A funny birthday letter for my best friend Daniel who loves football",
  },
  {
    label: "Christmas",
    occasion: "christmas",
    prompt: "Funny Christmas wish for my bro Marcus",
  },
  {
    label: "New Year",
    occasion: "new_year",
    prompt: "A poetic Happy New Year note for Elena about fearless beginnings",
  },
  {
    label: "Anniversary",
    occasion: "anniversary",
    prompt: "Write a romantic 1-year anniversary letter for Maya from Ethan",
  },
  {
    label: "Just Because",
    occasion: "general",
    prompt: "A short heartfelt just because letter for my mom from Ava",
  },
];

export const SHOWCASE_CARDS: LetterCard[] = [
  {
    occasion: "birthday",
    tone: "funny",
    recipientName: "Daniel",
    senderName: "Your Co-Pilot",
    headline: "Another Year, Still Unbeaten",
    body: "Happy birthday to the only person who treats a Sunday match like a diplomatic summit. May your coffee stay hot, your team remember how to defend, and this new chapter bring outrageous wins.",
    suggestedReveal: "wax_seal",
    particleEffect: "confetti",
  },
  {
    occasion: "christmas",
    tone: "heartfelt",
    recipientName: "Claire",
    senderName: "With Love",
    headline: "Soft Lights & Quiet Joy",
    body: "When winter slows the city down, you are still the warmth every room leans toward. Wishing you slow mornings, wool socks, laughter at the table, and peace that lingers well past December.",
    suggestedReveal: "fold_open",
    particleEffect: "snow",
  },
  {
    occasion: "new_year",
    tone: "poetic",
    recipientName: "Julian",
    senderName: "Always Cheering",
    headline: "To the Unwritten Hours",
    body: "Midnight does not ask us to erase the past—only to turn the page with steadier hands. Step lightly into what comes next. May the year ahead answer your quietest hopes in daylight.",
    suggestedReveal: "scratch_reveal",
    particleEffect: "sparkles",
  },
  {
    occasion: "anniversary",
    tone: "heartfelt",
    recipientName: "Maya",
    senderName: "Ethan",
    headline: "Three Hundred Sixty-Five Days",
    body: "A whole year of borrowed sweaters, kitchen laughter, and learning how effortless home can feel beside you. If this is only our first chapter, I cannot wait to read every page after.",
    suggestedReveal: "wax_seal",
    particleEffect: "hearts",
  },
];

export const HERO_MORPH_CARD: LetterCard = {
  occasion: "birthday",
  tone: "funny",
  recipientName: "Daniel",
  senderName: "Sam",
  headline: "To My Favorite Penalty-Box Legend",
  body: "Happy birthday to the only guy who yells tactics at the TV like the manager has him on speakerphone. Here's to ninety-minute heart attacks, extra-time victories, and another year of proving age hasn't slowed our terrible celebrations—just our knees.",
  suggestedReveal: "wax_seal",
  particleEffect: "confetti",
};

export function encodeCardPayload(card: LetterCard): string {
  const json = JSON.stringify(card);
  if (typeof window !== "undefined") {
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  return Buffer.from(json, "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodeCardPayload(encoded: string): LetterCard | null {
  try {
    const padded = encoded
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
    const binary =
      typeof window !== "undefined"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("binary");
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<LetterCard>;
    if (!parsed || typeof parsed.headline !== "string" || typeof parsed.body !== "string") {
      return null;
    }
    const validOccasions: Occasion[] = [
      "birthday",
      "christmas",
      "new_year",
      "anniversary",
      "general",
    ];
    const validTones: Tone[] = ["heartfelt", "funny", "poetic", "short"];
    const validReveals: RevealMode[] = ["wax_seal", "fold_open", "scratch_reveal"];
    const validParticles: ParticleEffect[] = ["sparkles", "snow", "hearts", "confetti"];
    return {
      occasion: validOccasions.includes(parsed.occasion as Occasion)
        ? (parsed.occasion as Occasion)
        : "general",
      tone: validTones.includes(parsed.tone as Tone)
        ? (parsed.tone as Tone)
        : "heartfelt",
      recipientName: (parsed.recipientName || "Someone Special").slice(0, 60),
      senderName: (parsed.senderName || "With Love").slice(0, 60),
      headline: parsed.headline.slice(0, 120),
      body: parsed.body.slice(0, 1600),
      suggestedReveal: validReveals.includes(parsed.suggestedReveal as RevealMode)
        ? (parsed.suggestedReveal as RevealMode)
        : "wax_seal",
      particleEffect: validParticles.includes(parsed.particleEffect as ParticleEffect)
        ? (parsed.particleEffect as ParticleEffect)
        : "sparkles",
    };
  } catch {
    return null;
  }
}
