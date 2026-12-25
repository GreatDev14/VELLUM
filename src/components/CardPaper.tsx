"use client";

import React from "react";
import { LetterCard, OCCASION_META, TONE_LABELS } from "@/lib/types";

interface CardPaperProps {
  card: LetterCard;
  compact?: boolean;
  className?: string;
  showFooterBadge?: boolean;
}

function CornerFlourish({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={`h-6 w-6 text-maroon/45 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 22V6C2 3.79086 3.79086 2 6 2H22"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M7 15V9C7 7.89543 7.89543 7 9 7H15"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      <circle cx="11" cy="11" r="1.4" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

export default function CardPaper({
  card,
  compact = false,
  className = "",
  showFooterBadge = false,
}: CardPaperProps) {
  const meta = OCCASION_META[card.occasion];

  return (
    <article
      className={`stationery-paper relative flex flex-col justify-between overflow-hidden rounded-2xl ${
        compact ? "p-6 sm:p-7" : "p-7 sm:p-10"
      } ${className}`}
    >
      {/* Subtle diagonal sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(246, 214, 218, 0.45) 0%, rgba(242, 198, 204, 0) 45%, rgba(74, 14, 23, 0.08) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Hairline inner editorial frame */}
      <div
        className={`pointer-events-none absolute rounded-xl border border-maroon/18 ${
          compact ? "inset-2.5" : "inset-3.5"
        }`}
        aria-hidden="true"
      />

      {/* Corner flourishes */}
      <CornerFlourish
        className={`pointer-events-none absolute ${compact ? "top-3 left-3" : "top-4 left-4"}`}
      />
      <CornerFlourish
        className={`pointer-events-none absolute rotate-90 ${compact ? "top-3 right-3" : "top-4 right-4"}`}
      />
      <CornerFlourish
        className={`pointer-events-none absolute -rotate-90 ${compact ? "bottom-3 left-3" : "bottom-4 left-4"}`}
      />
      <CornerFlourish
        className={`pointer-events-none absolute rotate-180 ${compact ? "bottom-3 right-3" : "bottom-4 right-4"}`}
      />

      {/* Top meta row */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.26em] uppercase text-maroon/70">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_8px_rgba(0,229,255,0.85)]" />
          {meta.stamp}
        </span>
        <span className="rounded-full border border-maroon/20 bg-maroon/6 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.16em] uppercase text-maroon/75">
          {TONE_LABELS[card.tone]}
        </span>
      </div>

      {/* Main letter content */}
      <div className={`relative z-10 ${compact ? "my-5" : "my-7"}`}>
        <p className="mb-2 text-[11px] font-medium tracking-[0.22em] uppercase text-maroon/60">
          For {card.recipientName || "Someone Dear"}
        </p>

        <h3
          className={`font-editorial font-semibold leading-[1.06] tracking-[-0.01em] text-maroon-deep ${
            compact ? "text-2xl sm:text-[28px]" : "text-3xl sm:text-[40px]"
          }`}
        >
          {card.headline}
        </h3>

        {/* Delicate decorative divider */}
        <div className="my-4 flex items-center gap-3" aria-hidden="true">
          <span className="h-px w-10 bg-maroon/30" />
          <svg
            viewBox="0 0 18 18"
            className="h-3.5 w-3.5 text-maroon/55"
            fill="currentColor"
          >
            <path d="M9 0L11.2 6.8L18 9L11.2 11.2L9 18L6.8 11.2L0 9L6.8 6.8L9 0Z" />
          </svg>
          <span className="h-px flex-1 max-w-[90px] bg-maroon/20" />
        </div>

        <p
          className={`font-sans leading-[1.72] text-maroon/86 ${
            compact
              ? "text-[13px] sm:text-[14px] line-clamp-5"
              : "text-[14px] sm:text-[15.5px]"
          }`}
        >
          {card.body}
        </p>
      </div>

      {/* Signature footer */}
      <div className="relative z-10 flex items-end justify-between gap-4 border-t border-maroon/14 pt-4">
        <div>
          <span className="block text-[9.5px] font-medium tracking-[0.22em] uppercase text-maroon/55">
            Signed
          </span>
          <p className="font-editorial text-xl italic font-medium text-maroon-deep sm:text-2xl">
            {card.senderName || "With Love"}
          </p>
        </div>

        {showFooterBadge ? (
          <span className="rounded-full border border-maroon/22 bg-maroon-deep px-3 py-1 text-[10px] font-medium tracking-[0.2em] uppercase text-blush">
            Vellum Edition
          </span>
        ) : (
          <span className="font-editorial text-sm italic text-maroon/50">
            {meta.shortLabel}
          </span>
        )}
      </div>
    </article>
  );
}
