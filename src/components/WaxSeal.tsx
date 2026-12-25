"use client";

import React from "react";

interface WaxSealProps {
  monogram?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  glow?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

const SIZE_MAP = {
  sm: "h-12 w-12 text-lg",
  md: "h-20 w-20 text-2xl",
  lg: "h-24 w-24 text-3xl",
};

export default function WaxSeal({
  monogram = "V",
  size = "md",
  className = "",
  glow = true,
  onClick,
  ariaLabel = "Wax seal",
}: WaxSealProps) {
  const inner = (
    <span
      className={`relative inline-flex items-center justify-center rounded-full select-none ${SIZE_MAP[size]} ${className}`}
      style={{
        filter: glow
          ? "drop-shadow(0 0 18px rgba(0, 229, 255, 0.55)) drop-shadow(0 10px 18px rgba(56, 10, 17, 0.65))"
          : "drop-shadow(0 8px 14px rgba(56, 10, 17, 0.6))",
      }}
    >
      {/* Organic scalloped wax silhouette */}
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="vellum-wax-grad" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#2CE0E6" stopOpacity="1" />
            <stop offset="48%" stopColor="#00E5FF" stopOpacity="0.96" />
            <stop offset="86%" stopColor="#4A0E17" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#380A11" stopOpacity="0.98" />
          </radialGradient>
          <radialGradient id="vellum-wax-inner" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#F6D6DA" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#00E5FF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#380A11" stopOpacity="0.72" />
          </radialGradient>
        </defs>
        <path
          d="M60 6 C72 4, 83 11, 92 17 C103 24, 111 33, 113 46 C115 58, 115 71, 109 82 C104 93, 96 104, 84 109 C72 114, 59 116, 47 112 C34 109, 22 103, 15 92 C8 81, 5 67, 8 54 C10 41, 15 27, 25 19 C35 11, 47 8, 60 6 Z"
          fill="url(#vellum-wax-grad)"
        />
        <circle
          cx="60"
          cy="60"
          r="39"
          fill="url(#vellum-wax-inner)"
          stroke="#F6D6DA"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <circle
          cx="60"
          cy="60"
          r="33"
          fill="none"
          stroke="#380A11"
          strokeOpacity="0.55"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        {/* Crisp top highlight arc */}
        <path
          d="M35 37 C43 27, 56 23, 69 26"
          fill="none"
          stroke="#F6D6DA"
          strokeOpacity="0.65"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Embossed monogram */}
      <span
        className="relative z-10 font-editorial font-semibold tracking-tight text-maroon-deep"
        style={{ textShadow: "0 1px 0 rgba(246, 214, 218, 0.55)" }}
      >
        {monogram.slice(0, 1).toUpperCase()}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="group cursor-pointer rounded-full focus-cyan transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
