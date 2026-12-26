import {
  FontStyle,
  FrameStyle,
  LetterCard,
  Occasion,
  PaperStock,
  ParticleEffect,
  RevealMode,
  SceneTheme,
  Tone,
  WaxFinish,
} from "./types";

const VALID_OCCASIONS: Occasion[] = [
  "birthday",
  "christmas",
  "new_year",
  "anniversary",
  "general",
];
const VALID_SCENES: SceneTheme[] = [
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
const VALID_TONES: Tone[] = ["heartfelt", "funny", "poetic", "short"];
const VALID_REVEALS: RevealMode[] = ["wax_seal", "fold_open", "scratch_reveal"];
const VALID_PARTICLES: ParticleEffect[] = ["sparkles", "snow", "hearts", "confetti"];
const VALID_STOCKS: PaperStock[] = [
  "ivory",
  "parchment",
  "obsidian",
  "pine",
  "midnight",
  "wine",
];
const VALID_FONTS: FontStyle[] = ["serif", "italic", "script", "minimal"];
const VALID_FRAMES: FrameStyle[] = ["hairline", "arch", "filigree", "crest", "minimal"];
const VALID_WAX: WaxFinish[] = ["gold", "bronze", "obsidian", "ivory"];

function cleanName(raw: string): string {
  return raw
    .trim()
    .replace(/[.,!?;:"'()]+$/g, "")
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function detectScene(text: string): SceneTheme {
  const l = text.toLowerCase();
  if (/(baby shower|new baby|expecting|mom[- ]to[- ]be|dad[- ]to[- ]be|welcome baby|little one|bundle of joy|newborn|baby boy|baby girl)/.test(l))
    return "baby_shower";
  if (/(wedding|bridal|bride|groom|engaged|engagement|mr & mrs|just married|vows|newlywed)/.test(l))
    return "wedding";
  if (/(graduat|class of|diploma|degree|convocation|med school|law school|phd|valedictorian|cap and gown)/.test(l))
    return "graduation";
  if (/(housewarming|new home|new house|new apartment|first home|moved in|welcome home)/.test(l))
    return "housewarming";
  if (/(get well|speedy recovery|recover|hospital|surgery|feel better|under the weather|healing)/.test(l))
    return "get_well";
  if (/(thank you|thanks|grateful|appreciate|gratitude|mentor|teacher)/.test(l))
    return "thank_you";
  if (/(congrat|promotion|new job|retired|retirement|launch|marathon|milestone|award|proud of you|passed|exam|business|bakery|studio|opening|eid|diwali|thanksgiving|easter)/.test(l))
    return "celebration";
  if (/(birthday|bday|b-day|turning \d+|born day)/.test(l)) return "birthday";
  if (/(christmas|xmas|merry|holiday|santa|winter wish|noel)/.test(l)) return "christmas";
  if (/(new year|nye|202\d|fresh start|midnight|january)/.test(l)) return "new_year";
  if (/(anniversary|romantic|\d+[- ]year|valentine|love letter|partner|wife|husband|girlfriend|boyfriend|soulmate)/.test(l))
    return "anniversary";
  return "general";
}

function mapSceneToOccasion(scene: SceneTheme): Occasion {
  if (
    scene === "birthday" ||
    scene === "christmas" ||
    scene === "new_year" ||
    scene === "anniversary"
  ) {
    return scene;
  }
  return "general";
}

function detectTone(text: string): Tone {
  const lower = text.toLowerCase();
  if (/(funny|hilarious|joke|roast|witty|playful|bro|dude|goofy|cheeky|laugh)/.test(lower))
    return "funny";
  if (/(poetic|lyric|prose|dreamy|literary|elegant|velvet|stars|moon|timeless)/.test(lower))
    return "poetic";
  if (/(short|brief|quick|simple|tiny|minimal|concise|sweet note)/.test(lower))
    return "short";
  return "heartfelt";
}

function extractRecipient(text: string): string {
  const stop = /^(who|that|from|about|on|for|with|this|wishing|saying|because|to|welcoming|graduating|turning|celebrating|opening|moving|starting|getting)$/i;
  const patterns = [
    /\bproud of (?:you|my [a-z]+)\s+([A-Z][a-zA-Z]{1,20})\b/,
    /\b(?:for|to)\s+(?:my\s+)?(?:best friend|friend|bro|brother|sister|sis|mom|mother|dad|father|partner|wife|husband|girlfriend|boyfriend|cousin|mentor|boss|colleague|teacher|aunt|uncle|grandma|grandpa|daughter|son)\s+([A-Z]?[a-zA-Z]{2,20}(?:\s*(?:&|and)\s*[A-Z][a-zA-Z]{2,20})?)\b/i,
    /\b(?:for|to)\s+([A-Z][a-zA-Z]{1,20}(?:\s*(?:&|and)\s*[A-Z][a-zA-Z]{1,20})?)\b/,
    /\b(?:for|to)\s+my\s+(best friend|brother|bro|sister|sis|mom|mother|dad|father|partner|wife|husband|girlfriend|boyfriend|love|daughter|son)\b/i,
  ];
  for (const regex of patterns) {
    const m = text.match(regex);
    if (m?.[1] && !stop.test(m[1]) && m[1].length > 1) {
      return cleanName(m[1]);
    }
  }
  return "Someone Dear";
}

function extractSender(text: string): string {
  const m = text.match(/\b(?:from|signed|by)\s+([A-Z]?[a-zA-Z]{2,20})\b/i);
  if (m?.[1] && !["the", "your", "my", "our", "me", "us", "heart"].includes(m[1].toLowerCase())) {
    return cleanName(m[1]);
  }
  return "With Love";
}

function extractCustomDetail(text: string): string {
  const l = text.toLowerCase();
  if (l.includes("football")) return " From watching every match like a championship final, you turn every ordinary day into a highlight reel.";
  if (l.includes("coffee")) return " May your espresso always be hot and your mornings unhurried.";
  if (l.includes("baby boy")) return " This little boy is already so deeply lucky to be greeted by your warmth and laughter.";
  if (l.includes("baby girl")) return " This little girl is already surrounded by more love than words could ever measure.";
  if (l.includes("med school") || l.includes("doctor")) return " Every sleepless night and textbook page led straight to the moment you earned that title.";
  if (l.includes("bakery") || l.includes("cafe")) return " May every morning smell of fresh starts and every doorway stay bright with welcome.";
  if (l.includes("dog") || l.includes("puppy")) return " May every walk be sunny and every treat well-earned.";
  return "";
}

function presetForScene(scene: SceneTheme): {
  paperStock: PaperStock;
  motif: string;
  fontStyle: FontStyle;
  frameStyle: FrameStyle;
  alignment: "left" | "center";
  waxFinish: WaxFinish;
  suggestedReveal: RevealMode;
  particleEffect: ParticleEffect;
  stampText: string;
  greetingLabel: string;
  dateLine: string;
  customMonogram: string;
} {
  switch (scene) {
    case "baby_shower":
      return {
        paperStock: "ivory",
        motif: "sun",
        fontStyle: "script",
        frameStyle: "arch",
        alignment: "center",
        waxFinish: "ivory",
        suggestedReveal: "wax_seal",
        particleEffect: "sparkles",
        stampText: "BABY SHOWER",
        greetingLabel: "Welcome, Little One",
        dateLine: "A Sweet New Beginning",
        customMonogram: "B",
      };
    case "wedding":
      return {
        paperStock: "parchment",
        motif: "rings",
        fontStyle: "script",
        frameStyle: "filigree",
        alignment: "center",
        waxFinish: "gold",
        suggestedReveal: "wax_seal",
        particleEffect: "sparkles",
        stampText: "CELEBRATION OF LOVE",
        greetingLabel: "To Forever Together",
        dateLine: "Wedding Edition",
        customMonogram: "W",
      };
    case "graduation":
      return {
        paperStock: "midnight",
        motif: "crest",
        fontStyle: "serif",
        frameStyle: "hairline",
        alignment: "center",
        waxFinish: "gold",
        suggestedReveal: "fold_open",
        particleEffect: "confetti",
        stampText: "GRADUATION HONORS",
        greetingLabel: "Congratulations Graduate",
        dateLine: "Class of 2026",
        customMonogram: "G",
      };
    case "housewarming":
      return {
        paperStock: "parchment",
        motif: "olive",
        fontStyle: "italic",
        frameStyle: "crest",
        alignment: "center",
        waxFinish: "bronze",
        suggestedReveal: "fold_open",
        particleEffect: "sparkles",
        stampText: "NEW HOME EDITION",
        greetingLabel: "Welcome Home",
        dateLine: "First Keys",
        customMonogram: "H",
      };
    case "get_well":
      return {
        paperStock: "ivory",
        motif: "botanical",
        fontStyle: "italic",
        frameStyle: "arch",
        alignment: "center",
        waxFinish: "ivory",
        suggestedReveal: "fold_open",
        particleEffect: "sparkles",
        stampText: "WARMEST WISHES",
        greetingLabel: "Sending Gentle Strength",
        dateLine: "Thinking of You",
        customMonogram: "W",
      };
    case "celebration":
      return {
        paperStock: "obsidian",
        motif: "starburst",
        fontStyle: "serif",
        frameStyle: "hairline",
        alignment: "center",
        waxFinish: "gold",
        suggestedReveal: "scratch_reveal",
        particleEffect: "confetti",
        stampText: "CONGRATULATIONS",
        greetingLabel: "Well Deserved",
        dateLine: "Milestone Moment",
        customMonogram: "C",
      };
    case "thank_you":
      return {
        paperStock: "ivory",
        motif: "olive",
        fontStyle: "italic",
        frameStyle: "filigree",
        alignment: "center",
        waxFinish: "gold",
        suggestedReveal: "wax_seal",
        particleEffect: "sparkles",
        stampText: "WITH GRATITUDE",
        greetingLabel: "Thank You Kindly",
        dateLine: "A Note of Thanks",
        customMonogram: "T",
      };
    case "christmas":
      return {
        paperStock: "pine",
        motif: "pines",
        fontStyle: "script",
        frameStyle: "filigree",
        alignment: "center",
        waxFinish: "gold",
        suggestedReveal: "fold_open",
        particleEffect: "snow",
        stampText: "WINTER EDITION",
        greetingLabel: "Merry Christmas",
        dateLine: "December 25, 2026",
        customMonogram: "C",
      };
    case "new_year":
      return {
        paperStock: "midnight",
        motif: "fireworks",
        fontStyle: "italic",
        frameStyle: "arch",
        alignment: "center",
        waxFinish: "gold",
        suggestedReveal: "scratch_reveal",
        particleEffect: "sparkles",
        stampText: "MIDNIGHT CHAPTER",
        greetingLabel: "Happy New Year",
        dateLine: "January 1, 2027",
        customMonogram: "27",
      };
    case "anniversary":
      return {
        paperStock: "wine",
        motif: "rings",
        fontStyle: "script",
        frameStyle: "filigree",
        alignment: "center",
        waxFinish: "bronze",
        suggestedReveal: "wax_seal",
        particleEffect: "hearts",
        stampText: "KEEPSAKE NO. 01",
        greetingLabel: "Happy Anniversary",
        dateLine: "One Year Together",
        customMonogram: "A",
      };
    case "birthday":
      return {
        paperStock: "ivory",
        motif: "starburst",
        fontStyle: "serif",
        frameStyle: "hairline",
        alignment: "left",
        waxFinish: "gold",
        suggestedReveal: "wax_seal",
        particleEffect: "confetti",
        stampText: "ANOTHER YEAR BRIGHTER",
        greetingLabel: "Happy Birthday",
        dateLine: "Milestone Edition",
        customMonogram: "B",
      };
    default:
      return {
        paperStock: "parchment",
        motif: "botanical",
        fontStyle: "italic",
        frameStyle: "crest",
        alignment: "left",
        waxFinish: "ivory",
        suggestedReveal: "fold_open",
        particleEffect: "sparkles",
        stampText: "VELLUM POST",
        greetingLabel: "Thinking of You",
        dateLine: "Sent Today",
        customMonogram: "V",
      };
  }
}

export function parseAndGenerateLocal(rawPrompt: string): LetterCard {
  const prompt = rawPrompt.trim();
  const sceneTheme = detectScene(prompt);
  const occasion = mapSceneToOccasion(sceneTheme);
  const tone = detectTone(prompt);
  const recipientName = extractRecipient(prompt);
  const senderName = extractSender(prompt);
  const extra = extractCustomDetail(prompt);
  const preset = presetForScene(sceneTheme);

  const copyByScene: Record<SceneTheme, { headline: string; body: string }> = {
    baby_shower: {
      headline: `A Sweet Arrival Awaits, ${recipientName}`,
      body: `What a joy it is to celebrate this brightest new chapter with you. Tiny shoes, quiet lullabies, and a love bigger than anything you have ever known are just around the corner.${extra} Wishing you restful days, gentle laughter, and a nursery filled with pure wonder.`,
    },
    wedding: {
      headline: `To a Lifetime Together, ${recipientName}`,
      body: `May the vows you share today become the quiet anchor of every season ahead—bright in ordinary mornings, steady through every storm, and rich with laughter around a full table.${extra} Wishing you an unforgettable beginning and a love that only deepens with time.`,
    },
    graduation: {
      headline: `So Proud of You, ${recipientName}`,
      body: `You showed up, stayed curious, and turned quiet dedication into a milestone worth framing forever.${extra} Pause tonight and savor how far you have climbed—the next chapter is yours to write boldly and brilliantly.`,
    },
    housewarming: {
      headline: `Warmest Welcome Home, ${recipientName}`,
      body: `May these new walls hold gentle mornings, late-night stories, music drifting from the kitchen, and friends who always stay a little longer than planned.${extra} Wishing you peace, comfort, and endless joy in every room.`,
    },
    get_well: {
      headline: `Gentle Days Ahead, ${recipientName}`,
      body: `Take all the quiet rest you need while brighter mornings make their way back to you. You are held tightly in our thoughts—no rush, no pressure, only warm wishes for steady strength and comfort.${extra}`,
    },
    celebration: {
      headline: `Here's to This Victory, ${recipientName}`,
      body: `Big moments are built out of countless quiet ones nobody else sees—and you earned every single applause line today.${extra} Raise a glass, soak in the pride, and keep chasing what lights you up.`,
    },
    thank_you: {
      headline: `With Deepest Gratitude, ${recipientName}`,
      body: `Kindness like yours lingers long after the moment has passed. I simply wanted to put into ink how genuinely grateful I am for your thoughtfulness, time, and steady heart.${extra} Thank you—truly.`,
    },
    birthday: {
      headline:
        tone === "funny"
          ? `Still Unbeaten, ${recipientName}`
          : `Happy Birthday, ${recipientName}`,
      body:
        tone === "funny"
          ? `Another year of questionable tactics, unmatched loyalty, and elite storytelling.${extra} Cake first, responsibilities Monday—here's to unforgettable wins all year long.`
          : `Another trip around the sun looks remarkably bright on you.${extra} May this year bring deep rest, bold beginnings, and moments worth keeping forever.`,
    },
    christmas: {
      headline: `Warmest Christmas Wishes, ${recipientName}`,
      body: `As December settles softly over the city, may your home glow with candlelight, slow mornings, generous laughter, and peace that endures long past the season.${extra}`,
    },
    new_year: {
      headline: `To the Unwritten Hours, ${recipientName}`,
      body: `Midnight does not erase the chapters behind us; it simply hands us a clean page and a steadier pen.${extra} Step lightly into 2027—may it answer your quietest hopes in bright daylight.`,
    },
    anniversary: {
      headline: `Our Chapter Together, ${recipientName}`,
      body: `Every ordinary day softens when shared with you—the quiet coffees, the unscripted laughter, the comfort of knowing we walk side by side.${extra} If this is our story so far, I want every page that follows.`,
    },
    general: {
      headline: `Just Because I Thought of You, ${recipientName}`,
      body: `No calendar required to tell someone they matter. I just wanted to send a quiet note across the noise to remind you how deeply appreciated you are.${extra}`,
    },
  };

  const chosen = copyByScene[sceneTheme];

  return {
    occasion,
    sceneTheme,
    tone,
    recipientName,
    senderName,
    headline: chosen.headline,
    body: chosen.body,
    suggestedReveal: preset.suggestedReveal,
    particleEffect: preset.particleEffect,
    paperStock: preset.paperStock,
    motif: preset.motif,
    fontStyle: preset.fontStyle,
    frameStyle: preset.frameStyle,
    alignment: preset.alignment,
    waxFinish: preset.waxFinish,
    stampText: preset.stampText,
    greetingLabel: preset.greetingLabel,
    dateLine: preset.dateLine,
    customMonogram: preset.customMonogram,
    decorIntensity: "festive",
    showTopArt: true,
    showCornerArt: true,
    showCenterArt: true,
    showScatter: true,
  };
}

function sanitizeCard(
  candidate: Partial<LetterCard>,
  fallback: LetterCard
): LetterCard {
  return {
    occasion: VALID_OCCASIONS.includes(candidate.occasion as Occasion)
      ? (candidate.occasion as Occasion)
      : fallback.occasion,
    sceneTheme: VALID_SCENES.includes(candidate.sceneTheme as SceneTheme)
      ? (candidate.sceneTheme as SceneTheme)
      : fallback.sceneTheme,
    tone: VALID_TONES.includes(candidate.tone as Tone)
      ? (candidate.tone as Tone)
      : fallback.tone,
    recipientName:
      typeof candidate.recipientName === "string" && candidate.recipientName.trim()
        ? candidate.recipientName.trim().slice(0, 60)
        : fallback.recipientName,
    senderName:
      typeof candidate.senderName === "string" && candidate.senderName.trim()
        ? candidate.senderName.trim().slice(0, 60)
        : fallback.senderName,
    headline:
      typeof candidate.headline === "string" && candidate.headline.trim()
        ? candidate.headline.trim().slice(0, 120)
        : fallback.headline,
    body:
      typeof candidate.body === "string" && candidate.body.trim()
        ? candidate.body.trim().slice(0, 1600)
        : fallback.body,
    suggestedReveal: VALID_REVEALS.includes(candidate.suggestedReveal as RevealMode)
      ? (candidate.suggestedReveal as RevealMode)
      : fallback.suggestedReveal,
    particleEffect: VALID_PARTICLES.includes(candidate.particleEffect as ParticleEffect)
      ? (candidate.particleEffect as ParticleEffect)
      : fallback.particleEffect,
    paperStock: VALID_STOCKS.includes(candidate.paperStock as PaperStock)
      ? (candidate.paperStock as PaperStock)
      : fallback.paperStock,
    fontStyle: VALID_FONTS.includes(candidate.fontStyle as FontStyle)
      ? (candidate.fontStyle as FontStyle)
      : fallback.fontStyle,
    frameStyle: VALID_FRAMES.includes(candidate.frameStyle as FrameStyle)
      ? (candidate.frameStyle as FrameStyle)
      : fallback.frameStyle,
    waxFinish: VALID_WAX.includes(candidate.waxFinish as WaxFinish)
      ? (candidate.waxFinish as WaxFinish)
      : fallback.waxFinish,
    stampText:
      typeof candidate.stampText === "string" && candidate.stampText.trim()
        ? candidate.stampText.trim().slice(0, 32).toUpperCase()
        : fallback.stampText,
    greetingLabel:
      typeof candidate.greetingLabel === "string" && candidate.greetingLabel.trim()
        ? candidate.greetingLabel.trim().slice(0, 50)
        : fallback.greetingLabel,
    dateLine:
      typeof candidate.dateLine === "string" && candidate.dateLine.trim()
        ? candidate.dateLine.trim().slice(0, 40)
        : fallback.dateLine,
    customMonogram:
      typeof candidate.customMonogram === "string" && candidate.customMonogram.trim()
        ? candidate.customMonogram.trim().slice(0, 2).toUpperCase()
        : fallback.customMonogram,
    alignment: candidate.alignment === "center" ? "center" : fallback.alignment,
    motif: fallback.motif,
    decorIntensity: "festive",
    showTopArt: true,
    showCornerArt: true,
    showCenterArt: true,
    showScatter: true,
  };
}

export async function generateLetterFromPrompt(
  prompt: string
): Promise<{ card: LetterCard; source: "gemini" | "local" }> {
  const fallback = parseAndGenerateLocal(prompt);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return { card: fallback, source: "local" };
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const systemInstruction = `You are Vellum, a luxury bespoke stationery designer and writer.
Match ANY event the user describes — Baby Shower, Wedding, Graduation, Housewarming, Get Well, Thank You, Promotion, Retirement, Birthday, Christmas, New Year, Anniversary, Eid, Diwali, etc.
Return ONLY valid JSON matching this exact schema:
{
  "occasion": "birthday" | "christmas" | "new_year" | "anniversary" | "general",
  "sceneTheme": "birthday" | "christmas" | "new_year" | "anniversary" | "baby_shower" | "wedding" | "graduation" | "housewarming" | "get_well" | "celebration" | "thank_you" | "general",
  "tone": "heartfelt" | "funny" | "poetic" | "short",
  "recipientName": "string",
  "senderName": "string",
  "headline": "string (poetic or witty 3-7 words tailored to the exact event)",
  "body": "string (35-80 words, crisp warm prose, no emojis, no markdown)",
  "stampText": "string (2-3 uppercase words like BABY SHOWER, CLASS OF 2026, WELCOME HOME)",
  "greetingLabel": "string (short tailored greeting like Welcome, Little One)",
  "dateLine": "string (short occasion subtitle or date)",
  "customMonogram": "string (1-2 uppercase letters)",
  "paperStock": "ivory" | "parchment" | "obsidian" | "pine" | "midnight" | "wine",
  "fontStyle": "serif" | "italic" | "script" | "minimal",
  "frameStyle": "hairline" | "arch" | "filigree" | "crest" | "minimal",
  "alignment": "left" | "center",
  "waxFinish": "gold" | "bronze" | "obsidian" | "ivory",
  "suggestedReveal": "wax_seal" | "fold_open" | "scratch_reveal",
  "particleEffect": "sparkles" | "snow" | "hearts" | "confetti"
}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemInstruction}\n\nNote: "${prompt}"` }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.85,
        },
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) return { card: fallback, source: "local" };
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return { card: fallback, source: "local" };

    const parsed = JSON.parse(rawText) as Partial<LetterCard>;
    return { card: sanitizeCard(parsed, fallback), source: "gemini" };
  } catch {
    return { card: fallback, source: "local" };
  }
}
