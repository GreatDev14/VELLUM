"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Sparkles, Hand } from "lucide-react";
import { LetterCard, OCCASION_META } from "@/lib/types";
import CardPaper from "./CardPaper";
import WaxSeal from "./WaxSeal";
import ParticleCanvas from "./ParticleCanvas";

interface RevealStageProps {
  card: LetterCard;
  onReplay?: () => void;
  showParticles?: boolean;
  compact?: boolean;
}

export default function RevealStage({
  card,
  showParticles = true,
  compact = false,
}: RevealStageProps) {
  const [phase, setPhase] = useState<"sealed" | "breaking" | "opened">("sealed");
  const [isFoldOpen, setIsFoldOpen] = useState(false);
  const [scratchPct, setScratchPct] = useState(0);
  const [scratchDone, setScratchDone] = useState(false);

  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const moveCounterRef = useRef(0);

  const meta = OCCASION_META[card.occasion];

  // Reset state whenever reveal mode changes
  useEffect(() => {
    setPhase("sealed");
    setIsFoldOpen(false);
    setScratchPct(0);
    setScratchDone(false);
  }, [card.suggestedReveal]);

  // Paint scratch foil when mode is scratch_reveal
  useEffect(() => {
    if (card.suggestedReveal !== "scratch_reveal" || scratchDone) return;
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 480;
    const h = 380;
    canvas.width = w;
    canvas.height = h;

    // Velvet maroon-cyan metallic foil strictly using our 3-color palette
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#380A11");
    grad.addColorStop(0.32, "#4A0E17");
    grad.addColorStop(0.55, "#2CE0E6");
    grad.addColorStop(0.75, "#4A0E17");
    grad.addColorStop(1, "#380A11");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle sheen diagonal bands
    ctx.strokeStyle = "rgba(246, 214, 218, 0.14)";
    ctx.lineWidth = 2;
    for (let x = -h; x < w + h; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.65, h);
      ctx.stroke();
    }

    // Center prompt inscription
    ctx.fillStyle = "rgba(246, 214, 218, 0.92)";
    ctx.font = "600 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SCRATCH TO REVEAL", w / 2, h / 2 - 12);

    ctx.fillStyle = "rgba(0, 229, 255, 0.9)";
    ctx.font = "italic 28px Georgia, serif";
    ctx.fillText(`For ${card.recipientName || "You"}`, w / 2, h / 2 + 24);
  }, [card.suggestedReveal, card.recipientName, scratchDone]);

  const computeScratchProgress = () => {
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    const step = 32; // sample every 8th pixel for speed
    let total = 0;
    for (let i = 3; i < data.length; i += step) {
      total++;
      if (data[i] < 120) cleared++;
    }
    const pct = Math.round((cleared / Math.max(1, total)) * 100);
    setScratchPct(pct);
    if (pct >= 48) {
      setScratchDone(true);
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
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.fill();
    moveCounterRef.current += 1;
    if (moveCounterRef.current % 6 === 0) {
      computeScratchProgress();
    }
  };

  const triggerWaxReveal = () => {
    if (phase !== "sealed") return;
    setPhase("breaking");
    window.setTimeout(() => {
      setPhase("opened");
    }, 520);
  };

  const handleReset = () => {
    setPhase("sealed");
    setIsFoldOpen(false);
    setScratchPct(0);
    setScratchDone(false);
  };

  const revealed =
    (card.suggestedReveal === "wax_seal" && phase === "opened") ||
    (card.suggestedReveal === "fold_open" && isFoldOpen) ||
    (card.suggestedReveal === "scratch_reveal" && scratchDone);

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-blush/15 bg-maroon-deep/70 ${
        compact ? "min-h-[420px] p-5 sm:p-7" : "min-h-[540px] p-6 sm:p-10"
      }`}
    >
      {/* Subtle radial cyan ambient glow behind stage */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: revealed
            ? "radial-gradient(circle at 50% 45%, rgba(0, 229, 255, 0.16) 0%, rgba(74, 14, 23, 0.5) 45%, rgba(56, 10, 17, 0.94) 100%)"
            : "radial-gradient(circle at 50% 50%, rgba(0, 229, 255, 0.11) 0%, rgba(74, 14, 23, 0.45) 48%, rgba(56, 10, 17, 0.96) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Celebratory particles when revealed */}
      {showParticles && (
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            revealed ? "opacity-90" : "opacity-25"
          }`}
        >
          <ParticleCanvas
            mode={card.particleEffect}
            density={revealed ? 44 : 16}
          />
        </div>
      )}

      {/* Mode 1: WAX SEAL ENVELOPE */}
      {card.suggestedReveal === "wax_seal" && (
        <div className="relative z-10 flex w-full max-w-[500px] flex-col items-center">
          <div
            className="relative w-full"
            style={{ perspective: "1200px" }}
          >
            {/* Letter rising smoothly after seal breaks */}
            <div
              className={`relative z-20 mx-auto w-full transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                phase === "opened"
                  ? "translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none absolute inset-x-0 top-6 translate-y-12 scale-90 opacity-0"
              }`}
            >
              <CardPaper card={card} compact={compact} showFooterBadge />
            </div>

            {/* Sealed Envelope */}
            <div
              className={`relative mx-auto w-full max-w-[430px] aspect-[16/10] transition-all duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                phase === "opened"
                  ? "pointer-events-none absolute inset-0 translate-y-20 scale-90 opacity-0"
                  : "opacity-100"
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Back body */}
              <div
                className="absolute inset-0 rounded-2xl border border-maroon/20"
                style={{
                  background: "linear-gradient(180deg, #F2C6CC 0%, #F6D6DA 100%)",
                  boxShadow: "0 30px 60px -18px rgba(56, 10, 17, 0.9)",
                }}
              />

              {/* Subtle inner card edge peeking up */}
              <div
                className={`absolute inset-x-5 top-3 bottom-3 rounded-xl border border-maroon/12 bg-blush transition-transform duration-700 ${
                  phase === "breaking" ? "-translate-y-10" : "translate-y-0"
                }`}
              />

              {/* Side & bottom triangular envelope pocket */}
              <svg
                viewBox="0 0 400 250"
                className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon points="0,0 200,145 0,250" fill="#F2C6CC" opacity="0.96" />
                <polygon points="400,0 200,145 400,250" fill="#F2C6CC" opacity="0.92" />
                <polygon points="0,250 200,126 400,250" fill="#F6D6DA" />
                <line x1="0" y1="250" x2="200" y2="126" stroke="#4A0E17" strokeOpacity="0.14" strokeWidth="1" />
                <line x1="400" y1="250" x2="200" y2="126" stroke="#4A0E17" strokeOpacity="0.14" strokeWidth="1" />
              </svg>

              {/* Top Flap rotating open */}
              <div
                className="absolute inset-x-0 top-0 h-[62%] origin-top transition-transform duration-[650ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
                style={{
                  transform: phase === "breaking" || phase === "opened" ? "rotateX(175deg)" : "rotateX(0deg)",
                  transformStyle: "preserve-3d",
                }}
              >
                <svg
                  viewBox="0 0 400 155"
                  className="h-full w-full drop-shadow-[0_12px_18px_rgba(56,10,17,0.22)]"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <polygon points="0,0 400,0 200,152" fill="#F6D6DA" />
                  <polyline
                    points="2,1 200,150 398,1"
                    fill="none"
                    stroke="#4A0E17"
                    strokeOpacity="0.18"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>

              {/* Monogram label on pocket */}
              <div className="pointer-events-none absolute inset-x-0 bottom-5 text-center">
                <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-maroon/60">
                  For {card.recipientName || "Someone Dear"}
                </p>
              </div>

              {/* Interactive Glowing Cyan Wax Seal */}
              <div
                className={`absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${
                  phase === "breaking" || phase === "opened"
                    ? "scale-150 opacity-0 blur-md"
                    : "scale-100 opacity-100"
                }`}
              >
                <WaxSeal
                  monogram={meta.monogram}
                  size="lg"
                  onClick={triggerWaxReveal}
                  ariaLabel="Break the wax seal to open your letter"
                />
              </div>
            </div>
          </div>

          <p className="mt-6 flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-blush/70">
            <Sparkles className="h-3.5 w-3.5 text-cyan" />
            {phase === "opened"
              ? "Unfolded with Vellum"
              : "Tap the glowing cyan seal to break & unfold"}
          </p>
        </div>
      )}

      {/* Mode 2: FOLD OPEN BIFOLD CARD */}
      {card.suggestedReveal === "fold_open" && (
        <div className="relative z-10 flex w-full max-w-[540px] flex-col items-center">
          <div
            className="relative w-full"
            style={{ perspective: "1600px" }}
          >
            {/* Inside letter */}
            <div className="relative w-full">
              <CardPaper card={card} compact={compact} showFooterBadge />

              {/* Front Cover hinged on the left edge */}
              <button
                type="button"
                onClick={() => setIsFoldOpen((prev) => !prev)}
                aria-label={isFoldOpen ? "Close greeting card cover" : "Open greeting card cover"}
                className="group absolute inset-0 z-20 cursor-pointer rounded-2xl text-left focus-cyan transition-transform duration-[900ms] ease-[cubic-bezier(0.25,0.8,0.25,1)]"
                style={{
                  transformOrigin: "left center",
                  transform: isFoldOpen ? "rotateY(-168deg) translateX(-18px)" : "rotateY(0deg)",
                  transformStyle: "preserve-3d",
                  pointerEvents: isFoldOpen ? "none" : "auto",
                  opacity: isFoldOpen ? 0 : 1,
                  transition: "transform 0.85s cubic-bezier(0.25,0.8,0.25,1), opacity 0.45s ease 0.45s",
                }}
              >
                <div
                  className="flex h-full w-full flex-col items-center justify-between rounded-2xl border border-blush/28 p-8 text-center"
                  style={{
                    background:
                      "linear-gradient(145deg, #4A0E17 0%, #380A11 100%)",
                    boxShadow:
                      "0 28px 64px -18px rgba(56, 10, 17, 0.92), inset 0 0 0 1px rgba(246, 214, 218, 0.14)",
                  }}
                >
                  <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-blush/65">
                    {meta.stamp}
                  </span>

                  <div className="flex flex-col items-center gap-5">
                    <WaxSeal monogram={meta.monogram} size="md" glow />
                    <div>
                      <p className="font-editorial text-3xl italic text-blush sm:text-4xl">
                        {meta.label}
                      </p>
                      <p className="mt-1.5 text-xs tracking-[0.22em] uppercase text-blush/60">
                        For {card.recipientName || "Someone Dear"}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-2 rounded-full border border-cyan/45 bg-cyan/10 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] uppercase text-cyan transition group-hover:bg-cyan/20">
                    Click to Unfold
                  </span>
                </div>
              </button>
            </div>
          </div>

          <p className="mt-6 text-xs tracking-[0.18em] uppercase text-blush/70">
            {isFoldOpen ? "Card opened" : "Tap the embossed cover to fold open"}
          </p>
        </div>
      )}

      {/* Mode 3: SCRATCH REVEAL */}
      {card.suggestedReveal === "scratch_reveal" && (
        <div className="relative z-10 flex w-full max-w-[500px] flex-col items-center">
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
                className="absolute inset-0 z-20 h-full w-full cursor-crosshair touch-none rounded-2xl transition-opacity duration-500"
                style={{ opacity: scratchDone ? 0 : 1 }}
              />
            )}
          </div>

          <div className="mt-5 flex w-full max-w-[420px] items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-2 tracking-[0.16em] uppercase text-blush/75">
              <Hand className="h-3.5 w-3.5 text-cyan" />
              {scratchDone ? "Revealed" : `Scratched ${scratchPct}%`}
            </span>
            {!scratchDone && (
              <button
                type="button"
                onClick={() => setScratchDone(true)}
                className="cursor-pointer rounded-full border border-cyan/45 px-3 py-1 text-[10px] font-medium tracking-[0.16em] uppercase text-cyan transition hover:bg-cyan/15 focus-cyan"
              >
                Reveal All
              </button>
            )}
          </div>
        </div>
      )}

      {/* Replay button */}
      {revealed && (
        <button
          type="button"
          onClick={handleReset}
          className="relative z-10 mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-blush/25 bg-maroon/70 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] uppercase text-blush/85 transition hover:border-cyan/60 hover:text-cyan focus-cyan"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay Reveal
        </button>
      )}
    </div>
  );
}
