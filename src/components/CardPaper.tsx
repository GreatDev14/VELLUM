"use client";

import React from "react";
import {
  FontStyle,
  FrameStyle,
  LetterCard,
  OCCASION_META,
  PaperStock,
  TONE_LABELS,
} from "@/lib/types";
import OccasionScene from "./OccasionScene";

interface CardPaperProps {
  card: LetterCard;
  compact?: boolean;
  truncate?: boolean;
  className?: string;
  showFooterBadge?: boolean;
  showStackEdge?: boolean;
}

function CornerBracket({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={`h-5 w-5 ${className}`} fill="none" aria-hidden="true">
      <path d="M1 18V4C1 2.343 2.343 1 4 1H18" stroke="currentColor" strokeWidth="1" />
      <circle cx="7" cy="7" r="1.2" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

function FiligreeCorner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`h-10 w-10 ${className}`} fill="none" aria-hidden="true">
      <path d="M2 34 C2 16, 12 6, 34 2" stroke="currentColor" strokeWidth="1" />
      <path d="M8 38 C8 22, 18 12, 38 8" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.6" />
      <path d="M14 14 C18 10, 23 11, 22 15 C21 19, 14 21, 14 14 Z" stroke="currentColor" strokeWidth="0.85" />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" />
    </svg>
  );
}

/** 20 bespoke delicate SVG occasion motifs */
function MotifArtwork({
  motif,
  color,
  sizeClass = "h-10 w-10",
}: {
  motif: string;
  color: string;
  sizeClass?: string;
}) {
  const accent = "#C9A96E";
  switch (motif) {
    // CHRISTMAS
    case "pines":
      return (
        <svg viewBox="0 0 56 48" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M28 6 L38 22 H32 L41 35 H15 L24 22 H18 Z" stroke={color} strokeWidth="1.1" strokeLinejoin="round" />
          <line x1="28" y1="35" x2="28" y2="43" stroke={color} strokeWidth="1.2" />
          <circle cx="28" cy="4.5" r="2" fill={accent} />
          <path d="M11 21 L16 29 H13 L18 36 H4 L9 29 H6 Z" stroke={color} strokeWidth="0.8" strokeOpacity="0.55" strokeLinejoin="round" />
          <path d="M45 21 L50 29 H47 L52 36 H38 L43 29 H40 Z" stroke={color} strokeWidth="0.8" strokeOpacity="0.55" strokeLinejoin="round" />
        </svg>
      );
    case "wreath":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="15" stroke={color} strokeWidth="1.1" strokeDasharray="3 2" />
          <circle cx="24" cy="24" r="11" stroke={color} strokeWidth="0.7" strokeOpacity="0.6" />
          <path d="M20 38 L24 34 L28 38 L25 43 L24 39 L23 43 Z" fill={accent} />
          <circle cx="24" cy="9" r="1.8" fill={accent} />
          <circle cx="11" cy="20" r="1.3" fill={accent} />
          <circle cx="37" cy="20" r="1.3" fill={accent} />
          <circle cx="13" cy="31" r="1.3" fill={accent} />
          <circle cx="35" cy="31" r="1.3" fill={accent} />
        </svg>
      );
    case "baubles":
      return (
        <svg viewBox="0 0 52 48" className={sizeClass} fill="none" aria-hidden="true">
          <line x1="18" y1="2" x2="18" y2="17" stroke={color} strokeWidth="0.9" />
          <line x1="34" y1="2" x2="34" y2="11" stroke={color} strokeWidth="0.9" />
          <circle cx="18" cy="27" r="10" stroke={color} strokeWidth="1.1" />
          <circle cx="34" cy="21" r="8" stroke={color} strokeWidth="1.05" />
          <circle cx="18" cy="27" r="2.2" fill={accent} />
          <circle cx="34" cy="21" r="1.8" fill={accent} />
          <rect x="15.5" y="15" width="5" height="2.5" rx="1" fill={accent} />
          <rect x="31.8" y="11" width="4.4" height="2.2" rx="1" fill={accent} />
        </svg>
      );
    case "starflake":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <line x1="24" y1="4" x2="24" y2="44" stroke={color} strokeWidth="1.1" />
          <line x1="6" y1="14" x2="42" y2="34" stroke={color} strokeWidth="1.1" />
          <line x1="42" y1="14" x2="6" y2="34" stroke={color} strokeWidth="1.1" />
          <polygon points="24,13 33,24 24,35 15,24" stroke={color} strokeWidth="0.9" />
          <circle cx="24" cy="24" r="3" fill={accent} />
        </svg>
      );

    // BIRTHDAY
    case "candles":
      return (
        <svg viewBox="0 0 52 48" className={sizeClass} fill="none" aria-hidden="true">
          <line x1="10" y1="40" x2="42" y2="40" stroke={color} strokeWidth="1.2" />
          <rect x="15" y="22" width="5" height="18" stroke={color} strokeWidth="1" />
          <rect x="23.5" y="16" width="5" height="24" stroke={color} strokeWidth="1.1" />
          <rect x="32" y="22" width="5" height="18" stroke={color} strokeWidth="1" />
          <path d="M17.5 14 C19.5 17, 19.5 19.5, 17.5 20.5 C15.5 19.5, 15.5 17, 17.5 14 Z" fill={accent} />
          <path d="M26 7 C28.5 10.5, 28.5 13.5, 26 14.5 C23.5 13.5, 23.5 10.5, 26 7 Z" fill={accent} />
          <path d="M34.5 14 C36.5 17, 36.5 19.5, 34.5 20.5 C32.5 19.5, 32.5 17, 34.5 14 Z" fill={accent} />
        </svg>
      );
    case "ribbons":
      return (
        <svg viewBox="0 0 52 48" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M26 22 C16 8, 6 14, 12 24 C16 30, 22 26, 26 22 Z" stroke={color} strokeWidth="1.1" />
          <path d="M26 22 C36 8, 46 14, 40 24 C36 30, 30 26, 26 22 Z" stroke={color} strokeWidth="1.1" />
          <path d="M26 22 L18 42" stroke={color} strokeWidth="1" />
          <path d="M26 22 L34 42" stroke={color} strokeWidth="1" />
          <circle cx="26" cy="22" r="3" fill={accent} />
        </svg>
      );
    case "crest":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M24 5 L39 11 V24 C39 33, 32 39, 24 43 C16 39, 9 33, 9 24 V11 Z" stroke={color} strokeWidth="1.1" />
          <path d="M24 11 L33 15 V23 C33 29, 29 33, 24 36 C19 33, 15 29, 15 23 V15 Z" stroke={color} strokeWidth="0.7" strokeOpacity="0.6" />
          <circle cx="24" cy="22" r="3.2" fill={accent} />
        </svg>
      );
    case "starburst":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M24 4 L26.8 18 L40 15 L29 24 L40 33 L26.8 30 L24 44 L21.2 30 L8 33 L19 24 L8 15 L21.2 18 Z" stroke={color} strokeWidth="1.05" />
          <circle cx="24" cy="24" r="3.2" fill={accent} />
        </svg>
      );

    // NEW YEAR
    case "fireworks":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            const r1 = i % 2 === 0 ? 6 : 9;
            const r2 = i % 2 === 0 ? 20 : 15;
            return (
              <line
                key={i}
                x1={24 + Math.cos(ang) * r1}
                y1={24 + Math.sin(ang) * r1}
                x2={24 + Math.cos(ang) * r2}
                y2={24 + Math.sin(ang) * r2}
                stroke={i % 2 === 0 ? color : accent}
                strokeWidth={i % 2 === 0 ? "1.1" : "0.9"}
                strokeLinecap="round"
              />
            );
          })}
          <circle cx="24" cy="24" r="2.8" fill={accent} />
        </svg>
      );
    case "horizon":
      return (
        <svg viewBox="0 0 56 44" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M6 34 A22 22 0 0 1 50 34" stroke={color} strokeWidth="1.1" />
          <path d="M13 34 A15 15 0 0 1 43 34" stroke={accent} strokeWidth="0.9" strokeDasharray="2 3" />
          <line x1="4" y1="34" x2="52" y2="34" stroke={color} strokeWidth="1.1" />
          <circle cx="28" cy="12" r="2.6" fill={accent} />
        </svg>
      );
    case "champagne":
      return (
        <svg viewBox="0 0 52 48" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M14 10 L21 10 L19 25 C18 28, 15 28, 14 25 Z" stroke={color} strokeWidth="1.05" transform="rotate(-14 17 20)" />
          <line x1="18" y1="27" x2="21" y2="41" stroke={color} strokeWidth="1" />
          <line x1="16" y1="42" x2="25" y2="40" stroke={color} strokeWidth="1" />
          <path d="M31 10 L38 10 L38 25 C37 28, 34 28, 33 25 Z" stroke={color} strokeWidth="1.05" transform="rotate(14 35 20)" />
          <line x1="34" y1="27" x2="31" y2="41" stroke={color} strokeWidth="1" />
          <line x1="27" y1="40" x2="36" y2="42" stroke={color} strokeWidth="1" />
          <circle cx="26" cy="8" r="2" fill={accent} />
          <circle cx="21" cy="5" r="1.1" fill={accent} />
          <circle cx="31" cy="5" r="1.1" fill={accent} />
        </svg>
      );
    case "clock":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="17" stroke={color} strokeWidth="0.85" strokeDasharray="2 3" />
          <circle cx="24" cy="24" r="12.5" stroke={color} strokeWidth="1.1" />
          <line x1="24" y1="24" x2="24" y2="14" stroke={color} strokeWidth="1.2" />
          <line x1="24" y1="24" x2="31" y2="20" stroke={color} strokeWidth="1" />
          <circle cx="24" cy="24" r="2.6" fill={accent} />
        </svg>
      );

    // ANNIVERSARY
    case "olive":
      return (
        <svg viewBox="0 0 56 44" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M8 34 C18 22, 34 14, 48 12" stroke={color} strokeWidth="1.1" />
          <ellipse cx="19" cy="21" rx="5" ry="2.2" transform="rotate(-35 19 21)" stroke={color} strokeWidth="0.9" />
          <ellipse cx="29" cy="17" rx="5" ry="2.2" transform="rotate(-25 29 17)" stroke={color} strokeWidth="0.9" />
          <ellipse cx="25" cy="28" rx="5" ry="2.2" transform="rotate(15 25 28)" stroke={color} strokeWidth="0.9" />
          <ellipse cx="37" cy="22" rx="5" ry="2.2" transform="rotate(18 37 22)" stroke={color} strokeWidth="0.9" />
          <circle cx="48" cy="12" r="2.2" fill={accent} />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 48 44" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M24 38 C10 28, 6 20, 6 14 C6 8.5, 10.5 5, 15.5 5 C19.2 5, 22.3 7, 24 10 C25.7 7, 28.8 5, 32.5 5 C37.5 5, 42 8.5, 42 14 C42 20, 38 28, 24 38 Z" stroke={color} strokeWidth="1.15" />
          <circle cx="24" cy="20" r="2.6" fill={accent} />
        </svg>
      );
    case "constellation":
      return (
        <svg viewBox="0 0 56 44" className={sizeClass} fill="none" aria-hidden="true">
          <line x1="12" y1="28" x2="26" y2="14" stroke={color} strokeWidth="0.85" strokeDasharray="2 3" />
          <line x1="26" y1="14" x2="44" y2="24" stroke={color} strokeWidth="0.85" strokeDasharray="2 3" />
          <path d="M26 7 L27.6 12.4 L33 14 L27.6 15.6 L26 21 L24.4 15.6 L19 14 L24.4 12.4 Z" fill={accent} />
          <path d="M44 19 L45.1 22.9 L49 24 L45.1 25.1 L44 29 L42.9 25.1 L39 24 L42.9 22.9 Z" fill={color} />
          <circle cx="12" cy="28" r="2" fill={color} />
        </svg>
      );
    case "rings":
      return (
        <svg viewBox="0 0 48 44" className={sizeClass} fill="none" aria-hidden="true">
          <circle cx="19" cy="22" r="10.5" stroke={color} strokeWidth="1.15" />
          <circle cx="29" cy="22" r="10.5" stroke={color} strokeWidth="1.15" />
          <path d="M24 13 L25.8 16.2 L24 18.2 L22.2 16.2 Z" fill={accent} />
        </svg>
      );

    // JUST BECAUSE / GENERAL
    case "botanical":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M24 42 C24 30, 24 18, 24 8" stroke={color} strokeWidth="1.05" />
          <path d="M24 28 C16 26, 12 20, 14 14 C20 14, 24 20, 24 28 Z" stroke={color} strokeWidth="1" />
          <path d="M24 22 C32 20, 36 14, 34 8 C28 8, 24 14, 24 22 Z" stroke={color} strokeWidth="1" />
          <circle cx="24" cy="7" r="2.2" fill={accent} />
        </svg>
      );
    case "compass":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="16" stroke={color} strokeWidth="0.95" />
          <polygon points="24,10 27.5,24 24,38 20.5,24" stroke={color} strokeWidth="1" />
          <polygon points="10,24 24,21 38,24 24,27" stroke={color} strokeWidth="0.9" strokeOpacity="0.65" />
          <circle cx="24" cy="24" r="2.4" fill={accent} />
        </svg>
      );
    case "sun":
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="8" stroke={color} strokeWidth="1.15" />
          {Array.from({ length: 8 }).map((_, i) => {
            const ang = (i * 45 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={24 + Math.cos(ang) * 12}
                y1={24 + Math.sin(ang) * 12}
                x2={24 + Math.cos(ang) * 18}
                y2={24 + Math.sin(ang) * 18}
                stroke={i % 2 === 0 ? color : accent}
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      );
    default:
      // quill
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M10 38 C13 23, 24 13, 38 10 C35 24, 25 35, 10 38 Z" stroke={color} strokeWidth="1.1" />
          <line x1="12" y1="36" x2="32" y2="16" stroke={color} strokeWidth="0.9" />
          <circle cx="36" cy="12" r="2.4" fill={accent} />
        </svg>
      );
  }
}

const STOCK_STYLES: Record<
  PaperStock,
  {
    baseHex: string;
    bg: string;
    isDark: boolean;
    outerBorder: string;
    innerBorder: string;
    bracket: string;
    heading: string;
    meta: string;
    submeta: string;
    body: string;
    dropcap: string;
    rule: string;
    badge: string;
    footerRule: string;
    footerLabel: string;
    sealBg: string;
    sealText: string;
    stackShadow: string;
    motifColor: string;
  }
> = {
  ivory: {
    baseHex: "#FAF6F0",
    bg: "radial-gradient(ellipse 85% 65% at 15% 10%, #FFFDF9 0%, #FAF6F0 54%, #EFE7DA 100%)",
    isDark: false,
    outerBorder: "border-noir-soft/18",
    innerBorder: "border-gold/42",
    bracket: "text-noir-soft/38",
    heading: "text-noir",
    meta: "text-noir-soft/68",
    submeta: "text-noir-soft/52",
    body: "text-noir-soft/88",
    dropcap: "editorial-dropcap",
    rule: "bg-noir-soft/26",
    badge: "border-noir-soft/18 bg-noir-soft/5 text-noir-soft/76",
    footerRule: "border-noir-soft/14",
    footerLabel: "text-noir-soft/48",
    sealBg: "bg-noir text-ivory border-noir/20",
    sealText: "border-noir-soft/22 text-noir-soft/68",
    stackShadow: "bg-[#EFE7DA]/80 border-noir-soft/14",
    motifColor: "#1B1917",
  },
  parchment: {
    baseHex: "#EFE5D1",
    bg: "radial-gradient(ellipse 85% 65% at 18% 12%, #F8F2E4 0%, #EFE5D1 56%, #E4D6BB 100%)",
    isDark: false,
    outerBorder: "border-noir-soft/22",
    innerBorder: "border-gold/58",
    bracket: "text-noir-soft/42",
    heading: "text-noir",
    meta: "text-noir-soft/72",
    submeta: "text-noir-soft/56",
    body: "text-noir-soft/90",
    dropcap: "editorial-dropcap",
    rule: "bg-gold/68",
    badge: "border-noir-soft/22 bg-noir-soft/6 text-noir-soft/80",
    footerRule: "border-noir-soft/16",
    footerLabel: "text-noir-soft/52",
    sealBg: "bg-noir text-gold-soft border-gold/40",
    sealText: "border-gold/55 text-noir-soft/74",
    stackShadow: "bg-[#E4D6BB]/80 border-noir-soft/18",
    motifColor: "#1B1917",
  },
  obsidian: {
    baseHex: "#171513",
    bg: "radial-gradient(ellipse 85% 65% at 18% 12%, #24211E 0%, #171513 56%, #121110 100%)",
    isDark: true,
    outerBorder: "border-gold/38",
    innerBorder: "border-ivory/14",
    bracket: "text-gold/55",
    heading: "text-ivory",
    meta: "text-gold-soft/88",
    submeta: "text-ivory/52",
    body: "text-ivory/86",
    dropcap: "editorial-dropcap-light",
    rule: "bg-gold/45",
    badge: "border-gold/35 bg-gold/10 text-gold-soft",
    footerRule: "border-ivory/12",
    footerLabel: "text-ivory/48",
    sealBg: "bg-gold text-noir border-gold-soft/40",
    sealText: "border-gold/45 text-gold-soft",
    stackShadow: "bg-[#1B1917]/90 border-gold/22",
    motifColor: "#DFC48E",
  },
  pine: {
    baseHex: "#142620",
    bg: "radial-gradient(ellipse 85% 65% at 20% 10%, #1E382E 0%, #142620 55%, #0D1A16 100%)",
    isDark: true,
    outerBorder: "border-gold/42",
    innerBorder: "border-ivory/16",
    bracket: "text-gold/62",
    heading: "text-ivory",
    meta: "text-gold-soft/92",
    submeta: "text-ivory/58",
    body: "text-ivory/88",
    dropcap: "editorial-dropcap-light",
    rule: "bg-gold/55",
    badge: "border-gold/38 bg-gold/12 text-gold-soft",
    footerRule: "border-gold/22",
    footerLabel: "text-ivory/54",
    sealBg: "bg-gold text-noir border-gold-soft/45",
    sealText: "border-gold/50 text-gold-soft",
    stackShadow: "bg-[#0D1A16]/90 border-gold/22",
    motifColor: "#DFC48E",
  },
  midnight: {
    baseHex: "#121A28",
    bg: "radial-gradient(ellipse 85% 65% at 20% 12%, #1C2940 0%, #121A28 56%, #0B101A 100%)",
    isDark: true,
    outerBorder: "border-gold/38",
    innerBorder: "border-ivory/16",
    bracket: "text-gold/58",
    heading: "text-ivory",
    meta: "text-gold-soft/90",
    submeta: "text-ivory/56",
    body: "text-ivory/88",
    dropcap: "editorial-dropcap-light",
    rule: "bg-gold/50",
    badge: "border-gold/35 bg-gold/10 text-gold-soft",
    footerRule: "border-ivory/16",
    footerLabel: "text-ivory/52",
    sealBg: "bg-gold text-noir border-gold-soft/45",
    sealText: "border-gold/45 text-gold-soft",
    stackShadow: "bg-[#0B101A]/90 border-gold/20",
    motifColor: "#DFC48E",
  },
  wine: {
    baseHex: "#2B141A",
    bg: "radial-gradient(ellipse 85% 65% at 18% 12%, #3D1C25 0%, #2B141A 56%, #1C0D11 100%)",
    isDark: true,
    outerBorder: "border-gold/40",
    innerBorder: "border-ivory/16",
    bracket: "text-gold/60",
    heading: "text-ivory",
    meta: "text-gold-soft/92",
    submeta: "text-ivory/58",
    body: "text-ivory/88",
    dropcap: "editorial-dropcap-light",
    rule: "bg-gold/52",
    badge: "border-gold/36 bg-gold/12 text-gold-soft",
    footerRule: "border-gold/20",
    footerLabel: "text-ivory/54",
    sealBg: "bg-gold text-noir border-gold-soft/45",
    sealText: "border-gold/48 text-gold-soft",
    stackShadow: "bg-[#1C0D11]/90 border-gold/20",
    motifColor: "#DFC48E",
  },
};

function headlineClassFor(fontStyle: FontStyle, compact: boolean): string {
  switch (fontStyle) {
    case "script":
      return `font-calligraphy font-normal leading-[1.06] tracking-normal ${
        compact ? "text-[30px] sm:text-[38px]" : "text-[32px] sm:text-[58px]"
      }`;
    case "italic":
      return `font-editorial font-medium italic leading-[1.04] tracking-[-0.01em] ${
        compact ? "text-[23px] sm:text-[31px]" : "text-[24px] sm:text-[44px]"
      }`;
    case "minimal":
      return `font-sans font-semibold uppercase tracking-[0.06em] leading-[1.14] ${
        compact ? "text-[17px] sm:text-[22px]" : "text-[18px] sm:text-[32px]"
      }`;
    default:
      return `font-editorial font-semibold leading-[1.04] tracking-[-0.015em] ${
        compact ? "text-[22px] sm:text-[30px]" : "text-[24px] sm:text-[44px]"
      }`;
  }
}

export default function CardPaper({
  card,
  compact = false,
  truncate = false,
  className = "",
  showFooterBadge = false,
  showStackEdge = false,
}: CardPaperProps) {
  const meta = OCCASION_META[card.occasion];
  const stock: PaperStock = card.paperStock || meta.defaultStock;
  const st = STOCK_STYLES[stock] || STOCK_STYLES.ivory;
  const frame: FrameStyle = card.frameStyle || "hairline";
  const fontStyle: FontStyle = card.fontStyle || "serif";
  const isCentered = card.alignment === "center";
  const motif = card.motif || meta.defaultMotif;
  const monogram = (card.customMonogram || meta.monogram).trim().slice(0, 2).toUpperCase();
  const stamp = card.stampText || meta.stamp;
  const greeting = card.greetingLabel || `Dear ${card.recipientName || "Someone Special"},`;

  return (
    <div className="relative">
      {showStackEdge && (
        <>
          <div
            className={`pointer-events-none absolute -right-2 -bottom-2 left-2 top-2 rounded-2xl border opacity-65 ${st.stackShadow}`}
            aria-hidden="true"
          />
          <div
            className={`pointer-events-none absolute -right-1 -bottom-1 left-1 top-1 rounded-2xl border opacity-85 ${st.stackShadow}`}
            aria-hidden="true"
          />
        </>
      )}

      <article
        className={`relative flex flex-col justify-between overflow-hidden rounded-2xl ${
          compact
            ? "p-5 sm:p-7"
            : "min-h-[332px] p-5 sm:min-h-0 sm:aspect-auto sm:p-11"
        } ${className}`}
        style={{
          backgroundColor: st.baseHex,
          backgroundImage: st.bg,
          boxShadow: st.isDark
            ? "0 44px 96px -26px rgba(18, 17, 16, 0.98), 0 0 0 1px rgba(201, 169, 110, 0.24), inset 0 1px 0 rgba(250, 246, 240, 0.08)"
            : "0 40px 90px -26px rgba(18, 17, 16, 0.96), 0 12px 28px -10px rgba(18, 17, 16, 0.6), inset 0 1px 0 rgba(250, 246, 240, 0.95)",
        }}
      >
        {/* Full-Card Illustrated Occasion Artwork (cakes, balloons, pines, baby shower, wedding, graduation, etc.) */}
        <OccasionScene
          occasion={card.sceneTheme || card.occasion}
          intensity={card.decorIntensity || "festive"}
          isDark={st.isDark}
          showTopArt={card.showTopArt !== false}
          showCornerArt={card.showCornerArt !== false}
          showCenterArt={card.showCenterArt !== false}
          showScatter={card.showScatter !== false}
          compact={compact}
        />

        {/* Dynamic Frame Styles */}
        {frame !== "minimal" && (
          <div
            className={`pointer-events-none absolute border ${st.outerBorder} ${
              frame === "arch"
                ? `rounded-t-[999px] rounded-b-[14px] ${compact ? "inset-2" : "inset-3"}`
                : `rounded-[13px] ${compact ? "inset-2" : "inset-3"}`
            }`}
            aria-hidden="true"
          />
        )}

        {(frame === "hairline" || frame === "filigree" || frame === "arch") && (
          <div
            className={`pointer-events-none absolute border ${st.innerBorder} ${
              frame === "arch"
                ? `rounded-t-[999px] rounded-b-[10px] ${compact ? "inset-[13px]" : "inset-[18px]"}`
                : `rounded-[10px] ${compact ? "inset-[13px]" : "inset-[18px]"}`
            }`}
            aria-hidden="true"
          />
        )}

        {frame === "filigree" && (
          <>
            <FiligreeCorner className={`pointer-events-none absolute ${st.bracket} ${compact ? "top-3 left-3" : "top-4 left-4"}`} />
            <FiligreeCorner className={`pointer-events-none absolute rotate-90 ${st.bracket} ${compact ? "top-3 right-3" : "top-4 right-4"}`} />
            <FiligreeCorner className={`pointer-events-none absolute -rotate-90 ${st.bracket} ${compact ? "bottom-3 left-3" : "bottom-4 left-4"}`} />
            <FiligreeCorner className={`pointer-events-none absolute rotate-180 ${st.bracket} ${compact ? "bottom-3 right-3" : "bottom-4 right-4"}`} />
          </>
        )}

        {(frame === "hairline" || frame === "crest") && (
          <>
            <CornerBracket className={`pointer-events-none absolute ${st.bracket} ${compact ? "top-3 left-3" : "top-4 left-4"}`} />
            <CornerBracket className={`pointer-events-none absolute rotate-90 ${st.bracket} ${compact ? "top-3 right-3" : "top-4 right-4"}`} />
            <CornerBracket className={`pointer-events-none absolute -rotate-90 ${st.bracket} ${compact ? "bottom-3 left-3" : "bottom-4 left-4"}`} />
            <CornerBracket className={`pointer-events-none absolute rotate-180 ${st.bracket} ${compact ? "bottom-3 right-3" : "bottom-4 right-4"}`} />
          </>
        )}

        {/* Header Row */}
        <div
          className={`relative z-10 flex items-center gap-2 sm:gap-3 ${
            compact ? "pt-2 sm:pt-3" : "pt-3 sm:pt-6"
          } ${
            isCentered ? "flex-col text-center" : "justify-between"
          } ${st.heading}`}
        >
          {isCentered ? (
            <>
              <MotifArtwork
                motif={motif}
                color={st.motifColor}
                sizeClass={compact ? "h-8 w-8 sm:h-10 sm:w-10" : "h-8 w-8 sm:h-12 sm:w-12"}
              />
              <div>
                <span className={`block text-[8px] font-semibold tracking-[0.24em] uppercase whitespace-nowrap sm:text-[9px] sm:tracking-[0.28em] ${st.meta}`}>
                  {stamp}
                </span>
                {card.dateLine && (
                  <span className={`mt-0.5 block font-editorial text-[11px] italic sm:text-xs ${st.submeta}`}>
                    {card.dateLine}
                  </span>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                <MotifArtwork
                  motif={motif}
                  color={st.motifColor}
                  sizeClass={compact ? "h-8 w-8 shrink-0 sm:h-9 sm:w-9" : "h-8 w-8 shrink-0 sm:h-11 sm:w-11"}
                />
                <div className="min-w-0">
                  <span className={`block text-[8px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap sm:text-[9px] sm:tracking-[0.22em] ${st.meta}`}>
                    {stamp}
                  </span>
                  <span className={`block font-editorial text-[11px] italic truncate sm:text-xs ${st.submeta}`}>
                    {card.dateLine || `Vellum · ${meta.shortLabel}`}
                  </span>
                </div>
              </div>
              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[8px] font-semibold tracking-[0.14em] uppercase sm:px-2.5 sm:text-[9px] sm:tracking-[0.18em] ${st.badge}`}>
                {TONE_LABELS[card.tone]}
              </span>
            </>
          )}
        </div>

        {/* Main Letter */}
        <div
          className={`relative z-10 ${compact ? "my-3 sm:my-5" : "my-3 sm:my-7"} ${
            isCentered ? "text-center" : "text-left"
          }`}
        >
          <p className={`mb-1.5 text-[9px] font-semibold tracking-[0.22em] uppercase sm:mb-2 sm:text-[10px] sm:tracking-[0.24em] ${st.submeta}`}>
            {greeting}
          </p>

          <h3 className={`${st.heading} ${headlineClassFor(fontStyle, compact)}`}>
            {card.headline}
          </h3>

          <div
            className={`my-2.5 flex items-center gap-2.5 sm:my-4 sm:gap-3 ${isCentered ? "justify-center" : ""}`}
            aria-hidden="true"
          >
            <span className={`h-px w-8 sm:w-10 ${st.rule}`} />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold shadow-[0_0_8px_rgba(201,169,110,0.65)]" />
            <span className={`h-px ${isCentered ? "w-8 sm:w-10" : "flex-1 max-w-[120px] opacity-55"} ${st.rule}`} />
          </div>

          <p
            className={`font-sans leading-[1.56] sm:leading-[1.78] ${st.body} ${
              compact
                ? `text-[12px] sm:text-[13.5px] ${truncate ? "line-clamp-4" : ""}`
                : `${isCentered ? "" : st.isDark ? "sm:editorial-dropcap-light" : "sm:editorial-dropcap"} text-[12px] sm:text-[15.5px]`
            }`}
          >
            {card.body}
          </p>

          {card.postScript && !truncate && (
            <p className={`mt-2.5 font-editorial text-xs italic sm:mt-4 sm:text-sm ${st.submeta}`}>
              P.S. {card.postScript}
            </p>
          )}
        </div>

        {/* Signature Footer */}
        <div
          className={`relative z-10 flex items-end gap-3 border-t pt-2.5 sm:gap-4 sm:pt-4 ${
            compact ? "pb-1 sm:pb-2" : "pb-2 sm:pb-6"
          } ${
            isCentered ? "flex-col items-center text-center" : "justify-between"
          } ${st.footerRule}`}
        >
          <div>
            <span className={`block text-[8px] font-semibold tracking-[0.22em] uppercase sm:text-[9px] sm:tracking-[0.24em] ${st.footerLabel}`}>
              With warmth,
            </span>
            <p className={`font-editorial text-xl italic font-semibold sm:text-[28px] ${st.heading}`}>
              {card.senderName || "With Love"}
            </p>
          </div>

          {!isCentered &&
            (showFooterBadge ? (
              <div className={`flex items-center gap-2 rounded-full border px-3 py-1 ${st.sealBg}`}>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    st.isDark ? "bg-noir" : "bg-gold shadow-[0_0_8px_rgba(201,169,110,0.9)]"
                  }`}
                />
                <span className="text-[9.5px] font-semibold tracking-[0.22em] uppercase">
                  Vellum
                </span>
              </div>
            ) : (
              <span className={`flex h-7 w-7 items-center justify-center rounded-full border font-editorial text-xs font-semibold italic ${st.sealText}`}>
                {monogram}
              </span>
            ))}
        </div>
      </article>
    </div>
  );
}
