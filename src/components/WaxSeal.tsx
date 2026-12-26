"use client";

import React from "react";
import { WaxFinish } from "@/lib/types";

interface WaxSealProps {
  monogram?: string;
  size?: "sm" | "md" | "lg";
  finish?: WaxFinish;
  className?: string;
  glow?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

const SIZE_MAP = {
  sm: "h-12 w-12 text-base",
  md: "h-20 w-20 text-2xl",
  lg: "h-24 w-24 text-3xl",
};

const FINISH_PALETTES: Record<
  WaxFinish,
  {
    stops: [string, string, string, string, string];
    inner: [string, string, string];
    ring: string;
    dash: string;
    text: string;
    textShadow: string;
    glow: string;
  }
> = {
  gold: {
    stops: ["#EFE0BE", "#DFC48E", "#C9A96E", "#8E6F3A", "#5C4520"],
    inner: ["#FAF6F0", "#C9A96E", "#5C4520"],
    ring: "#FAF6F0",
    dash: "#5C4520",
    text: "#121110",
    textShadow: "0 1px 0 rgba(250, 246, 240, 0.48)",
    glow: "rgba(201, 169, 110, 0.45)",
  },
  bronze: {
    stops: ["#D9B295", "#B88462", "#9A6B4C", "#6A432D", "#422719"],
    inner: ["#FAF6F0", "#9A6B4C", "#422719"],
    ring: "#FAF6F0",
    dash: "#422719",
    text: "#FAF6F0",
    textShadow: "0 1px 2px rgba(18, 17, 16, 0.55)",
    glow: "rgba(184, 132, 98, 0.42)",
  },
  obsidian: {
    stops: ["#4B4640", "#332F2B", "#22201D", "#171513", "#0E0D0C"],
    inner: ["#C9A96E", "#22201D", "#0E0D0C"],
    ring: "#C9A96E",
    dash: "#C9A96E",
    text: "#DFC48E",
    textShadow: "0 1px 2px rgba(18, 17, 16, 0.8)",
    glow: "rgba(201, 169, 110, 0.34)",
  },
  ivory: {
    stops: ["#FFFDF9", "#FAF6F0", "#EFE7DA", "#D4C6AF", "#9E8D74"],
    inner: ["#FFFFFF", "#EFE7DA", "#9E8D74"],
    ring: "#C9A96E",
    dash: "#9E8D74",
    text: "#1B1917",
    textShadow: "0 1px 0 rgba(255, 253, 249, 0.9)",
    glow: "rgba(250, 246, 240, 0.32)",
  },
};

export default function WaxSeal({
  monogram = "V",
  size = "md",
  finish = "gold",
  className = "",
  glow = true,
  onClick,
  ariaLabel = "Wax seal",
}: WaxSealProps) {
  const pal = FINISH_PALETTES[finish] || FINISH_PALETTES.gold;
  const gradId = `vellum-wax-${finish}`;
  const innerId = `vellum-wax-inner-${finish}`;
  const label = (monogram || "V").trim().slice(0, 2).toUpperCase();

  const inner = (
    <span
      className={`relative inline-flex items-center justify-center rounded-full select-none ${SIZE_MAP[size]} ${className}`}
      style={{
        filter: glow
          ? `drop-shadow(0 0 18px ${pal.glow}) drop-shadow(0 12px 22px rgba(18, 17, 16, 0.65))`
          : "drop-shadow(0 10px 18px rgba(18, 17, 16, 0.58))",
      }}
    >
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={gradId} cx="34%" cy="28%" r="74%">
            <stop offset="0%" stopColor={pal.stops[0]} />
            <stop offset="38%" stopColor={pal.stops[1]} />
            <stop offset="72%" stopColor={pal.stops[2]} />
            <stop offset="94%" stopColor={pal.stops[3]} />
            <stop offset="100%" stopColor={pal.stops[4]} />
          </radialGradient>
          <radialGradient id={innerId} cx="42%" cy="38%" r="62%">
            <stop offset="0%" stopColor={pal.inner[0]} stopOpacity="0.28" />
            <stop offset="55%" stopColor={pal.inner[1]} stopOpacity="0.26" />
            <stop offset="100%" stopColor={pal.inner[2]} stopOpacity="0.58" />
          </radialGradient>
        </defs>
        <path
          d="M60 6 C72 4, 83 11, 92 17 C103 24, 111 33, 113 46 C115 58, 115 71, 109 82 C104 93, 96 104, 84 109 C72 114, 59 116, 47 112 C34 109, 22 103, 15 92 C8 81, 5 67, 8 54 C10 41, 15 27, 25 19 C35 11, 47 8, 60 6 Z"
          fill={`url(#${gradId})`}
        />
        <circle
          cx="60"
          cy="60"
          r="39"
          fill={`url(#${innerId})`}
          stroke={pal.ring}
          strokeOpacity="0.48"
          strokeWidth="1.2"
        />
        <circle
          cx="60"
          cy="60"
          r="33"
          fill="none"
          stroke={pal.dash}
          strokeOpacity="0.52"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        <path
          d="M35 37 C43 27, 56 23, 69 26"
          fill="none"
          stroke="#FAF6F0"
          strokeOpacity="0.48"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      <span
        className={`relative z-10 font-editorial font-semibold tracking-tight ${
          label.length > 1 ? "text-[0.72em] tracking-wider" : ""
        }`}
        style={{ color: pal.text, textShadow: pal.textShadow }}
      >
        {label}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="group cursor-pointer rounded-full focus-gold transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
