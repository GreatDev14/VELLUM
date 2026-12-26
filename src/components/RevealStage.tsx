"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { RotateCcw, Sparkles, Hand } from "lucide-react";
import { LetterCard, OCCASION_META } from "@/lib/types";
import CardPaper from "./CardPaper";
import Envelope3D from "./Envelope3D";
import ParticleCanvas from "./ParticleCanvas";
import WaxSeal from "./WaxSeal";
import { trackEvent } from "@/lib/track-client";

interface RevealStageProps {
  card: LetterCard;
  showParticles?: boolean;
  compact?: boolean;
}

export default function RevealStage(props: RevealStageProps) {
  return <RevealStageInner key={props.card.suggestedReveal} {...props} />;
}

function RevealStageInner({
  card,
  showParticles = true,
  compact = false,
}: RevealStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const [revealed, setRevealed] = useState(false);
  const [isFoldOpen, setIsFoldOpen] = useState(false);
  const [scratchPct, setScratchPct] = useState(0);
  const [scratchDone, setScratchDone] = useState(false);

  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const moveCounterRef = useRef(0);

  const meta = OCCASION_META[card.occasion];
  const sealMonogram = card.customMonogram || meta.monogram;
  const sealFinish = card.waxFinish || "gold";
  const stamp = card.stampText || meta.stamp;

  // Clean up GSAP timeline on unmount
  useEffect(() => {
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  // Paint deep noir-soft velvet metallic scratch foil with high-contrast plaque
  useEffect(() => {
    if (card.suggestedReveal !== "scratch_reveal" || scratchDone) return;
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 540;
    const h = 440;
    canvas.width = w;
    canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#121110");
    grad.addColorStop(0.32, "#1B1917");
    grad.addColorStop(0.54, "#121110");
    grad.addColorStop(0.76, "#1B1917");
    grad.addColorStop(1, "#121110");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.16, h * 0.16, 8, w * 0.16, h * 0.16, 220);
    g1.addColorStop(0, "rgba(201, 169, 110, 0.25)");
    g1.addColorStop(1, "rgba(201, 169, 110, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.84, h * 0.84, 8, w * 0.84, h * 0.84, 220);
    g2.addColorStop(0, "rgba(223, 196, 142, 0.22)");
    g2.addColorStop(1, "rgba(223, 196, 142, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(250, 246, 240, 0.11)";
    ctx.lineWidth = 1.4;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.65, h);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(201, 169, 110, 0.34)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    const pw = 320;
    const ph = 114;
    const px = (w - pw) / 2;
    const py = (h - ph) / 2;
    ctx.fillStyle = "rgba(18, 17, 16, 0.9)";
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(201, 169, 110, 0.52)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = "#FAF6F0";
    ctx.font = "600 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SCRATCH TO REVEAL", w / 2, h / 2 - 14);

    ctx.fillStyle = "#C9A96E";
    ctx.font = "italic 31px Georgia, serif";
    ctx.fillText(`For ${card.recipientName || "You"}`, w / 2, h / 2 + 24);
  }, [card.suggestedReveal, card.recipientName, scratchDone]);

  const computeScratchProgress = () => {
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 32) {
      total++;
      if (data[i] < 120) cleared++;
    }
    const pct = Math.round((cleared / Math.max(1, total)) * 100);
    setScratchPct(pct);
    if (pct >= 46) {
      setScratchDone(true);
      setRevealed(true);
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = scratchCanvasRef.current;
    if (!canvas || scratchDone) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 42, 0, Math.PI * 2);
    ctx.fill();
    moveCounterRef.current += 1;
    if (moveCounterRef.current % 6 === 0) computeScratchProgress();
  };

  // True physically layered GSAP Wax-Seal Unfold sequence
  const triggerWaxOpen = () => {
    const stage = stageRef.current;
    if (!stage || revealed) return;

    tlRef.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        setRevealed(true);
        trackEvent({
          type: "reveal_opened",
          sceneTheme: card.sceneTheme || card.occasion,
          paperStock: card.paperStock,
          revealMode: "wax_seal",
          particleEffect: card.particleEffect,
        });
      },
    });

    tlRef.current = tl;

    tl.to(stage.querySelector(".rv-seal"), {
      scale: 0.88,
      duration: 0.14,
      ease: "power2.in",
    })
      .to(
        stage.querySelector(".rv-seal"),
        {
          scale: 1.55,
          opacity: 0,
          filter: "blur(10px)",
          duration: 0.42,
          ease: "power3.out",
        },
        0.14
      )
      .fromTo(
        stage.querySelector(".rv-flash"),
        { opacity: 0, scale: 0.35 },
        { opacity: 0.9, scale: 2.3, duration: 0.36, ease: "power2.out" },
        0.14
      )
      .to(
        stage.querySelector(".rv-flash"),
        { opacity: 0, scale: 3.1, duration: 0.42, ease: "power2.out" },
        0.48
      )
      .to(
        stage.querySelector(".rv-flap"),
        {
          rotateX: 180,
          duration: 0.68,
          ease: "power3.inOut",
          onUpdate: function () {
            const flap = stage.querySelector<HTMLElement>(".rv-flap");
            if (flap) flap.style.zIndex = this.progress() > 0.45 ? "1" : "30";
          },
        },
        0.34
      )
      // Pull letter cleanly UP out of the pocket behind the front flaps
      .to(
        stage.querySelector(".rv-pocket-letter"),
        {
          yPercent: -68,
          duration: 0.62,
          ease: "power3.out",
        },
        0.72
      )
      // Envelope settles down & recedes as full letter elevates to center
      .to(
        stage.querySelector(".rv-envelope"),
        {
          y: 44,
          scale: 0.88,
          opacity: 0,
          duration: 0.55,
          ease: "power2.inOut",
        },
        1.18
      )
      .fromTo(
        stage.querySelector(".rv-full-letter"),
        { y: 28, scale: 0.9, opacity: 0, pointerEvents: "none" },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          pointerEvents: "auto",
          duration: 0.68,
          ease: "power4.out",
        },
        1.22
      );
  };

  const resetWax = () => {
    const stage = stageRef.current;
    tlRef.current?.kill();
    setRevealed(false);
    if (!stage) return;

    const flap = stage.querySelector<HTMLElement>(".rv-flap");
    if (flap) flap.style.zIndex = "30";

    gsap.set(stage.querySelector(".rv-seal"), {
      scale: 1,
      opacity: 1,
      filter: "blur(0px)",
    });
    gsap.set(stage.querySelector(".rv-flash"), { opacity: 0, scale: 0.35 });
    gsap.set(stage.querySelector(".rv-flap"), { rotateX: 0 });
    gsap.set(stage.querySelector(".rv-pocket-letter"), { yPercent: 0 });
    gsap.set(stage.querySelector(".rv-envelope"), {
      y: 0,
      scale: 1,
      opacity: 1,
    });
    gsap.set(stage.querySelector(".rv-full-letter"), {
      opacity: 0,
      y: 28,
      scale: 0.9,
      pointerEvents: "none",
    });
  };

  const handleReset = () => {
    if (card.suggestedReveal === "wax_seal") {
      resetWax();
    } else if (card.suggestedReveal === "fold_open") {
      setIsFoldOpen(false);
      setRevealed(false);
    } else {
      setScratchPct(0);
      setScratchDone(false);
      setRevealed(false);
    }
  };

  const isOpen =
    revealed ||
    (card.suggestedReveal === "fold_open" && isFoldOpen) ||
    (card.suggestedReveal === "scratch_reveal" && scratchDone);

  return (
    <div
      ref={stageRef}
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-ivory/14 bg-noir/75 ${
        compact ? "min-h-[380px] p-3.5 sm:min-h-[460px] sm:p-7" : "min-h-[400px] p-3.5 sm:min-h-[560px] sm:p-10"
      }`}
    >
      {/* Radial velvet spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isOpen
            ? "radial-gradient(circle at 50% 45%, rgba(201, 169, 110, 0.14) 0%, rgba(27, 25, 23, 0.56) 44%, rgba(18, 17, 16, 0.96) 100%)"
            : "radial-gradient(circle at 50% 50%, rgba(201, 169, 110, 0.09) 0%, rgba(27, 25, 23, 0.48) 48%, rgba(18, 17, 16, 0.98) 100%)",
        }}
        aria-hidden="true"
      />

      {showParticles && (
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            isOpen ? "opacity-90" : "opacity-25"
          }`}
        >
          <ParticleCanvas mode={card.particleEffect} density={isOpen ? 40 : 14} />
        </div>
      )}

      {/* MODE 1: WAX SEAL ENVELOPE (TRUE Z-LAYERED GSAP SEQUENCE) */}
      {card.suggestedReveal === "wax_seal" && (
        <div className="relative z-10 flex w-full max-w-[520px] flex-col items-center">
          <div
            className="relative grid w-full place-items-center"
            style={{ perspective: "1300px" }}
          >
            {/* Interactive envelope */}
            <div className="rv-envelope col-start-1 row-start-1 w-full max-w-[440px]">
              <Envelope3D
                monogram={sealMonogram}
                recipientLabel={card.recipientName || "Someone Dear"}
                stampLabel={stamp}
                waxFinish={sealFinish}
                flapClassName="rv-flap"
                sealClassName="rv-seal"
                flashClassName="rv-flash"
                onSealClick={triggerWaxOpen}
                innerLetterSlot={
                  <div className="rv-pocket-letter flex h-full w-full flex-col justify-between rounded-xl border border-noir-soft/15 bg-ivory p-5 text-noir shadow-lg">
                    <span className="text-[9px] font-semibold tracking-[0.24em] uppercase text-noir-soft/55">
                      {meta.stamp}
                    </span>
                    <p className="font-editorial text-xl font-semibold leading-tight text-noir">
                      {card.headline}
                    </p>
                    <span className="h-px w-12 bg-noir-soft/25" />
                  </div>
                }
              />
            </div>

            {/* Full readable letter emerging into center focus */}
            <div
              className="rv-full-letter col-start-1 row-start-1 z-20 w-full opacity-0"
              style={{ pointerEvents: "none" }}
            >
              <CardPaper card={card} compact={compact} showFooterBadge showStackEdge />
            </div>
          </div>

          <p className="mt-6 flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase text-ivory/68">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            {isOpen ? "Unfolded with Vellum" : "Tap the gold seal to break & unfold"}
          </p>
        </div>
      )}

      {/* MODE 2: FOLD OPEN BIFOLD CARD */}
      {card.suggestedReveal === "fold_open" && (
        <div className="relative z-10 flex w-full max-w-[520px] flex-col items-center">
          <div className="relative w-full" style={{ perspective: "1600px" }}>
            <CardPaper card={card} compact={compact} showFooterBadge />

            <button
              type="button"
              onClick={() => {
                setIsFoldOpen(true);
                setRevealed(true);
                trackEvent({
                  type: "reveal_opened",
                  sceneTheme: card.sceneTheme || card.occasion,
                  paperStock: card.paperStock,
                  revealMode: "fold_open",
                  particleEffect: card.particleEffect,
                });
              }}
              aria-label="Open bifold greeting card"
              className="group absolute inset-0 z-20 cursor-pointer rounded-2xl text-left focus-gold"
              style={{
                transformOrigin: "left center",
                transform: isFoldOpen
                  ? "rotateY(-165deg) translateX(-20px)"
                  : "rotateY(0deg)",
                transformStyle: "preserve-3d",
                pointerEvents: isFoldOpen ? "none" : "auto",
                opacity: isFoldOpen ? 0 : 1,
                transition:
                  "transform 0.85s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s ease 0.45s",
              }}
            >
              <div
                className="flex h-full w-full flex-col items-center justify-between rounded-2xl border border-ivory/24 p-8 text-center"
                style={{
                  background:
                    "radial-gradient(circle at 50% 42%, rgba(27, 25, 23, 0.96) 0%, #121110 100%)",
                  boxShadow:
                    "0 34px 70px -20px rgba(18, 17, 16, 0.96), inset 0 0 0 1px rgba(250, 246, 240, 0.14)",
                }}
              >
                <div className="flex w-full items-center justify-between text-[9.5px] font-semibold tracking-[0.28em] uppercase text-ivory/55">
                  <span>Vellum</span>
                  <span>{meta.stamp}</span>
                </div>

                <div className="flex flex-col items-center gap-5">
                  <WaxSeal monogram={sealMonogram} finish={sealFinish} size="md" glow />
                  <div>
                    <p className="font-editorial text-4xl italic text-ivory">
                      {meta.label}
                    </p>
                    <p className="mt-2 text-[11px] tracking-[0.24em] uppercase text-ivory/58">
                      For {card.recipientName || "Someone Dear"}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-gold/10 px-4 py-1.5 text-[10.5px] font-semibold tracking-[0.18em] uppercase text-gold transition group-hover:bg-gold/20">
                  Open Cover
                </span>
              </div>
            </button>
          </div>

          <p className="mt-6 text-[11px] font-medium tracking-[0.2em] uppercase text-ivory/68">
            {isFoldOpen ? "Card unfolded" : "Tap the velvet cover to fold open"}
          </p>
        </div>
      )}

      {/* MODE 3: SCRATCH FOIL */}
      {card.suggestedReveal === "scratch_reveal" && (
        <div className="relative z-10 flex w-full max-w-[520px] flex-col items-center">
          <div className="relative w-full overflow-hidden rounded-2xl">
            <CardPaper card={card} compact={compact} showFooterBadge />

            {!scratchDone && (
              <canvas
                ref={scratchCanvasRef}
                onPointerDown={(e) => {
                  scratchingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  scratchAt(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (!scratchingRef.current) return;
                  scratchAt(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  scratchingRef.current = false;
                  computeScratchProgress();
                }}
                onPointerCancel={() => {
                  scratchingRef.current = false;
                }}
                className="absolute inset-0 z-20 h-full w-full cursor-crosshair touch-none rounded-2xl"
              />
            )}
          </div>

          <div className="mt-5 flex w-full max-w-[440px] items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] uppercase text-ivory/75">
              <Hand className="h-3.5 w-3.5 text-gold" />
              {scratchDone ? "Revealed" : `Scratched ${scratchPct}%`}
            </span>
            {!scratchDone && (
              <button
                type="button"
                onClick={() => {
                  setScratchDone(true);
                  setRevealed(true);
                  trackEvent({
                    type: "reveal_opened",
                    sceneTheme: card.sceneTheme || card.occasion,
                    paperStock: card.paperStock,
                    revealMode: "scratch_reveal",
                    particleEffect: card.particleEffect,
                  });
                }}
                className="cursor-pointer rounded-full border border-gold/45 px-3.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-gold transition hover:bg-gold/15 focus-gold"
              >
                Reveal All
              </button>
            )}
          </div>
        </div>
      )}

      {isOpen && (
        <button
          type="button"
          onClick={handleReset}
          className="relative z-10 mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-ivory/22 bg-noir-soft/65 px-4 py-1.5 text-[10.5px] font-semibold tracking-[0.18em] uppercase text-ivory/85 transition hover:border-gold/60 hover:text-gold focus-gold"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay
        </button>
      )}
    </div>
  );
}
