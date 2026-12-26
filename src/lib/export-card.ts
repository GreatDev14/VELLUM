import { LetterCard, OCCASION_META, PaperStock, TONE_LABELS } from "./types";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const EXPORT_PALETTES: Record<
  PaperStock,
  { stops: [string, string, string]; isDark: boolean }
> = {
  ivory: { stops: ["#FFFDF9", "#FAF6F0", "#EFE7DA"], isDark: false },
  parchment: { stops: ["#F8F2E4", "#EFE5D1", "#E4D6BB"], isDark: false },
  obsidian: { stops: ["#24211E", "#171513", "#121110"], isDark: true },
  pine: { stops: ["#1E382E", "#142620", "#0D1A16"], isDark: true },
  midnight: { stops: ["#1C2940", "#121A28", "#0B101A"], isDark: true },
  wine: { stops: ["#3D1C25", "#2B141A", "#1C0D11"], isDark: true },
};

export async function downloadCardAsPng(card: LetterCard): Promise<void> {
  if (typeof document === "undefined") return;
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const w = 1200;
  const h = 1500;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const meta = OCCASION_META[card.occasion];
  const stock: PaperStock = card.paperStock || meta.defaultStock;
  const pal = EXPORT_PALETTES[stock] || EXPORT_PALETTES.ivory;
  const isDark = pal.isDark;
  const isCentered = card.alignment === "center";

  const bgGrad = ctx.createRadialGradient(220, 180, 40, w / 2, h / 2, 1180);
  bgGrad.addColorStop(0, pal.stops[0]);
  bgGrad.addColorStop(0.55, pal.stops[1]);
  bgGrad.addColorStop(1, pal.stops[2]);

  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const ink = isDark ? "#FAF6F0" : "#121110";
  const inkMuted = isDark ? "rgba(250, 246, 240, 0.68)" : "rgba(27, 25, 23, 0.62)";
  const rule = isDark ? "rgba(201, 169, 110, 0.42)" : "rgba(27, 25, 23, 0.2)";
  const gold = isDark ? "#DFC48E" : "#C9A96E";

  // Festive occasion artwork accents on exported 4:5 PNG
  if (card.showTopArt !== false && card.occasion === "birthday") {
    ctx.save();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(74, 88);
    ctx.quadraticCurveTo(w * 0.28, 170, w * 0.5, 112);
    ctx.quadraticCurveTo(w * 0.72, 170, w - 74, 88);
    ctx.stroke();
    // Balloon accents top-right
    ctx.fillStyle = "rgba(201, 169, 110, 0.35)";
    ctx.beginPath();
    ctx.ellipse(w - 155, 225, 36, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w - 205, 260, 28, 35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (card.showTopArt !== false && card.occasion === "christmas") {
    ctx.save();
    ctx.strokeStyle = isDark ? "#4C7A64" : "#234235";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(56, 84);
    ctx.quadraticCurveTo(220, 146, 380, 76);
    ctx.moveTo(w - 56, 84);
    ctx.quadraticCurveTo(w - 220, 146, w - 380, 76);
    ctx.stroke();
    // Hanging baubles
    [160, 265, w - 265, w - 160].forEach((bx, idx) => {
      const by = idx % 2 === 0 ? 185 : 155;
      const br = idx % 2 === 0 ? 22 : 17;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx, 112);
      ctx.lineTo(bx, by - br);
      ctx.stroke();
      ctx.fillStyle = "rgba(201, 169, 110, 0.3)";
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  } else if (card.showTopArt !== false && card.occasion === "new_year") {
    ctx.save();
    [[185, 195, 72], [w - 185, 195, 72]].forEach(([cx, cy, rad]) => {
      for (let i = 0; i < 14; i++) {
        const a = (i * Math.PI * 2) / 14;
        ctx.strokeStyle = i % 2 === 0 ? gold : inkMuted;
        ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
        ctx.lineTo(cx + Math.cos(a) * (i % 2 === 0 ? rad : rad * 0.6), cy + Math.sin(a) * (i % 2 === 0 ? rad : rad * 0.6));
        ctx.stroke();
      }
    });
    if (card.showCenterArt !== false) {
      ctx.fillStyle = isDark ? "rgba(223, 196, 142, 0.1)" : "rgba(201, 169, 110, 0.14)";
      ctx.font = "600 220px 'Cormorant Garamond', Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("2027", w / 2, h - 295);
    }
    ctx.restore();
  }

  // Borders
  if (card.frameStyle !== "minimal") {
    ctx.strokeStyle = rule;
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, w - 112, h - 112);
    ctx.strokeStyle = isDark
      ? "rgba(201, 169, 110, 0.25)"
      : "rgba(201, 169, 110, 0.48)";
    ctx.lineWidth = 1;
    ctx.strokeRect(74, 74, w - 148, h - 148);
  }

  const stamp = (card.stampText || meta.stamp).toUpperCase();
  const dateStr = card.dateLine || meta.shortLabel;
  const greeting = (
    card.greetingLabel || `Dear ${card.recipientName || "Someone Special"},`
  ).toUpperCase();

  const xAnchor = isCentered ? w / 2 : 124;
  ctx.textAlign = isCentered ? "center" : "left";

  // Header metadata
  ctx.fillStyle = inkMuted;
  ctx.font = "600 19px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(`${stamp}  ·  ${dateStr}`, xAnchor, 165);

  if (!isCentered) {
    ctx.textAlign = "right";
    ctx.fillStyle = gold;
    ctx.fillText(TONE_LABELS[card.tone].toUpperCase(), w - 124, 165);
    ctx.textAlign = "left";
  }

  // Greeting
  ctx.fillStyle = inkMuted;
  ctx.font = "600 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(greeting, xAnchor, 345);

  // Headline respecting fontStyle
  ctx.fillStyle = ink;
  if (card.fontStyle === "script") {
    ctx.font = "400 112px 'Pinyon Script', Georgia, serif";
  } else if (card.fontStyle === "italic") {
    ctx.font = "italic 500 84px 'Cormorant Garamond', Georgia, serif";
  } else if (card.fontStyle === "minimal") {
    ctx.font = "600 54px 'Plus Jakarta Sans', system-ui, sans-serif";
  } else {
    ctx.font = "600 84px 'Cormorant Garamond', Georgia, serif";
  }

  const headlineText =
    card.fontStyle === "minimal" ? card.headline.toUpperCase() : card.headline;
  const headLines = wrapText(ctx, headlineText, w - 248);
  let y = 455;
  for (const hl of headLines.slice(0, 3)) {
    ctx.fillText(hl, xAnchor, y);
    y += card.fontStyle === "script" ? 112 : 90;
  }

  // Gold divider with diamond
  const divY = y + 18;
  ctx.strokeStyle = rule;
  ctx.lineWidth = 2;
  if (isCentered) {
    ctx.beginPath();
    ctx.moveTo(w / 2 - 150, divY);
    ctx.lineTo(w / 2 - 24, divY);
    ctx.moveTo(w / 2 + 24, divY);
    ctx.lineTo(w / 2 + 150, divY);
    ctx.stroke();
    ctx.save();
    ctx.translate(w / 2, divY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = gold;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.moveTo(124, divY);
    ctx.lineTo(250, divY);
    ctx.moveTo(298, divY);
    ctx.lineTo(440, divY);
    ctx.stroke();
    ctx.save();
    ctx.translate(274, divY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = gold;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }

  // Body
  ctx.fillStyle = isDark ? "rgba(250, 246, 240, 0.88)" : "rgba(27, 25, 23, 0.86)";
  ctx.font = "400 32px 'Plus Jakarta Sans', system-ui, sans-serif";
  const bodyLines = wrapText(ctx, card.body, w - 248);
  let bodyY = divY + 86;
  for (const bl of bodyLines.slice(0, 11)) {
    ctx.fillText(bl, xAnchor, bodyY);
    bodyY += 54;
  }

  if (card.postScript) {
    ctx.fillStyle = inkMuted;
    ctx.font = "italic 400 30px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(`P.S. ${card.postScript}`, xAnchor, bodyY + 26);
  }

  // Footer
  const footY = h - 240;
  ctx.strokeStyle = rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(124, footY);
  ctx.lineTo(w - 124, footY);
  ctx.stroke();

  ctx.fillStyle = inkMuted;
  ctx.font = "600 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("WITH WARMTH,", xAnchor, footY + 62);

  ctx.fillStyle = ink;
  ctx.font = "italic 600 64px 'Cormorant Garamond', Georgia, serif";
  ctx.fillText(card.senderName || "With Love", xAnchor, footY + 132);

  if (!isCentered) {
    ctx.textAlign = "right";
    ctx.fillStyle = gold;
    ctx.font = "600 22px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("V E L L U M", w - 124, footY + 122);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png", 1)
  );
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `vellum-${card.occasion}-${(card.recipientName || "card")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}.png`;
  a.click();
  URL.revokeObjectURL(url);
}
