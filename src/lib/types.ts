export type Occasion =
  | "birthday"
  | "christmas"
  | "new_year"
  | "anniversary"
  | "general";

export type SceneTheme =
  | "birthday"
  | "christmas"
  | "new_year"
  | "anniversary"
  | "baby_shower"
  | "wedding"
  | "graduation"
  | "housewarming"
  | "get_well"
  | "celebration"
  | "thank_you"
  | "general";

export type Tone = "heartfelt" | "funny" | "poetic" | "short";

export type RevealMode = "wax_seal" | "fold_open" | "scratch_reveal";

export type ParticleEffect = "sparkles" | "snow" | "hearts" | "confetti";

export type PaperStock = "ivory" | "parchment" | "obsidian" | "pine" | "midnight" | "wine";

export type FontStyle = "serif" | "italic" | "script" | "minimal";

export type FrameStyle = "hairline" | "arch" | "filigree" | "crest" | "minimal";

export type CardAlignment = "left" | "center";

export type WaxFinish = "gold" | "bronze" | "obsidian" | "ivory";

export type DecorIntensity = "subtle" | "festive" | "grand";

export interface LetterCard {
  occasion: Occasion;
  tone: Tone;
  recipientName: string;
  senderName: string;
  headline: string;
  body: string;
  suggestedReveal: RevealMode;
  particleEffect: ParticleEffect;
  paperStock?: PaperStock;
  // Deep occasion & design customization
  motif?: string;
  fontStyle?: FontStyle;
  frameStyle?: FrameStyle;
  alignment?: CardAlignment;
  waxFinish?: WaxFinish;
  customMonogram?: string;
  greetingLabel?: string;
  dateLine?: string;
  postScript?: string;
  stampText?: string;
  // Illustrated occasion scene controls
  sceneTheme?: SceneTheme;
  decorIntensity?: DecorIntensity;
  showTopArt?: boolean;
  showCornerArt?: boolean;
  showCenterArt?: boolean;
  showScatter?: boolean;
}

export const SCENE_THEME_META: Record<
  SceneTheme,
  {
    label: string;
    labels: { top: string; corner: string; center: string; scatter: string };
  }
> = {
  birthday: {
    label: "Birthday",
    labels: { top: "Party Bunting", corner: "Balloons", center: "Birthday Cake", scatter: "Confetti" },
  },
  christmas: {
    label: "Christmas",
    labels: { top: "Pines & Baubles", corner: "Holly Twigs", center: "Pine Forest", scatter: "Snowflakes" },
  },
  new_year: {
    label: "New Year",
    labels: { top: "Fireworks", corner: "Starbursts", center: "2027 Mark", scatter: "Bubbles" },
  },
  anniversary: {
    label: "Anniversary",
    labels: { top: "Garland", corner: "Floral Sprigs", center: "Emblem", scatter: "Hearts" },
  },
  baby_shower: {
    label: "Baby Shower",
    labels: { top: "Moon & Bunting", corner: "Soft Clouds", center: "Baby Cradle", scatter: "Nursery Stars" },
  },
  wedding: {
    label: "Wedding",
    labels: { top: "Floral Arch", corner: "Olive Sprigs", center: "Twin Rings", scatter: "Gold Dust" },
  },
  graduation: {
    label: "Graduation",
    labels: { top: "Tassel Banner", corner: "Laurel Branches", center: "Cap & Diploma", scatter: "Gold Stars" },
  },
  housewarming: {
    label: "New Home",
    labels: { top: "Warm Lanterns", corner: "Botanicals", center: "House & Key", scatter: "Sparkles" },
  },
  get_well: {
    label: "Get Well",
    labels: { top: "Rising Sun", corner: "Chamomile", center: "Warm Teacup", scatter: "Soft Rays" },
  },
  celebration: {
    label: "Achievement",
    labels: { top: "Victory Ribbon", corner: "Spark Bursts", center: "Laurel Trophy", scatter: "Confetti" },
  },
  thank_you: {
    label: "Thank You",
    labels: { top: "Ribbon Arc", corner: "Eucalyptus", center: "Wax Seal Crest", scatter: "Petals" },
  },
  general: {
    label: "Botanical",
    labels: { top: "Top Accent", corner: "Wildflowers", center: "Watermark", scatter: "Dust" },
  },
};

export interface GenerateResponse {
  card: LetterCard;
  source: "gemini" | "local";
  prompt: string;
  generatedAt: string;
}

export interface OccasionMotif {
  id: string;
  label: string;
}

export const OCCASION_MOTIFS: Record<Occasion, OccasionMotif[]> = {
  birthday: [
    { id: "starburst", label: "Starburst" },
    { id: "candles", label: "Candlelight" },
    { id: "ribbons", label: "Gala Ribbons" },
    { id: "crest", label: "Jubilee Crest" },
  ],
  christmas: [
    { id: "starflake", label: "Starflake" },
    { id: "pines", label: "Winter Pines" },
    { id: "wreath", label: "Gilded Wreath" },
    { id: "baubles", label: "Ornaments" },
  ],
  new_year: [
    { id: "clock", label: "Midnight Dial" },
    { id: "fireworks", label: "Firework Burst" },
    { id: "horizon", label: "Celestial Arc" },
    { id: "champagne", label: "Toast Flutes" },
  ],
  anniversary: [
    { id: "rings", label: "Twin Rings" },
    { id: "olive", label: "Olive Sprig" },
    { id: "heart", label: "Atelier Heart" },
    { id: "constellation", label: "Two Stars" },
  ],
  general: [
    { id: "quill", label: "Quill" },
    { id: "botanical", label: "Botanical" },
    { id: "compass", label: "Compass" },
    { id: "sun", label: "Sunbeam" },
  ],
};

export const OCCASION_META: Record<
  Occasion,
  {
    label: string;
    shortLabel: string;
    monogram: string;
    stamp: string;
    defaultGreeting: string;
    defaultDate: string;
    defaultStock: PaperStock;
    defaultMotif: string;
    defaultFont: FontStyle;
    defaultFrame: FrameStyle;
    defaultParticle: ParticleEffect;
    defaultWax: WaxFinish;
    samplePrompt: string;
    subtitle: string;
    suggestions: string[];
  }
> = {
  birthday: {
    label: "Birthday",
    shortLabel: "Birthday",
    monogram: "B",
    stamp: "ANOTHER YEAR BRIGHTER",
    defaultGreeting: "Happy Birthday",
    defaultDate: "Milestone Edition",
    defaultStock: "ivory",
    defaultMotif: "starburst",
    defaultFont: "serif",
    defaultFrame: "hairline",
    defaultParticle: "confetti",
    defaultWax: "gold",
    samplePrompt:
      "A funny birthday letter for my best friend Daniel who loves football and late-night tacos",
    subtitle: "Cake, laughter & bright milestones",
    suggestions: [
      "Funny note for my best friend who loves football",
      "Heartfelt birthday letter for my mom",
      "Poetic milestone wish turning 25",
    ],
  },
  christmas: {
    label: "Merry Christmas",
    shortLabel: "Christmas",
    monogram: "C",
    stamp: "WINTER EDITION",
    defaultGreeting: "Merry Christmas",
    defaultDate: "December 25, 2026",
    defaultStock: "pine",
    defaultMotif: "pines",
    defaultFont: "script",
    defaultFrame: "filigree",
    defaultParticle: "snow",
    defaultWax: "gold",
    samplePrompt:
      "A heartfelt Merry Christmas letter for my sister Claire wishing her warmth and rest",
    subtitle: "Winter pines & candlelit wishes",
    suggestions: [
      "Warm Christmas letter for my sister Claire",
      "Funny holiday wish for my brother Marcus",
      "Poetic winter card for family back home",
    ],
  },
  new_year: {
    label: "Happy New Year",
    shortLabel: "New Year",
    monogram: "N",
    stamp: "MIDNIGHT CHAPTER",
    defaultGreeting: "Happy New Year",
    defaultDate: "January 1, 2027",
    defaultStock: "midnight",
    defaultMotif: "fireworks",
    defaultFont: "italic",
    defaultFrame: "arch",
    defaultParticle: "sparkles",
    defaultWax: "gold",
    samplePrompt:
      "A poetic Happy New Year note for my friend Julian about brave fresh starts",
    subtitle: "First pages & midnight toasts",
    suggestions: [
      "Poetic New Year toast for Julian",
      "Short bright note welcoming 2027",
      "Funny New Year pact with my best friend",
    ],
  },
  anniversary: {
    label: "Love Anniversary",
    shortLabel: "Anniversary",
    monogram: "A",
    stamp: "KEEPSAKE NO. 01",
    defaultGreeting: "Happy Anniversary",
    defaultDate: "One Year Together",
    defaultStock: "wine",
    defaultMotif: "rings",
    defaultFont: "script",
    defaultFrame: "filigree",
    defaultParticle: "hearts",
    defaultWax: "bronze",
    samplePrompt:
      "Write a romantic 1-year anniversary letter for Maya from Ethan",
    subtitle: "Quiet vows & shared seasons",
    suggestions: [
      "Romantic 1-year anniversary letter for Maya from Ethan",
      "Poetic note celebrating our quiet evenings together",
      "Playful anniversary card for my partner",
    ],
  },
  general: {
    label: "Just Because",
    shortLabel: "Just Because",
    monogram: "V",
    stamp: "VELLUM POST",
    defaultGreeting: "Thinking of You",
    defaultDate: "Sent Today",
    defaultStock: "parchment",
    defaultMotif: "botanical",
    defaultFont: "italic",
    defaultFrame: "crest",
    defaultParticle: "sparkles",
    defaultWax: "ivory",
    samplePrompt:
      "A short heartfelt just because note to thank my mom for always listening",
    subtitle: "Unscheduled tenderness",
    suggestions: [
      "Short thank-you note for my mom",
      "Encouraging letter before a big week",
      "Quiet reminder to a dear friend",
    ],
  },
};

export const TONE_LABELS: Record<Tone, string> = {
  heartfelt: "Heartfelt",
  funny: "Playful",
  poetic: "Poetic",
  short: "Concise",
};

export const REVEAL_LABELS: Record<
  RevealMode,
  { label: string; description: string }
> = {
  wax_seal: {
    label: "Wax Seal",
    description: "Break the sealed envelope & unfold",
  },
  fold_open: {
    label: "Fold Open",
    description: "Open a 3D bifold stationery cover",
  },
  scratch_reveal: {
    label: "Scratch Foil",
    description: "Rub away gilded foil to reveal",
  },
};

export const PARTICLE_LABELS: Record<ParticleEffect, string> = {
  sparkles: "Gold Dust",
  snow: "Snowfall",
  hearts: "Hearts",
  confetti: "Confetti",
};

export const PAPER_STOCK_META: Record<
  PaperStock,
  { label: string; description: string; swatch: string; isDark: boolean }
> = {
  ivory: {
    label: "Cotton Ivory",
    description: "Warm museum cream · Noir ink",
    swatch: "#FAF6F0",
    isDark: false,
  },
  parchment: {
    label: "Champagne Linen",
    description: "Gilded antique stock · Espresso ink",
    swatch: "#EFE5D1",
    isDark: false,
  },
  obsidian: {
    label: "Collector Noir",
    description: "Espresso velvet · Ivory & gold",
    swatch: "#171513",
    isDark: true,
  },
  pine: {
    label: "Winter Pine",
    description: "Holiday evergreen · Cream & gold",
    swatch: "#142620",
    isDark: true,
  },
  midnight: {
    label: "Midnight Ink",
    description: "New Year navy · Silver-gold ink",
    swatch: "#121A28",
    isDark: true,
  },
  wine: {
    label: "Atelier Claret",
    description: "Romantic garnet · Ivory & bronze",
    swatch: "#2B141A",
    isDark: true,
  },
};

export const FONT_STYLE_META: Record<FontStyle, { label: string; preview: string }> = {
  serif: { label: "Classic Serif", preview: "Aa" },
  italic: { label: "Editorial Italic", preview: "Aa" },
  script: { label: "Calligraphy", preview: "Aa" },
  minimal: { label: "Modern Sans", preview: "AA" },
};

export const FRAME_STYLE_META: Record<FrameStyle, { label: string }> = {
  hairline: { label: "Double Frame" },
  filigree: { label: "Ornate Filigree" },
  arch: { label: "Cathedral Arch" },
  crest: { label: "Corner Crest" },
  minimal: { label: "Open Minimal" },
};

export const WAX_FINISH_META: Record<WaxFinish, { label: string; swatch: string }> = {
  gold: { label: "Antique Gold", swatch: "#C9A96E" },
  bronze: { label: "Burnished Bronze", swatch: "#9A6B4C" },
  obsidian: { label: "Obsidian Wax", swatch: "#262320" },
  ivory: { label: "Ivory Pearl", swatch: "#EFE7DA" },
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
    prompt: "A heartfelt Merry Christmas letter for my sister Claire",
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
    paperStock: "ivory",
    motif: "starburst",
    fontStyle: "serif",
    frameStyle: "hairline",
    greetingLabel: "Happy Birthday",
    dateLine: "Milestone Edition",
    waxFinish: "gold",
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
    paperStock: "pine",
    motif: "pines",
    fontStyle: "script",
    frameStyle: "filigree",
    alignment: "center",
    greetingLabel: "Merry Christmas",
    dateLine: "December 25, 2026",
    waxFinish: "gold",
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
    paperStock: "midnight",
    motif: "fireworks",
    fontStyle: "italic",
    frameStyle: "arch",
    alignment: "center",
    greetingLabel: "Happy New Year",
    dateLine: "January 1, 2027",
    waxFinish: "gold",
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
    paperStock: "wine",
    motif: "rings",
    fontStyle: "script",
    frameStyle: "filigree",
    alignment: "center",
    greetingLabel: "Happy Anniversary",
    dateLine: "One Year Together",
    waxFinish: "bronze",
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
  paperStock: "ivory",
  motif: "starburst",
  fontStyle: "serif",
  frameStyle: "hairline",
  greetingLabel: "Happy Birthday",
  dateLine: "Edition No. 01",
  waxFinish: "gold",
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
    // Strip trailing punctuation often appended by WhatsApp/iMessage/SMS
    const cleaned = encoded.trim().replace(/[.,!?;:)\]]+$/g, "");
    const padded = cleaned
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(cleaned.length / 4) * 4, "=");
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
    const validStocks: PaperStock[] = [
      "ivory",
      "parchment",
      "obsidian",
      "pine",
      "midnight",
      "wine",
    ];
    const validFonts: FontStyle[] = ["serif", "italic", "script", "minimal"];
    const validFrames: FrameStyle[] = [
      "hairline",
      "arch",
      "filigree",
      "crest",
      "minimal",
    ];
    const validWax: WaxFinish[] = ["gold", "bronze", "obsidian", "ivory"];

    const occasion = validOccasions.includes(parsed.occasion as Occasion)
      ? (parsed.occasion as Occasion)
      : "general";

    const validScenes: SceneTheme[] = [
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
    return {
      occasion,
      sceneTheme: validScenes.includes(parsed.sceneTheme as SceneTheme)
        ? (parsed.sceneTheme as SceneTheme)
        : occasion,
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
      paperStock: validStocks.includes(parsed.paperStock as PaperStock)
        ? (parsed.paperStock as PaperStock)
        : OCCASION_META[occasion].defaultStock,
      motif: typeof parsed.motif === "string" ? parsed.motif.slice(0, 32) : OCCASION_META[occasion].defaultMotif,
      fontStyle: validFonts.includes(parsed.fontStyle as FontStyle)
        ? (parsed.fontStyle as FontStyle)
        : "serif",
      frameStyle: validFrames.includes(parsed.frameStyle as FrameStyle)
        ? (parsed.frameStyle as FrameStyle)
        : "hairline",
      alignment: parsed.alignment === "center" ? "center" : "left",
      waxFinish: validWax.includes(parsed.waxFinish as WaxFinish)
        ? (parsed.waxFinish as WaxFinish)
        : "gold",
      customMonogram: typeof parsed.customMonogram === "string" ? parsed.customMonogram.slice(0, 2) : "",
      greetingLabel: typeof parsed.greetingLabel === "string" ? parsed.greetingLabel.slice(0, 60) : "",
      dateLine: typeof parsed.dateLine === "string" ? parsed.dateLine.slice(0, 48) : "",
      postScript: typeof parsed.postScript === "string" ? parsed.postScript.slice(0, 240) : "",
      stampText: typeof parsed.stampText === "string" ? parsed.stampText.slice(0, 40) : "",
      decorIntensity:
        parsed.decorIntensity === "subtle" ||
        parsed.decorIntensity === "festive" ||
        parsed.decorIntensity === "grand"
          ? parsed.decorIntensity
          : "festive",
      showTopArt: parsed.showTopArt !== false,
      showCornerArt: parsed.showCornerArt !== false,
      showCenterArt: parsed.showCenterArt !== false,
      showScatter: parsed.showScatter !== false,
    };
  } catch {
    return null;
  }
}
