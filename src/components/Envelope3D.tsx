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
  /** Optional class hooks for GSAP ScrollTrigger timelines */
  flapClassName?: string;
  sealClassName?: string;
  flashClassName?: string;
  innerLetterSlot?: React.ReactNode;
  showSealGlow?: boolean;
}

/**
 * Physically layered 3D ivory stationery envelope with:
 * - Inner diamond-filigree liner visible when flap opens
 * - True Z-stacking so an emerging letter slides FROM INSIDE the pocket
 * - Beveled paper folds, postage flourish, and antique gold wax seal
 */
export default function Envelope3D({
  monogram = "V",
  recipientLabel,
  stampLabel = "VELLUM POST · NO. 01",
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
      {/* Grounded contact shadow */}
      <div
        className="pointer-events-none absolute inset-x-[6%] -bottom-[9%] h-[22%] rounded-full blur-2xl"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(18, 17, 16, 0.95) 0%, rgba(201, 169, 110, 0.14) 55%, rgba(18, 17, 16, 0) 78%)",
        }}
        aria-hidden="true"
      />

      {/* LAYER 0: Back wall + inner liner pattern */}
      <div
        className="envelope-liner absolute inset-0 z-0 overflow-hidden rounded-2xl border border-ivory/22"
        style={{
          boxShadow:
            "0 36px 80px -24px rgba(18, 17, 16, 0.98), inset 0 0 0 1px rgba(250, 246, 240, 0.14)",
        }}
      />

      {/* LAYER 1: Inner letter sheet slot (slides UP out of the pocket in front of opened flap!) */}
      {innerLetterSlot && (
        <div className="pointer-events-none absolute inset-x-[5%] top-[8%] bottom-[8%] z-10 flex items-center justify-center">
          {innerLetterSlot}
        </div>
      )}

      {/* LAYER 2: Front envelope pocket flaps (sit in FRONT of the letter sheet) */}
      <svg
        viewBox="0 0 480 300"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="env-side-left" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EFE7DA" />
            <stop offset="100%" stopColor="#FAF6F0" />
          </linearGradient>
          <linearGradient id="env-side-right" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EFE7DA" />
            <stop offset="100%" stopColor="#FAF6F0" />
          </linearGradient>
          <linearGradient id="env-bottom" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FAF6F0" />
            <stop offset="100%" stopColor="#EFE7DA" />
          </linearGradient>
          <linearGradient id="env-crease" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1B1917" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#1B1917" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Left & Right gussets */}
        <polygon points="0,0 240,168 0,300" fill="url(#env-side-left)" />
        <polygon points="480,0 240,168 480,300" fill="url(#env-side-right)" />
        {/* Inner fold bevel shadow lines */}
        <line x1="0" y1="0" x2="240" y2="168" stroke="#1B1917" strokeOpacity="0.12" strokeWidth="1" />
        <line x1="480" y1="0" x2="240" y2="168" stroke="#1B1917" strokeOpacity="0.12" strokeWidth="1" />
        {/* Bottom pocket triangle */}
        <polygon points="0,300 240,148 480,300" fill="url(#env-bottom)" />
        {/* Subtle bottom pocket shadow along top lip */}
        <polygon points="0,300 240,148 480,300" fill="none" stroke="#1B1917" strokeOpacity="0.16" strokeWidth="1.2" />
        {/* Soft hairline outer ivory border */}
        <rect x="0.75" y="0.75" width="478.5" height="298.5" rx="16" fill="none" stroke="#1B1917" strokeOpacity="0.18" strokeWidth="1.2" />
      </svg>

      {/* Delicate embossed address plaque on front pocket */}
      {recipientLabel && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[13%] z-20 flex flex-col items-center">
          <span className="h-px w-8 bg-noir-soft/25 mb-1.5" />
          <p className="text-[9.5px] font-semibold tracking-[0.28em] uppercase text-noir-soft/62">
            For {recipientLabel}
          </p>
        </div>
      )}

      {/* LAYER 3: Hinged 3D Top Flap with Blush Exterior & Patterned Maroon Interior */}
      <div
        className={`absolute inset-x-0 top-0 z-30 h-[58%] origin-top preserve-3d ${flapClassName}`}
        style={{ zIndex: 30 }}
      >
        {/* Front exterior of top flap */}
        <div className="backface-hidden absolute inset-0">
          <svg
            viewBox="0 0 480 174"
            className="h-full w-full drop-shadow-[0_14px_22px_rgba(18,17,16,0.34)]"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="env-flap-outer" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#EFE7DA" />
                <stop offset="65%" stopColor="#FAF6F0" />
                <stop offset="100%" stopColor="#FAF6F0" />
              </linearGradient>
            </defs>
            <polygon points="0,0 480,0 240,172" fill="url(#env-flap-outer)" />
            <polyline
              points="1,1 240,170 479,1"
              fill="none"
              stroke="#1B1917"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
            {/* Delicate inner ornamental V-stitch */}
            <polyline
              points="34,10 240,152 446,10"
              fill="none"
              stroke="#1B1917"
              strokeOpacity="0.12"
              strokeWidth="0.9"
              strokeDasharray="3 4"
            />
          </svg>
          <span className="pointer-events-none absolute top-3.5 right-5 text-[8.5px] font-semibold tracking-[0.26em] uppercase text-noir-soft/45">
            {stampLabel}
          </span>
        </div>

        {/* Backside lining of top flap (seen when opened 180deg) */}
        <div
          className="backface-hidden absolute inset-0"
          style={{ transform: "rotateX(180deg)" }}
        >
          <svg
            viewBox="0 0 480 174"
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
                  strokeOpacity="0.18"
                  strokeWidth="0.7"
                />
                <circle cx="10" cy="10" r="1" fill="#C9A96E" fillOpacity="0.32" />
              </pattern>
            </defs>
            <polygon points="0,174 480,174 240,2" fill="#121110" />
            <polygon points="10,170 470,170 240,12" fill="url(#liner-diamond)" />
            <polyline
              points="10,170 240,12 470,170"
              fill="none"
              stroke="#FAF6F0"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
          </svg>
        </div>
      </div>

      {/* Optional radial gold burst behind wax seal on fracture */}
      <div
        className={`pointer-events-none absolute top-[55%] left-1/2 z-30 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 ${flashClassName}`}
        style={{
          background:
            "radial-gradient(circle, rgba(201, 169, 110, 0.92) 0%, rgba(223, 196, 142, 0.35) 45%, rgba(201, 169, 110, 0) 75%)",
        }}
        aria-hidden="true"
      />

      {/* LAYER 4: Glowing Cyan Wax Seal */}
      <div
        className={`absolute top-[55%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2 ${sealClassName}`}
      >
        <div className="relative">
          {showSealGlow && (
            <span
              className="animate-seal-glow pointer-events-none absolute -inset-3 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(201, 169, 110, 0.45) 0%, rgba(201, 169, 110, 0) 70%)",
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
