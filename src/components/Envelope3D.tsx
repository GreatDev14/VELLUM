"use client";

import React from "react";
import WaxSeal from "./WaxSeal";
import { WaxFinish } from "@/lib/types";

interface Envelope3DProps {
  monogram?: string;
  recipientLabel?: string;
  stampLabel?: string;
  waxFinish?: WaxFinish;
  onSealClick?: () => void;
  className?: string;
  flapClassName?: string;
  sealClassName?: string;
  flashClassName?: string;
  innerLetterSlot?: React.ReactNode;
  showSealGlow?: boolean;
}

/**
 * Couture Euro-flap 3D stationery envelope:
 * - Zero protruding corners: rounded 20px outer geometry matched exactly across every fold
 * - Curved antique-gold piped Euro-flap with authentic directional shadow
 * - Delicate embossed monogram crest + balanced bottom inscription (zero edge collisions)
 * - True Z-stacking so an emerging letter glides cleanly out from inside the pocket
 */
export default function Envelope3D({
  monogram = "V",
  recipientLabel,
  stampLabel = "VELLUM · 2026",
  waxFinish = "gold",
  onSealClick,
  className = "",
  flapClassName = "",
  sealClassName = "",
  flashClassName = "",
  innerLetterSlot,
  showSealGlow = true,
}: Envelope3DProps) {
  return (
    <div
      className={`relative w-full aspect-[16/10] select-none ${className}`}
    >
      {/* Grounded warm studio contact shadow */}
      <div
        className="pointer-events-none absolute inset-x-[6%] -bottom-[9%] h-[24%] rounded-full blur-2xl"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(12, 11, 10, 0.96) 0%, rgba(201, 169, 110, 0.16) 52%, rgba(18, 17, 16, 0) 78%)",
        }}
        aria-hidden="true"
      />

      {/* LAYER 0: Back wall + patterned diamond-filigree interior liner */}
      <div
        className="envelope-liner absolute inset-0 z-0 overflow-hidden rounded-[20px] border border-gold/28"
        style={{
          boxShadow:
            "0 42px 92px -24px rgba(8, 7, 6, 0.98), 0 0 0 1px rgba(250, 246, 240, 0.08)",
        }}
      />

      {/* LAYER 1: Inner letter sheet slot (slides UP out from behind the front pocket!) */}
      {innerLetterSlot && (
        <div className="pointer-events-none absolute inset-x-[5%] top-[8%] bottom-[8%] z-10 flex items-center justify-center">
          {innerLetterSlot}
        </div>
      )}

      {/* LAYER 2: Front envelope pocket flaps (perfectly rounded to match 20px body) */}
      <svg
        viewBox="0 0 480 300"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-hidden rounded-[20px]"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="env-body-clip">
            <rect x="0" y="0" width="480" height="300" rx="20" ry="20" />
          </clipPath>
          <linearGradient id="env-left-lux" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#F5EFE4" />
            <stop offset="100%" stopColor="#FAF6F0" />
          </linearGradient>
          <linearGradient id="env-right-lux" x1="100%" y1="0%" x2="0%" y2="80%">
            <stop offset="0%" stopColor="#EFE7D8" />
            <stop offset="100%" stopColor="#F8F3EB" />
          </linearGradient>
          <linearGradient id="env-bottom-lux" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="42%" stopColor="#FAF6F0" />
            <stop offset="100%" stopColor="#EAE0CF" />
          </linearGradient>
          <linearGradient id="env-gold-foil" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#DFC48E" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="env-ribbon" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#DFC48E" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        <g clipPath="url(#env-body-clip)">
          {/* Side gusset panels */}
          <polygon points="0,0 240,162 0,300" fill="url(#env-left-lux)" />
          <polygon points="480,0 240,162 480,300" fill="url(#env-right-lux)" />

          {/* Subtle gusset crease shadows */}
          <line x1="0" y1="0" x2="240" y2="162" stroke="#1B1917" strokeOpacity="0.08" strokeWidth="1" />
          <line x1="480" y1="0" x2="240" y2="162" stroke="#1B1917" strokeOpacity="0.08" strokeWidth="1" />

          {/* Soft bottom pocket triangle with gently rounded apex */}
          <path
            d="M0 300 L216 158 Q240 142 264 158 L480 300 Z"
            fill="url(#env-bottom-lux)"
          />
          <path
            d="M0 300 L216 158 Q240 142 264 158 L480 300"
            fill="none"
            stroke="#1B1917"
            strokeOpacity="0.1"
            strokeWidth="1"
          />
          {/* Fine antique gold accent line paralleling pocket lip */}
          <path
            d="M16 300 L218 168 Q240 154 262 168 L464 300"
            fill="none"
            stroke="url(#env-gold-foil)"
            strokeWidth="1"
          />

          {/* Subtle vertical silk gold ribbon running beneath wax seal */}
          <rect x="233" y="0" width="14" height="300" fill="url(#env-ribbon)" opacity="0.4" />
        </g>

        {/* Crisp outer cotton bevel & hairline frame */}
        <rect
          x="1"
          y="1"
          width="478"
          height="298"
          rx="19.5"
          ry="19.5"
          fill="none"
          stroke="#1B1917"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />
        <rect
          x="9"
          y="9"
          width="462"
          height="282"
          rx="13"
          ry="13"
          fill="none"
          stroke="url(#env-gold-foil)"
          strokeWidth="0.9"
        />
      </svg>

      {/* Balanced bottom inscription on the front pocket */}
      {recipientLabel && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[11%] z-20 flex flex-col items-center gap-1.5 px-6">
          <div className="flex items-center gap-2.5" aria-hidden="true">
            <span className="h-px w-8 bg-gold/55" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold/80" />
            <span className="h-px w-8 bg-gold/55" />
          </div>
          <p className="text-center font-editorial text-[15px] italic tracking-[0.04em] text-noir-soft/78 sm:text-[17px]">
            For {recipientLabel}
          </p>
        </div>
      )}

      {/* LAYER 3: Hinged 3D Curved Euro-Flap (ZERO sharp corner overflow!) */}
      <div
        className={`absolute inset-x-0 top-0 z-30 h-[59%] origin-top preserve-3d ${flapClassName}`}
        style={{ zIndex: 30 }}
      >
        {/* Front exterior of curved Euro-flap */}
        <div className="backface-hidden absolute inset-0">
          <svg
            viewBox="0 0 480 177"
            className="h-full w-full"
            style={{
              filter: "drop-shadow(0 12px 18px rgba(18, 17, 16, 0.18))",
            }}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="env-euro-flap" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="58%" stopColor="#FAF6F0" />
                <stop offset="100%" stopColor="#EDE4D5" />
              </linearGradient>
              <linearGradient id="env-flap-gold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#DFC48E" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.3" />
              </linearGradient>
            </defs>

            {/* Rounded top corners matching the 20px body + sweeping curved Euro-flap tip */}
            <path
              d="M20 0 H460 A20 20 0 0 1 480 20 Q478 30 462 42 L268 158 Q240 175 212 158 L18 42 Q2 30 0 20 A20 20 0 0 1 20 0 Z"
              fill="url(#env-euro-flap)"
            />
            {/* Soft outer cotton contour line */}
            <path
              d="M20 0.75 H460 A19.25 19.25 0 0 1 479.25 20 Q477.25 30 461.25 42 L268 157.5 Q240 174 212 157.5 L18.75 42 Q2.75 30 0.75 20 A19.25 19.25 0 0 1 20 0.75 Z"
              fill="none"
              stroke="#1B1917"
              strokeOpacity="0.14"
              strokeWidth="1.1"
            />
            {/* Delicate antique-gold stitched V-inlay tucked safely inside the flap */}
            <path
              d="M36 10 H444 L264 139 Q240 155 216 139 Z"
              fill="none"
              stroke="url(#env-flap-gold)"
              strokeWidth="1"
              strokeDasharray="3 3.5"
            />
            {/* Top specular cotton sheen */}
            <line
              x1="28"
              y1="2.5"
              x2="452"
              y2="2.5"
              stroke="#FFFDF9"
              strokeOpacity="0.9"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Centered foil-stamped edition line well inside the upper flap (never touches edges!) */}
          <div className="pointer-events-none absolute inset-x-0 top-[15%] flex items-center justify-center gap-2">
            <span className="h-px w-5 bg-gold/55" />
            <span className="text-[8.5px] font-semibold tracking-[0.28em] uppercase text-noir-soft/58">
              {stampLabel}
            </span>
            <span className="h-px w-5 bg-gold/55" />
          </div>
        </div>

        {/* Backside diamond-filigree dark liner (seen when flap hinges open 180deg) */}
        <div
          className="backface-hidden absolute inset-0"
          style={{ transform: "rotateX(180deg)" }}
        >
          <svg
            viewBox="0 0 480 177"
            className="h-full w-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="liner-diamond"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M10 1 L19 10 L10 19 L1 10 Z"
                  fill="none"
                  stroke="#FAF6F0"
                  strokeOpacity="0.16"
                  strokeWidth="0.7"
                />
                <circle cx="10" cy="10" r="1" fill="#C9A96E" fillOpacity="0.35" />
              </pattern>
            </defs>
            <path
              d="M20 177 H460 A20 20 0 0 0 480 157 Q478 147 462 135 L268 19 Q240 2 212 19 L18 135 Q2 147 0 157 A20 20 0 0 0 20 177 Z"
              fill="#121110"
            />
            <path
              d="M24 170 H456 A16 16 0 0 0 472 154 L264 26 Q240 12 216 26 L8 154 A16 16 0 0 0 24 170 Z"
              fill="url(#liner-diamond)"
            />
            <path
              d="M24 170 H456 A16 16 0 0 0 472 154 L264 26 Q240 12 216 26 L8 154 A16 16 0 0 0 24 170 Z"
              fill="none"
              stroke="#C9A96E"
              strokeOpacity="0.32"
              strokeWidth="1"
            />
          </svg>
        </div>
      </div>

      {/* Radial antique-gold burst behind wax seal on fracture */}
      <div
        className={`pointer-events-none absolute top-[54%] left-1/2 z-30 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 ${flashClassName}`}
        style={{
          background:
            "radial-gradient(circle, rgba(201, 169, 110, 0.92) 0%, rgba(223, 196, 142, 0.35) 45%, rgba(201, 169, 110, 0) 75%)",
        }}
        aria-hidden="true"
      />

      {/* LAYER 4: Poured Metallic Gold Wax Seal seated right on the curved flap tip */}
      <div
        className={`absolute top-[54%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2 ${sealClassName}`}
      >
        <div className="relative">
          {showSealGlow && (
            <span
              className="animate-seal-glow pointer-events-none absolute -inset-3 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(201, 169, 110, 0.42) 0%, rgba(201, 169, 110, 0) 70%)",
              }}
              aria-hidden="true"
            />
          )}
          <WaxSeal
            monogram={monogram}
            size="lg"
            finish={waxFinish}
            glow={showSealGlow}
            onClick={onSealClick}
            ariaLabel="Break the antique gold seal to unfold your letter"
          />
        </div>
      </div>
    </div>
  );
}
