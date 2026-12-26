"use client";

import React from "react";
import { SceneTheme } from "@/lib/types";

export type DecorIntensity = "subtle" | "festive" | "grand";

export interface SceneDecorConfig {
  occasion: SceneTheme;
  intensity: DecorIntensity;
  isDark: boolean;
  showTopArt?: boolean;
  showCornerArt?: boolean;
  showCenterArt?: boolean;
  showScatter?: boolean;
  compact?: boolean;
}

const OPACITY_MAP: Record<DecorIntensity, { main: number; scatter: number; watermark: number }> = {
  subtle: { main: 0.42, scatter: 0.35, watermark: 0.08 },
  festive: { main: 0.78, scatter: 0.68, watermark: 0.14 },
  grand: { main: 0.96, scatter: 0.92, watermark: 0.2 },
};

/**
 * Full-card luxury editorial SVG illustrations unique to each occasion:
 * - Birthday: tiered birthday cake w/ glowing candles, floating balloons w/ ribbons, festive bunting & confetti
 * - Christmas: draped pine boughs, gilded baubles & ornaments, drifting snowflakes, holly berries & evergreen silhouette
 * - New Year: golden firework starbursts, rising champagne bubbles, celestial stars & subtle 2027 watermark
 * - Anniversary: botanical floral/olive corner garlands, soft heart outlines & stardust
 * - Just Because: pressed eucalyptus stems, wildflowers & floating sunbeams
 */
export default function OccasionScene({
  occasion,
  intensity = "festive",
  isDark,
  showTopArt = true,
  showCornerArt = true,
  showCenterArt = true,
  showScatter = true,
  compact = false,
}: SceneDecorConfig) {
  const op = OPACITY_MAP[intensity];
  const gold = isDark ? "#DFC48E" : "#C9A96E";
  const ink = isDark ? "#FAF6F0" : "#1B1917";
  const muted = isDark ? "#C9A96E" : "#8E6F3A";
  const deepAccent =
    occasion === "christmas"
      ? isDark
        ? "#4C7A64"
        : "#234235"
      : occasion === "anniversary"
        ? isDark
          ? "#C48A94"
          : "#7C3B47"
        : occasion === "new_year"
          ? isDark
            ? "#9BB1D4"
            : "#2E405C"
          : muted;

  const scaleClass = compact ? "scale-[0.82]" : "scale-100";

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      aria-hidden="true"
    >
      {/* ===================== BIRTHDAY ===================== */}
      {occasion === "birthday" && (
        <>
          {/* Draped festive bunting garland across top edge */}
          {showTopArt && (
            <svg
              viewBox="0 0 500 72"
              className="absolute inset-x-0 top-0 w-full"
              style={{ opacity: op.main * 0.92 }}
              fill="none"
            >
              <path
                d="M0 10 Q125 46 250 18 Q375 46 500 10"
                stroke={gold}
                strokeWidth="1.2"
                strokeOpacity="0.8"
              />
              {[
                { x: 36, y: 21, r: 8, f: gold },
                { x: 76, y: 29, r: 10, f: ink },
                { x: 118, y: 31, r: 8, f: gold },
                { x: 162, y: 28, r: 11, f: muted },
                { x: 204, y: 22, r: 8, f: gold },
                { x: 296, y: 22, r: 8, f: gold },
                { x: 338, y: 28, r: 11, f: muted },
                { x: 382, y: 31, r: 8, f: gold },
                { x: 424, y: 29, r: 10, f: ink },
                { x: 464, y: 21, r: 8, f: gold },
              ].map((p, idx) => (
                <polygon
                  key={idx}
                  points={`${p.x - p.r},${p.y - 2} ${p.x + p.r},${p.y - 2} ${p.x},${p.y + p.r * 1.9}`}
                  fill={p.f}
                  fillOpacity={idx % 2 === 0 ? 0.55 : 0.25}
                  stroke={gold}
                  strokeWidth="0.7"
                />
              ))}
            </svg>
          )}

          {/* Floating balloon bouquets flanking top/bottom corners */}
          {showCornerArt && (
            <>
              <svg
                viewBox="0 0 110 170"
                className={`absolute top-6 right-1 w-20 origin-top-right sm:w-24 ${scaleClass}`}
                style={{ opacity: op.main }}
                fill="none"
              >
                {/* Balloon strings */}
                <path d="M52 72 Q46 112 58 158" stroke={gold} strokeWidth="0.9" strokeOpacity="0.7" />
                <path d="M78 58 Q68 106 58 158" stroke={gold} strokeWidth="0.9" strokeOpacity="0.65" />
                <path d="M32 94 Q44 128 58 158" stroke={gold} strokeWidth="0.85" strokeOpacity="0.6" />
                {/* Back balloon */}
                <ellipse cx="78" cy="36" rx="18" ry="22" fill={muted} fillOpacity="0.32" stroke={gold} strokeWidth="1" />
                <path d="M70 22 Q73 16 79 18" stroke="#FAF6F0" strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" />
                {/* Center gold balloon */}
                <ellipse cx="52" cy="48" rx="20" ry="25" fill={gold} fillOpacity="0.48" stroke={gold} strokeWidth="1.2" />
                <path d="M43 32 Q46 25 53 27" stroke="#FAF6F0" strokeOpacity="0.75" strokeWidth="1.5" strokeLinecap="round" />
                <polygon points="49,73 55,73 52,78" fill={gold} />
                {/* Left accent balloon */}
                <ellipse cx="30" cy="76" rx="15" ry="19" fill={ink} fillOpacity="0.16" stroke={gold} strokeWidth="1" />
                <path d="M24 64 Q27 59 31 61" stroke="#FAF6F0" strokeOpacity="0.6" strokeWidth="1.1" strokeLinecap="round" />
              </svg>

              <svg
                viewBox="0 0 96 150"
                className={`absolute bottom-14 left-1 w-16 origin-bottom-left sm:w-20 ${scaleClass}`}
                style={{ opacity: op.main * 0.85 }}
                fill="none"
              >
                <path d="M36 62 Q40 100 28 140" stroke={gold} strokeWidth="0.9" strokeOpacity="0.65" />
                <path d="M62 78 Q46 112 28 140" stroke={gold} strokeWidth="0.85" strokeOpacity="0.55" />
                <ellipse cx="36" cy="40" rx="18" ry="22" fill={gold} fillOpacity="0.36" stroke={gold} strokeWidth="1.1" />
                <path d="M28 26 Q31 21 36 22" stroke="#FAF6F0" strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round" />
                <ellipse cx="62" cy="60" rx="14" ry="18" fill={muted} fillOpacity="0.28" stroke={gold} strokeWidth="0.95" />
              </svg>
            </>
          )}

          {/* Luxury Illustrated Tiered Birthday Cake with glowing candles */}
          {showCenterArt && (
            <svg
              viewBox="0 0 180 155"
              className={`absolute right-4 bottom-2 w-28 sm:right-6 sm:bottom-3 sm:w-36 ${scaleClass}`}
              style={{ opacity: op.watermark + 0.36 }}
              fill="none"
            >
              {/* Pedestal stand */}
              <ellipse cx="90" cy="138" rx="64" ry="7" fill={gold} fillOpacity="0.25" stroke={gold} strokeWidth="1.2" />
              <rect x="82" y="124" width="16" height="14" stroke={gold} strokeWidth="1" fill={gold} fillOpacity="0.18" />
              {/* Bottom tier */}
              <rect x="34" y="88" width="112" height="36" rx="5" fill={gold} fillOpacity="0.2" stroke={gold} strokeWidth="1.3" />
              {/* Scalloped frosting drip */}
              <path d="M34 94 Q48 106 62 94 Q76 106 90 94 Q104 106 118 94 Q132 106 146 94" stroke={ink} strokeOpacity="0.45" strokeWidth="1.2" />
              {/* Decorative dots */}
              {[52, 71, 90, 109, 128].map((x) => (
                <circle key={x} cx={x} cy="112" r="2.2" fill={gold} />
              ))}
              {/* Top tier */}
              <rect x="52" y="54" width="76" height="34" rx="5" fill={gold} fillOpacity="0.28" stroke={gold} strokeWidth="1.2" />
              <path d="M52 60 Q65 70 78 60 Q90 70 102 60 Q115 70 128 60" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" />
              {/* 3 Lit Candles */}
              {[72, 90, 108].map((x, idx) => (
                <g key={x}>
                  <rect x={x - 2.5} y={idx === 1 ? 26 : 32} width="5" height={idx === 1 ? 28 : 22} rx="1" fill={ink} fillOpacity="0.28" stroke={gold} strokeWidth="0.9" />
                  <circle cx={x} cy={idx === 1 ? 18 : 24} r="7" fill={gold} fillOpacity="0.32" />
                  <path
                    d={`M${x} ${idx === 1 ? 11 : 17} C${x + 4} ${idx === 1 ? 18 : 24}, ${x + 3} ${idx === 1 ? 22 : 28}, ${x} ${idx === 1 ? 23 : 29} C${x - 3} ${idx === 1 ? 22 : 28}, ${x - 4} ${idx === 1 ? 18 : 24}, ${x} ${idx === 1 ? 11 : 17} Z`}
                    fill={gold}
                  />
                </g>
              ))}
            </svg>
          )}

          {/* Scattered confetti ribbons & sparkles */}
          {showScatter && (
            <svg
              viewBox="0 0 500 560"
              className="absolute inset-0 h-full w-full"
              style={{ opacity: op.scatter }}
              fill="none"
            >
              {[
                { x: 42, y: 120, r: 24, w: 9 },
                { x: 140, y: 66, r: -35, w: 8 },
                { x: 356, y: 88, r: 42, w: 10 },
                { x: 452, y: 210, r: -18, w: 9 },
                { x: 34, y: 310, r: 60, w: 8 },
                { x: 466, y: 380, r: 30, w: 10 },
                { x: 110, y: 495, r: -48, w: 9 },
                { x: 260, y: 520, r: 15, w: 10 },
              ].map((c, idx) => (
                <rect
                  key={idx}
                  x={c.x}
                  y={c.y}
                  width={c.w}
                  height="3.2"
                  rx="1"
                  fill={idx % 2 === 0 ? gold : ink}
                  fillOpacity={idx % 2 === 0 ? 0.85 : 0.35}
                  transform={`rotate(${c.r} ${c.x} ${c.y})`}
                />
              ))}
              {[
                [72, 190],
                [410, 145],
                [440, 290],
                [64, 420],
                [210, 52],
                [315, 498],
              ].map(([x, y], i) => (
                <path
                  key={`sp-${i}`}
                  d={`M${x} ${y - 7} L${x + 1.8} ${y - 1.8} L${x + 7} ${y} L${x + 1.8} ${y + 1.8} L${x} ${y + 7} L${x - 1.8} ${y + 1.8} L${x - 7} ${y} L${x - 1.8} ${y - 1.8} Z`}
                  fill={gold}
                />
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== CHRISTMAS ===================== */}
      {occasion === "christmas" && (
        <>
          {/* Hanging gold baubles & delicate star threads across the top */}
          {showTopArt && (
            <svg
              viewBox="0 0 500 120"
              className="absolute inset-x-0 top-0 w-full"
              style={{ opacity: op.main }}
              fill="none"
            >
              {/* Pine evergreen garland sweeping across top corners */}
              <path
                d="M-8 14 Q90 36 188 10"
                stroke={deepAccent}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M508 14 Q410 36 312 10"
                stroke={deepAccent}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {/* Pine needles along garland */}
              {[18, 42, 66, 92, 118, 144, 168].map((x) => (
                <g key={`pl-${x}`} stroke={deepAccent} strokeWidth="1.2" strokeLinecap="round">
                  <line x1={x} y1="18" x2={x - 10} y2="6" />
                  <line x1={x} y1="20" x2={x + 9} y2="33" />
                  <line x1={x} y1="20" x2={x - 4} y2="35" />
                </g>
              ))}
              {[332, 356, 382, 408, 434, 458, 482].map((x) => (
                <g key={`pr-${x}`} stroke={deepAccent} strokeWidth="1.2" strokeLinecap="round">
                  <line x1={x} y1="18" x2={x + 10} y2="6" />
                  <line x1={x} y1="20" x2={x - 9} y2="33" />
                  <line x1={x} y1="20" x2={x + 4} y2="35" />
                </g>
              ))}
              {/* Hanging baubles */}
              {[
                { x: 56, len: 64, r: 12 },
                { x: 112, len: 48, r: 9 },
                { x: 388, len: 52, r: 10 },
                { x: 446, len: 74, r: 13 },
              ].map((b, idx) => (
                <g key={`b-${idx}`}>
                  <line x1={b.x} y1="18" x2={b.x} y2={b.len - b.r} stroke={gold} strokeWidth="0.9" />
                  <rect x={b.x - 3} y={b.len - b.r - 3} width="6" height="4" rx="1" fill={gold} />
                  <circle cx={b.x} cy={b.len} r={b.r} fill={gold} fillOpacity={idx % 2 === 0 ? 0.34 : 0.22} stroke={gold} strokeWidth="1.15" />
                  <path d={`M${b.x - b.r * 0.45} ${b.len - b.r * 0.35} Q${b.x - b.r * 0.15} ${b.len - b.r * 0.65} ${b.x + b.r * 0.2} ${b.len - b.r * 0.45}`} stroke="#FAF6F0" strokeOpacity="0.65" strokeWidth="1.1" strokeLinecap="round" />
                </g>
              ))}
              {/* Gilded holly berries */}
              {[[82, 24], [88, 28], [418, 24], [412, 29]].map(([x, y], i) => (
                <circle key={`hb-${i}`} cx={x} cy={y} r="3" fill={gold} />
              ))}
            </svg>
          )}

          {/* Winter Pines silhouette anchoring the bottom */}
          {showCenterArt && (
            <svg
              viewBox="0 0 500 130"
              className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
              style={{ opacity: op.watermark + 0.22 }}
              fill="none"
            >
              {[
                { x: 58, h: 86, w: 34 },
                { x: 102, h: 62, w: 26 },
                { x: 398, h: 66, w: 26 },
                { x: 444, h: 94, w: 36 },
              ].map((t, i) => (
                <g key={i} stroke={gold} strokeWidth="1" fill={deepAccent} fillOpacity="0.45">
                  <path
                    d={`M${t.x} ${124 - t.h} L${t.x + t.w * 0.62} ${124 - t.h * 0.56} H${t.x + t.w * 0.3} L${t.x + t.w * 0.85} ${124 - t.h * 0.24} H${t.x - t.w * 0.85} L${t.x - t.w * 0.3} ${124 - t.h * 0.56} H${t.x - t.w * 0.62} Z`}
                    strokeLinejoin="round"
                  />
                  <line x1={t.x} y1={124 - t.h * 0.24} x2={t.x} y2="124" />
                  <circle cx={t.x} cy={121 - t.h} r="2.2" fill={gold} />
                </g>
              ))}
            </svg>
          )}

          {/* Corner holly twigs */}
          {showCornerArt && (
            <>
              <svg viewBox="0 0 80 80" className="absolute bottom-2 left-2 w-14 opacity-55" fill="none">
                <path d="M10 70 Q30 42 58 28" stroke={deepAccent} strokeWidth="1.4" />
                <ellipse cx="28" cy="48" rx="10" ry="4" transform="rotate(-35 28 48)" stroke={deepAccent} fill={deepAccent} fillOpacity="0.28" />
                <ellipse cx="42" cy="40" rx="10" ry="4" transform="rotate(-15 42 40)" stroke={deepAccent} fill={deepAccent} fillOpacity="0.28" />
                <circle cx="28" cy="58" r="2.6" fill={gold} />
                <circle cx="34" cy="61" r="2.2" fill={gold} />
              </svg>
              <svg viewBox="0 0 80 80" className="absolute right-2 bottom-2 w-14 -scale-x-100 opacity-55" fill="none">
                <path d="M10 70 Q30 42 58 28" stroke={deepAccent} strokeWidth="1.4" />
                <ellipse cx="28" cy="48" rx="10" ry="4" transform="rotate(-35 28 48)" stroke={deepAccent} fill={deepAccent} fillOpacity="0.28" />
                <ellipse cx="42" cy="40" rx="10" ry="4" transform="rotate(-15 42 40)" stroke={deepAccent} fill={deepAccent} fillOpacity="0.28" />
                <circle cx="28" cy="58" r="2.6" fill={gold} />
                <circle cx="34" cy="61" r="2.2" fill={gold} />
              </svg>
            </>
          )}

          {/* Crisp falling snowflakes */}
          {showScatter && (
            <svg viewBox="0 0 500 560" className="absolute inset-0 h-full w-full" style={{ opacity: op.scatter }} fill="none">
              {[
                { x: 38, y: 150, s: 10 },
                { x: 462, y: 185, s: 11 },
                { x: 26, y: 310, s: 8 },
                { x: 472, y: 340, s: 9 },
                { x: 162, y: 490, s: 8 },
                { x: 344, y: 495, s: 9 },
                { x: 250, y: 36, s: 10 },
              ].map((sf, i) => (
                <g key={i} stroke={i % 2 === 0 ? ink : gold} strokeWidth="0.9" strokeOpacity={i % 2 === 0 ? 0.65 : 0.85}>
                  <line x1={sf.x} y1={sf.y - sf.s} x2={sf.x} y2={sf.y + sf.s} />
                  <line x1={sf.x - sf.s * 0.86} y1={sf.y - sf.s * 0.5} x2={sf.x + sf.s * 0.86} y2={sf.y + sf.s * 0.5} />
                  <line x1={sf.x + sf.s * 0.86} y1={sf.y - sf.s * 0.5} x2={sf.x - sf.s * 0.86} y2={sf.y + sf.s * 0.5} />
                  <circle cx={sf.x} cy={sf.y} r="1.4" fill={gold} />
                </g>
              ))}
              {[[88, 120], [412, 130], [74, 412], [430, 422], [188, 60], [312, 62]].map(([x, y], i) => (
                <circle key={`d-${i}`} cx={x} cy={y} r="2" fill={ink} fillOpacity="0.45" />
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== NEW YEAR ===================== */}
      {occasion === "new_year" && (
        <>
          {showTopArt && (
            <svg viewBox="0 0 500 120" className="absolute inset-x-0 top-0 w-full" style={{ opacity: op.main }} fill="none">
              {/* Radiant golden firework bursts in upper corners */}
              {[
                { cx: 68, cy: 52, r: 34 },
                { cx: 432, cy: 56, r: 38 },
                { cx: 146, cy: 28, r: 16 },
                { cx: 356, cy: 26, r: 16 },
              ].map((fw, fi) => (
                <g key={fi}>
                  {Array.from({ length: 14 }).map((_, i) => {
                    const ang = (i * (360 / 14) * Math.PI) / 180;
                    const len = i % 2 === 0 ? fw.r : fw.r * 0.62;
                    return (
                      <line
                        key={i}
                        x1={fw.cx + Math.cos(ang) * 5}
                        y1={fw.cy + Math.sin(ang) * 5}
                        x2={fw.cx + Math.cos(ang) * len}
                        y2={fw.cy + Math.sin(ang) * len}
                        stroke={i % 2 === 0 ? gold : ink}
                        strokeOpacity={i % 2 === 0 ? 0.8 : 0.45}
                        strokeWidth={i % 2 === 0 ? 1.1 : 0.75}
                        strokeLinecap="round"
                      />
                    );
                  })}
                  <circle cx={fw.cx} cy={fw.cy} r="2.2" fill={gold} />
                </g>
              ))}
            </svg>
          )}

          {/* Subtle oversized 2027 foil watermark */}
          {showCenterArt && (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-editorial text-[92px] font-semibold leading-none tracking-[0.14em] select-none sm:text-[118px]"
              style={{
                color: gold,
                opacity: op.watermark,
              }}
            >
              2027
            </div>
          )}

          {/* Champagne rising effervescent bubbles */}
          {showScatter && (
            <svg viewBox="0 0 500 560" className="absolute inset-0 h-full w-full" style={{ opacity: op.scatter }} fill="none">
              {[
                [38, 490, 4], [48, 420, 2.5], [32, 340, 3.5], [52, 260, 2],
                [462, 480, 4.5], [450, 395, 2.8], [468, 305, 3.5], [446, 220, 2],
              ].map(([x, y, r], i) => (
                <circle key={i} cx={x} cy={y} r={r} stroke={gold} strokeWidth="0.9" fill={gold} fillOpacity="0.18" />
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== ANNIVERSARY ===================== */}
      {occasion === "anniversary" && (
        <>
          {showCornerArt && (
            <>
              <svg viewBox="0 0 120 120" className="absolute top-1 left-1 w-24 opacity-65" fill="none">
                <path d="M8 96 Q24 44 92 16" stroke={gold} strokeWidth="1.2" />
                {[
                  { x: 28, y: 58, rot: -45 },
                  { x: 46, y: 38, rot: -32 },
                  { x: 68, y: 24, rot: -20 },
                ].map((l, i) => (
                  <g key={i}>
                    <ellipse cx={l.x} cy={l.y} rx="12" ry="4.5" transform={`rotate(${l.rot} ${l.x} ${l.y})`} fill={deepAccent} fillOpacity="0.28" stroke={gold} strokeWidth="0.8" />
                  </g>
                ))}
                <circle cx="92" cy="16" r="3" fill={gold} />
              </svg>
              <svg viewBox="0 0 120 120" className="absolute top-1 right-1 w-24 -scale-x-100 opacity-65" fill="none">
                <path d="M8 96 Q24 44 92 16" stroke={gold} strokeWidth="1.2" />
                {[
                  { x: 28, y: 58, rot: -45 },
                  { x: 46, y: 38, rot: -32 },
                  { x: 68, y: 24, rot: -20 },
                ].map((l, i) => (
                  <ellipse key={i} cx={l.x} cy={l.y} rx="12" ry="4.5" transform={`rotate(${l.rot} ${l.x} ${l.y})`} fill={deepAccent} fillOpacity="0.28" stroke={gold} strokeWidth="0.8" />
                ))}
                <circle cx="92" cy="16" r="3" fill={gold} />
              </svg>
            </>
          )}

          {showScatter && (
            <svg viewBox="0 0 500 560" className="absolute inset-0 h-full w-full" style={{ opacity: op.scatter }} fill="none">
              {[
                { x: 46, y: 230, s: 8 },
                { x: 454, y: 280, s: 9 },
                { x: 62, y: 440, s: 7 },
                { x: 438, y: 455, s: 8 },
              ].map((h, i) => (
                <path
                  key={i}
                  transform={`translate(${h.x} ${h.y}) scale(${h.s / 10})`}
                  d="M0 6 C-9 -1, -11 -7, -6 -10 C-2 -12, 0 -8, 0 -5 C0 -8, 2 -12, 6 -10 C11 -7, 9 -1, 0 6 Z"
                  fill={deepAccent}
                  fillOpacity="0.32"
                  stroke={gold}
                  strokeWidth="0.9"
                />
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== BABY SHOWER ===================== */}
      {occasion === "baby_shower" && (
        <>
          {showTopArt && (
            <svg viewBox="0 0 500 95" className="absolute inset-x-0 top-0 w-full" style={{ opacity: op.main }} fill="none">
              <path d="M0 16 Q125 50 250 22 Q375 50 500 16" stroke={gold} strokeWidth="1" strokeDasharray="3 3" />
              {[48, 92, 136, 364, 408, 452].map((x, i) => (
                <polygon
                  key={x}
                  points={`${x - 9},26 ${x + 9},26 ${x},48`}
                  fill={i % 2 === 0 ? gold : ink}
                  fillOpacity={i % 2 === 0 ? 0.36 : 0.16}
                  stroke={gold}
                  strokeWidth="0.7"
                />
              ))}
              {/* Crescent moon cradling a star */}
              <path
                d="M250 18 A18 18 0 1 0 268 42 A14 14 0 1 1 250 18 Z"
                fill={gold}
                fillOpacity="0.45"
                stroke={gold}
                strokeWidth="1.1"
              />
              <circle cx="266" cy="24" r="2.2" fill={gold} />
            </svg>
          )}
          {showCornerArt && (
            <>
              <svg viewBox="0 0 120 68" className="absolute top-14 left-2 w-24" style={{ opacity: op.main * 0.7 }} fill="none">
                <path d="M22 50 H92 A14 14 0 0 0 88 22 A20 20 0 0 0 50 18 A15 15 0 0 0 22 50 Z" fill={ink} fillOpacity="0.1" stroke={gold} strokeWidth="0.95" />
              </svg>
              <svg viewBox="0 0 120 68" className="absolute top-16 right-2 w-24" style={{ opacity: op.main * 0.7 }} fill="none">
                <path d="M22 50 H92 A14 14 0 0 0 88 22 A20 20 0 0 0 50 18 A15 15 0 0 0 22 50 Z" fill={ink} fillOpacity="0.1" stroke={gold} strokeWidth="0.95" />
              </svg>
            </>
          )}
          {showCenterArt && (
            <svg viewBox="0 0 150 110" className={`absolute right-4 bottom-2 w-28 sm:w-32 ${scaleClass}`} style={{ opacity: op.watermark + 0.34 }} fill="none">
              {/* Classic vintage baby carriage */}
              <path d="M36 58 A30 30 0 0 1 96 58 Z" fill={gold} fillOpacity="0.22" stroke={gold} strokeWidth="1.2" />
              <path d="M36 58 H108 L100 80 H44 Z" fill={gold} fillOpacity="0.32" stroke={gold} strokeWidth="1.2" />
              <path d="M108 58 L124 38 H134" stroke={gold} strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="52" cy="88" r="10" stroke={gold} strokeWidth="1.2" fill={ink} fillOpacity="0.08" />
              <circle cx="94" cy="88" r="10" stroke={gold} strokeWidth="1.2" fill={ink} fillOpacity="0.08" />
              <circle cx="52" cy="88" r="2" fill={gold} />
              <circle cx="94" cy="88" r="2" fill={gold} />
            </svg>
          )}
          {showScatter && (
            <svg viewBox="0 0 500 560" className="absolute inset-0 h-full w-full" style={{ opacity: op.scatter }} fill="none">
              {[[42, 160], [456, 175], [34, 340], [462, 355], [110, 492], [290, 505], [190, 74], [320, 70]].map(([x, y], i) => (
                <path key={i} d={`M${x} ${y - 7} L${x + 1.8} ${y - 1.8} L${x + 7} ${y} L${x + 1.8} ${y + 1.8} L${x} ${y + 7} L${x - 1.8} ${y + 1.8} L${x - 7} ${y} L${x - 1.8} ${y - 1.8} Z`} fill={i % 2 === 0 ? gold : ink} fillOpacity={i % 2 === 0 ? 0.85 : 0.4} />
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== WEDDING ===================== */}
      {occasion === "wedding" && (
        <>
          {showTopArt && (
            <svg viewBox="0 0 500 100" className="absolute inset-x-0 top-0 w-full" style={{ opacity: op.main }} fill="none">
              <path d="M40 94 Q250 -10 460 94" stroke={gold} strokeWidth="1.1" strokeOpacity="0.55" />
              <path d="M72 88 Q250 12 428 88" stroke={gold} strokeWidth="0.7" strokeDasharray="3 4" />
              {[[212, 32], [250, 24], [288, 32]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={i === 1 ? 4 : 2.5} fill={gold} fillOpacity="0.75" />
              ))}
            </svg>
          )}
          {showCornerArt && (
            <>
              <svg viewBox="0 0 120 120" className="absolute bottom-2 left-2 w-24 opacity-65" fill="none">
                <path d="M12 108 Q36 52 98 28" stroke={gold} strokeWidth="1.1" />
                <ellipse cx="38" cy="64" rx="12" ry="4.5" transform="rotate(-40 38 64)" stroke={gold} fill={gold} fillOpacity="0.18" />
                <ellipse cx="62" cy="44" rx="12" ry="4.5" transform="rotate(-24 62 44)" stroke={gold} fill={gold} fillOpacity="0.18" />
              </svg>
              <svg viewBox="0 0 120 120" className="absolute right-2 bottom-2 w-24 -scale-x-100 opacity-65" fill="none">
                <path d="M12 108 Q36 52 98 28" stroke={gold} strokeWidth="1.1" />
                <ellipse cx="38" cy="64" rx="12" ry="4.5" transform="rotate(-40 38 64)" stroke={gold} fill={gold} fillOpacity="0.18" />
                <ellipse cx="62" cy="44" rx="12" ry="4.5" transform="rotate(-24 62 44)" stroke={gold} fill={gold} fillOpacity="0.18" />
              </svg>
            </>
          )}
          {showCenterArt && (
            <svg viewBox="0 0 120 70" className="pointer-events-none absolute right-6 bottom-5 w-20" style={{ opacity: op.watermark + 0.3 }} fill="none">
              <circle cx="46" cy="36" r="20" stroke={gold} strokeWidth="1.6" />
              <circle cx="74" cy="36" r="20" stroke={gold} strokeWidth="1.6" />
              <path d="M60 12 L63 18 L60 22 L57 18 Z" fill={gold} />
            </svg>
          )}
          {showScatter && (
            <svg viewBox="0 0 500 560" className="absolute inset-0 h-full w-full" style={{ opacity: op.scatter * 0.7 }} fill="none">
              {[[44, 180], [454, 195], [56, 360], [442, 370], [250, 512]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="2.2" fill={gold} />
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== GRADUATION ===================== */}
      {occasion === "graduation" && (
        <>
          {showCenterArt && (
            <svg viewBox="0 0 160 120" className="absolute right-4 bottom-3 w-32" style={{ opacity: op.watermark + 0.34 }} fill="none">
              {/* Mortarboard cap */}
              <polygon points="80,18 142,42 80,66 18,42" fill={gold} fillOpacity="0.28" stroke={gold} strokeWidth="1.3" />
              <path d="M44 52 V76 Q80 94 116 76 V52" fill={gold} fillOpacity="0.18" stroke={gold} strokeWidth="1.2" />
              <path d="M132 45 V78" stroke={gold} strokeWidth="1.3" />
              <circle cx="132" cy="82" r="4" fill={gold} />
              {/* Rolled diploma */}
              <rect x="28" y="92" width="84" height="14" rx="7" fill={ink} fillOpacity="0.16" stroke={gold} strokeWidth="1.1" />
              <rect x="64" y="90" width="12" height="18" fill={gold} />
            </svg>
          )}
          {showCornerArt && (
            <>
              <svg viewBox="0 0 100 120" className="absolute top-6 left-2 w-20 opacity-65" fill="none">
                <path d="M22 108 Q18 54 58 14" stroke={gold} strokeWidth="1.2" />
                {[28, 48, 68, 86].map((y, i) => (
                  <ellipse key={i} cx={38 - i * 4} cy={y} rx="11" ry="4" transform={`rotate(${-35 + i * 5} ${38 - i * 4} ${y})`} fill={gold} fillOpacity="0.28" stroke={gold} strokeWidth="0.7" />
                ))}
              </svg>
              <svg viewBox="0 0 100 120" className="absolute top-6 right-2 w-20 -scale-x-100 opacity-65" fill="none">
                <path d="M22 108 Q18 54 58 14" stroke={gold} strokeWidth="1.2" />
                {[28, 48, 68, 86].map((y, i) => (
                  <ellipse key={i} cx={38 - i * 4} cy={y} rx="11" ry="4" transform={`rotate(${-35 + i * 5} ${38 - i * 4} ${y})`} fill={gold} fillOpacity="0.28" stroke={gold} strokeWidth="0.7" />
                ))}
              </svg>
            </>
          )}
          {showScatter && (
            <svg viewBox="0 0 500 560" className="absolute inset-0 h-full w-full" style={{ opacity: op.scatter }} fill="none">
              {[[64, 150], [434, 160], [50, 390], [450, 370], [250, 42]].map(([x, y], i) => (
                <path key={i} d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z`} fill={gold} />
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== HOUSEWARMING ===================== */}
      {occasion === "housewarming" && (
        <>
          {showCenterArt && (
            <svg viewBox="0 0 140 120" className="absolute right-5 bottom-3 w-28" style={{ opacity: op.watermark + 0.34 }} fill="none">
              <path d="M18 58 L70 18 L122 58" stroke={gold} strokeWidth="1.8" strokeLinejoin="round" />
              <rect x="30" y="54" width="80" height="54" stroke={gold} strokeWidth="1.3" fill={gold} fillOpacity="0.14" />
              <path d="M58 108 V78 A12 12 0 0 1 82 78 V108" stroke={gold} strokeWidth="1.2" fill={gold} fillOpacity="0.28" />
              <circle cx="77" cy="92" r="2" fill={ink} />
              <rect x="94" y="28" width="12" height="20" stroke={gold} strokeWidth="1.1" />
            </svg>
          )}
          {showTopArt && (
            <svg viewBox="0 0 500 72" className="absolute inset-x-0 top-0 w-full" style={{ opacity: op.main * 0.85 }} fill="none">
              <path d="M0 16 Q250 42 500 16" stroke={gold} strokeWidth="1" />
              {[90, 250, 410].map((x) => (
                <g key={x}>
                  <line x1={x} y1="26" x2={x} y2="42" stroke={gold} strokeWidth="1" />
                  <rect x={x - 7} y="42" width="14" height="18" rx="3" fill={gold} fillOpacity="0.32" stroke={gold} strokeWidth="1" />
                </g>
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== GET WELL ===================== */}
      {occasion === "get_well" && (
        <>
          {showTopArt && (
            <svg viewBox="0 0 500 90" className="absolute inset-x-0 top-0 w-full" style={{ opacity: op.main * 0.78 }} fill="none">
              <circle cx="250" cy="52" r="22" fill={gold} fillOpacity="0.26" stroke={gold} strokeWidth="1.1" />
              {Array.from({ length: 10 }).map((_, i) => {
                const a = (i * 36 * Math.PI) / 180;
                return <line key={i} x1={250 + Math.cos(a) * 27} y1={52 + Math.sin(a) * 27} x2={250 + Math.cos(a) * 37} y2={52 + Math.sin(a) * 37} stroke={gold} strokeWidth="1" strokeLinecap="round" />;
              })}
            </svg>
          )}
          {showCenterArt && (
            <svg viewBox="0 0 130 100" className="absolute right-6 bottom-3 w-24" style={{ opacity: op.watermark + 0.34 }} fill="none">
              <path d="M30 48 H94 L86 84 H38 Z" fill={gold} fillOpacity="0.24" stroke={gold} strokeWidth="1.2" />
              <path d="M92 54 A12 12 0 0 1 92 74" stroke={gold} strokeWidth="1.2" />
              <line x1="22" y1="88" x2="104" y2="88" stroke={gold} strokeWidth="1.4" />
              <path d="M48 38 Q44 26 52 16" stroke={gold} strokeWidth="1" strokeLinecap="round" />
              <path d="M68 38 Q64 26 72 16" stroke={gold} strokeWidth="1" strokeLinecap="round" />
            </svg>
          )}
        </>
      )}

      {/* ===================== CELEBRATION / ACHIEVEMENT ===================== */}
      {occasion === "celebration" && (
        <>
          {showTopArt && (
            <svg viewBox="0 0 500 95" className="absolute inset-x-0 top-0 w-full" style={{ opacity: op.main }} fill="none">
              {[[76, 46, 30], [424, 46, 30]].map(([cx, cy, r], fi) => (
                <g key={fi}>
                  {Array.from({ length: 12 }).map((_, i) => {
                    const a = (i * 30 * Math.PI) / 180;
                    return <line key={i} x1={cx + Math.cos(a) * 6} y1={cy + Math.sin(a) * 6} x2={cx + Math.cos(a) * (i % 2 === 0 ? r : r * 0.6)} y2={cy + Math.sin(a) * (i % 2 === 0 ? r : r * 0.6)} stroke={gold} strokeWidth="1.1" strokeLinecap="round" />;
                  })}
                </g>
              ))}
            </svg>
          )}
          {showCenterArt && (
            <svg viewBox="0 0 120 120" className="absolute right-5 bottom-3 w-24" style={{ opacity: op.watermark + 0.34 }} fill="none">
              <path d="M32 24 H88 V52 A28 28 0 0 1 32 52 Z" fill={gold} fillOpacity="0.28" stroke={gold} strokeWidth="1.3" />
              <path d="M32 32 H18 A14 14 0 0 0 32 52" stroke={gold} strokeWidth="1.1" />
              <path d="M88 32 H102 A14 14 0 0 1 88 52" stroke={gold} strokeWidth="1.1" />
              <line x1="60" y1="80" x2="60" y2="100" stroke={gold} strokeWidth="2" />
              <rect x="38" y="98" width="44" height="10" rx="2" fill={gold} fillOpacity="0.32" stroke={gold} strokeWidth="1.1" />
            </svg>
          )}
          {showScatter && (
            <svg viewBox="0 0 500 560" className="absolute inset-0 h-full w-full" style={{ opacity: op.scatter }} fill="none">
              {[[44, 150], [456, 200], [34, 340], [462, 390], [160, 505], [340, 505]].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="9" height="3" rx="1" fill={gold} transform={`rotate(${i * 38} ${x} ${y})`} />
              ))}
            </svg>
          )}
        </>
      )}

      {/* ===================== THANK YOU ===================== */}
      {occasion === "thank_you" && (
        <>
          {showCornerArt && (
            <>
              <svg viewBox="0 0 120 150" className="absolute right-2 bottom-2 w-24 opacity-65" fill="none">
                <path d="M56 142 Q48 84 74 16" stroke={gold} strokeWidth="1.2" />
                <ellipse cx="44" cy="96" rx="14" ry="5" transform="rotate(-30 44 96)" fill={gold} fillOpacity="0.22" stroke={gold} strokeWidth="0.9" />
                <ellipse cx="74" cy="76" rx="14" ry="5" transform="rotate(24 74 76)" fill={gold} fillOpacity="0.22" stroke={gold} strokeWidth="0.9" />
                <ellipse cx="48" cy="54" rx="12" ry="4.5" transform="rotate(-24 48 54)" fill={gold} fillOpacity="0.22" stroke={gold} strokeWidth="0.9" />
                <circle cx="74" cy="14" r="3" fill={gold} />
              </svg>
              <svg viewBox="0 0 100 100" className="absolute top-2 left-2 w-20 opacity-50" fill="none">
                <path d="M10 88 Q28 38 82 14" stroke={gold} strokeWidth="1.1" />
                <circle cx="82" cy="14" r="2.8" fill={gold} />
              </svg>
            </>
          )}
        </>
      )}

      {/* ===================== JUST BECAUSE ===================== */}
      {occasion === "general" && (
        <>
          {showCornerArt && (
            <svg viewBox="0 0 110 150" className="absolute right-2 bottom-2 w-20 opacity-50" fill="none">
              <path d="M55 142 Q50 86 68 18" stroke={gold} strokeWidth="1.1" />
              <ellipse cx="44" cy="96" rx="14" ry="5" transform="rotate(-28 44 96)" fill={gold} fillOpacity="0.18" stroke={gold} strokeWidth="0.85" />
              <ellipse cx="72" cy="78" rx="14" ry="5" transform="rotate(24 72 78)" fill={gold} fillOpacity="0.18" stroke={gold} strokeWidth="0.85" />
              <ellipse cx="48" cy="56" rx="12" ry="4.5" transform="rotate(-24 48 56)" fill={gold} fillOpacity="0.18" stroke={gold} strokeWidth="0.85" />
              <circle cx="68" cy="16" r="3.5" fill={gold} fillOpacity="0.7" />
            </svg>
          )}
        </>
      )}
    </div>
  );
}
