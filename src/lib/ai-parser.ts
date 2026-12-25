import {
  LetterCard,
  Occasion,
  ParticleEffect,
  RevealMode,
  Tone,
} from "./types";

const VALID_OCCASIONS: Occasion[] = [
  "birthday",
  "christmas",
  "new_year",
  "anniversary",
  "general",
];
const VALID_TONES: Tone[] = ["heartfelt", "funny", "poetic", "short"];
const VALID_REVEALS: RevealMode[] = ["wax_seal", "fold_open", "scratch_reveal"];
const VALID_PARTICLES: ParticleEffect[] = [
  "sparkles",
  "snow",
  "hearts",
  "confetti",
];

function cleanName(raw: string): string {
  return raw
    .trim()
    .replace(/[.,!?;:"'()]+$/g, "")
    .split(/\s+/)
    .slice(0, 3)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function detectOccasion(text: string): Occasion {
  const lower = text.toLowerCase();
  if (/(birthday|bday|b-day|turning \d+|born day)/.test(lower)) return "birthday";
  if (/(christmas|xmas|merry|holiday|santa|winter wish|noel)/.test(lower))
    return "christmas";
  if (/(new year|nye|202\d|fresh start|midnight|january)/.test(lower))
    return "new_year";
  if (
    /(anniversary|romantic|\d+[- ]year|valentine|love letter|partner|wife|husband|girlfriend|boyfriend|babe|soulmate)/.test(
      lower
    )
  )
    return "anniversary";
  return "general";
}

function detectTone(text: string): Tone {
  const lower = text.toLowerCase();
  if (/(funny|hilarious|joke|roast|witty|playful|bro|dude|goofy|cheeky|laugh)/.test(lower))
    return "funny";
  if (/(poetic|lyric|prose|dreamy|literary|elegant|velvet|stars|moon|timeless)/.test(lower))
    return "poetic";
  if (/(short|brief|quick|simple|tiny|minimal|concise|sweet note|one line)/.test(lower))
    return "short";
  return "heartfelt";
}

function extractRecipient(text: string): string {
  // Explicit "for <Name>" or "to <Name>"
  const relationStop =
    /\b(who|that|from|about|on|for|with|this|wishing|saying|because|to)\b/i;

  const patterns = [
    /\b(?:for|to)\s+(?:my\s+)?(?:best friend|friend|bro|brother|sister|sis|mom|mother|dad|father|partner|wife|husband|girlfriend|boyfriend|cousin|mentor|boss|colleague|teacher|aunt|uncle|grandma|grandpa)\s+([A-Z]?[a-zA-Z]{2,20})\b/i,
    /\b(?:for|to)\s+([A-Z][a-zA-Z]{1,20}(?:\s+[A-Z][a-zA-Z]{1,20})?)\b/,
    /\b(?:for|to)\s+my\s+(best friend|brother|bro|sister|sis|mom|mother|dad|father|partner|wife|husband|girlfriend|boyfriend|love)\b/i,
  ];

  for (const regex of patterns) {
    const match = text.match(regex);
    if (match && match[1]) {
      const candidate = match[1].trim();
      if (!relationStop.test(candidate) && candidate.length > 1) {
        if (candidate.toLowerCase() === "bro") return "Bro";
        if (candidate.toLowerCase() === "mom") return "Mom";
        if (candidate.toLowerCase() === "dad") return "Dad";
        return cleanName(candidate);
      }
    }
  }

  return "Someone Dear";
}

function extractSender(text: string): string {
  const fromMatch = text.match(/\b(?:from|signed|by)\s+([A-Z]?[a-zA-Z]{2,20})\b/i);
  if (fromMatch && fromMatch[1]) {
    const word = fromMatch[1].toLowerCase();
    if (!["the", "your", "my", "our", "me", "us", "heart"].includes(word)) {
      return cleanName(fromMatch[1]);
    }
  }
  return "With Love";
}

function extractInterest(text: string): string | null {
  const lower = text.toLowerCase();
  const matches = [
    { key: "football", phrase: "watching every match like a championship final" },
    { key: "soccer", phrase: "celebrating every late-minute goal like it's a world cup" },
    { key: "basketball", phrase: "calling every play from the living room couch" },
    { key: "coffee", phrase: "treating espresso as an essential life force" },
    { key: "taco", phrase: "turning late-night tacos into a sacred ritual" },
    { key: "pizza", phrase: "debating the objectively best slice in town" },
    { key: "music", phrase: "making every car ride feel like a movie soundtrack" },
    { key: "travel", phrase: "chasing stamp-filled passports and spontaneous detours" },
    { key: "coding", phrase: "turning caffeine and stubborn bugs into magic" },
    { key: "gaming", phrase: "refusing to end the night on a loss" },
    { key: "book", phrase: "disappearing happily into another chapter" },
    { key: "dog", phrase: "getting distracted by every dog across the street" },
    { key: "cat", phrase: "quietly negotiating with a very opinionated cat" },
    { key: "cooking", phrase: "making the whole kitchen smell like pure comfort" },
    { key: "gym", phrase: "never skipping the pep talk before a heavy set" },
    { key: "photo", phrase: "capturing the tiny golden moments everyone else misses" },
  ];
  const found = matches.find((m) => lower.includes(m.key));
  return found ? found.phrase : null;
}

function extractMilestone(text: string): string | null {
  const match = text.match(/\b(\d+)[- ]year(?:s)?\b/i);
  if (match) return `${match[1]}-year`;
  return null;
}

function defaultsForOccasion(occasion: Occasion): {
  suggestedReveal: RevealMode;
  particleEffect: ParticleEffect;
} {
  switch (occasion) {
    case "birthday":
      return { suggestedReveal: "wax_seal", particleEffect: "confetti" };
    case "christmas":
      return { suggestedReveal: "fold_open", particleEffect: "snow" };
    case "new_year":
      return { suggestedReveal: "scratch_reveal", particleEffect: "sparkles" };
    case "anniversary":
      return { suggestedReveal: "wax_seal", particleEffect: "hearts" };
    default:
      return { suggestedReveal: "fold_open", particleEffect: "sparkles" };
  }
}

export function parseAndGenerateLocal(rawPrompt: string): LetterCard {
  const prompt = rawPrompt.trim();
  const occasion = detectOccasion(prompt);
  const tone = detectTone(prompt);
  const recipientName = extractRecipient(prompt);
  const senderName = extractSender(prompt);
  const interest = extractInterest(prompt);
  const milestone = extractMilestone(prompt);
  const { suggestedReveal, particleEffect } = defaultsForOccasion(occasion);

  const interestLine = interest
    ? ` From ${interest}, you somehow make every ordinary day feel unforgettable.`
    : "";

  const templates: Record<Occasion, Record<Tone, { headline: string; body: string }>> = {
    birthday: {
      heartfelt: {
        headline: `Happy Birthday, ${recipientName}`,
        body: `Another trip around the sun looks remarkably good on you.${interestLine} Thank you for the steadiness, laughter, and unmistakable light you bring into every room you enter. May this next year meet you with deep rest, brave beginnings, and moments worth framing forever.`,
      },
      funny: {
        headline: `Still Unbeaten, ${recipientName}`,
        body: `Congratulations on surviving another year of questionable decisions and elite storytelling.${interestLine} Consider this your official permission slip to eat cake first, ignore adulting until Monday, and celebrate like the candles aren't becoming a mild fire hazard. Here's to extra-time wins all year long.`,
      },
      poetic: {
        headline: `A New Season Begins for ${recipientName}`,
        body: `May the year ahead unfold like velvet paper—quietly generous, unexpectedly bright, and written at your own unhurried pace.${interestLine} You carry warmth the way evening carries lantern light. Happy birthday to a rare and luminous soul.`,
      },
      short: {
        headline: `Here's to You, ${recipientName}`,
        body: `Wishing you the kind of birthday that lingers in the best way—big laughs, favorite people, and everything good rushing toward you this year.${interestLine}`,
      },
    },
    christmas: {
      heartfelt: {
        headline: `Warmest Christmas Wishes, ${recipientName}`,
        body: `As the lights settle low and December slows the world down, I wanted to pause and tell you how grateful I am for you.${interestLine} Wishing you slow mornings, full tables, soft music, and a peace that stays long after the ornaments are tucked away.`,
      },
      funny: {
        headline: `Merry Christmas, ${recipientName} (No Coal This Year)`,
        body: `Somehow we made it through the entire year with our friendship intact and only mildly questionable choices.${interestLine} May your stocking be heavy, your leftovers legendary, and your relatives ask zero awkward questions before dessert. Merry Christmas!`,
      },
      poetic: {
        headline: `Under Winter's Quiet Glow`,
        body: `December asks us to gather close to what endures—lantern light, gentle silence, and the people who feel like shelter.${interestLine} May this Christmas wrap you in quiet wonder and carry gentle warmth straight into the coming year.`,
      },
      short: {
        headline: `Merry Christmas, ${recipientName}`,
        body: `Sending winter warmth, easy laughter, and a bright, peaceful holiday straight to your doorstep.${interestLine}`,
      },
    },
    new_year: {
      heartfelt: {
        headline: `To Everything Waiting for You, ${recipientName}`,
        body: `Thank you for being part of the memories that anchored this year.${interestLine} As the calendar turns, I hope you step into the new chapter feeling proud of how far you've come and wildly hopeful about what hasn't arrived yet. Happy New Year.`,
      },
      funny: {
        headline: `New Year, Same Legend`,
        body: `Let's make a pact: this year we keep the good habits until at least February and upgrade the snacks immediately.${interestLine} Cheers to fresh notebooks, bold plans, and laughing our way through every plot twist 2027 throws our way.`,
      },
      poetic: {
        headline: `To the Unwritten Hours`,
        body: `Midnight does not erase the chapters behind us; it simply hands us a clean margin and a steadier pen.${interestLine} Step gently into what comes next. May the coming year answer your quietest hopes in bright, unmistakable daylight.`,
      },
      short: {
        headline: `Happy New Year, ${recipientName}`,
        body: `Here's to clean pages, brighter mornings, and the kind of joy that finds you unexpectedly all year long.`,
      },
    },
    anniversary: {
      heartfelt: {
        headline: milestone
          ? `Our ${milestone} Chapter, ${recipientName}`
          : `Still Choosing You, ${recipientName}`,
        body: `Every ordinary day somehow softens when I get to share it with you—the quiet coffees, the unscripted laughter, the comfort of knowing we're on the same side of every storm.${interestLine} Thank you for loving me with such grace. If this is our story so far, I want every single page that follows.`,
      },
      funny: {
        headline: milestone
          ? `Survived ${milestone} Together!`
          : `Still My Favorite Roommate`,
        body: `Happy anniversary to the person who still steals my snacks, finishes my sentences, and somehow makes my weirdest days ten times better.${interestLine} No refunds, no exchanges—just a lifetime renewal of us.`,
      },
      poetic: {
        headline: milestone
          ? `${milestone}s of Quiet Wonder`
          : `Where Every Road Turns Home`,
        body: `Love rarely arrives in thunder; it arrives in the hush of two cups side by side, in hands that find each other without looking.${interestLine} Time only deepens the ink on what we are writing together. Happy anniversary, my heart.`,
      },
      short: {
        headline: `Always You, ${recipientName}`,
        body: `Another milestone down, forever left to savor. Thank you for turning simple days into my favorite memories.`,
      },
    },
    general: {
      heartfelt: {
        headline: `Just Because I Thought of You, ${recipientName}`,
        body: `No calendar required to tell someone they matter. I just wanted to send a small note across the noise to remind you how deeply appreciated you are.${interestLine} Thank you for being unmistakably, wonderfully yourself.`,
      },
      funny: {
        headline: `Unsolicited Appreciation Alert`,
        body: `Relax—nothing is wrong, I just remembered how great you are and figured I'd put it in writing before you forget.${interestLine} Carry on being awesome; consider this your official fan mail.`,
      },
      poetic: {
        headline: `An Unscheduled Keepsake`,
        body: `Some notes deserve no occasion at all—only a quiet pause and an open envelope.${interestLine} May this find you at the exact hour you needed a reminder that your presence leaves a trail of light.`,
      },
      short: {
        headline: `For You, ${recipientName}`,
        body: `Just a quick reminder today: you are deeply appreciated, wildly loved, and doing better than you think.`,
      },
    },
  };

  const chosen = templates[occasion][tone];

  return {
    occasion,
    tone,
    recipientName,
    senderName,
    headline: chosen.headline,
    body: chosen.body,
    suggestedReveal,
    particleEffect,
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
    suggestedReveal: VALID_REVEALS.includes(
      candidate.suggestedReveal as RevealMode
    )
      ? (candidate.suggestedReveal as RevealMode)
      : fallback.suggestedReveal,
    particleEffect: VALID_PARTICLES.includes(
      candidate.particleEffect as ParticleEffect
    )
      ? (candidate.particleEffect as ParticleEffect)
      : fallback.particleEffect,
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
    const systemInstruction = `You are Vellum, an editorial stationery writer and intent detector.
Parse the user's request and craft a refined, deeply human digital greeting card/letter.
Return ONLY valid JSON matching this exact schema:
{
  "occasion": "birthday" | "christmas" | "new_year" | "anniversary" | "general",
  "tone": "heartfelt" | "funny" | "poetic" | "short",
  "recipientName": "string",
  "senderName": "string",
  "headline": "string (poetic or witty 3-7 words)",
  "body": "string (35-85 words unless short tone, crisp editorial prose, no emojis, no markdown)",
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
            parts: [{ text: `${systemInstruction}\n\nUser prompt: "${prompt}"` }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.8,
        },
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      return { card: fallback, source: "local" };
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return { card: fallback, source: "local" };
    }

    const parsed = JSON.parse(rawText) as Partial<LetterCard>;
    return { card: sanitizeCard(parsed, fallback), source: "gemini" };
  } catch {
    return { card: fallback, source: "local" };
  }
}
