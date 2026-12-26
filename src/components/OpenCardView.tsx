"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import { decodeCardPayload, SHOWCASE_CARDS } from "@/lib/types";
import BrandMark from "./BrandMark";
import RevealStage from "./RevealStage";
import WelcomeCurtain from "./WelcomeCurtain";
import { trackEvent } from "@/lib/track-client";
import { useEffect } from "react";

export default function OpenCardView() {
  const searchParams = useSearchParams();
  const encoded = searchParams.get("c") || "";

  const card = useMemo(() => {
    if (!encoded) return SHOWCASE_CARDS[3];
    return decodeCardPayload(encoded) || SHOWCASE_CARDS[3];
  }, [encoded]);

  useEffect(() => {
    trackEvent({
      type: "page_view",
      path: "/open",
      sceneTheme: card.sceneTheme || card.occasion,
      paperStock: card.paperStock,
      revealMode: card.suggestedReveal,
    });
  }, [card.sceneTheme, card.occasion, card.paperStock, card.suggestedReveal]);

  return (
    <div className="atelier-grid relative flex min-h-screen w-full flex-col items-center justify-between overflow-x-hidden px-5 py-6 sm:px-10">
      <WelcomeCurtain
        variant="quick"
        subtitle={`Sealed for ${card.recipientName || "You"}`}
      />
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(201, 169, 110, 0.14) 0%, rgba(27, 25, 23, 0.58) 40%, rgba(18, 17, 16, 1) 82%)",
        }}
        aria-hidden="true"
      />

      <header className="flex w-full max-w-4xl items-center justify-between">
        <BrandMark />
        <Link
          href="/studio"
          className="inline-flex items-center gap-2 rounded-full border border-ivory/22 bg-noir-soft/55 px-4 py-2 text-[11px] font-medium tracking-[0.15em] uppercase text-ivory/85 transition hover:border-gold/60 hover:text-gold focus-gold"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold" />
          <span>Create Your Own</span>
        </Link>
      </header>

      <main className="my-10 flex w-full max-w-3xl flex-col items-center">
        <p className="mb-4 text-center text-[11px] font-semibold tracking-[0.26em] uppercase text-gold">
          A Letter Sealed For {card.recipientName || "You"}
        </p>
        <RevealStage card={card} showParticles />
      </main>

      <footer className="text-center text-xs text-ivory/55">
        Crafted with <span className="font-editorial text-sm italic text-ivory/80">Vellum</span> — Words worth unfolding.
      </footer>
    </div>
  );
}
