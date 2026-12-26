"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  HERO_MORPH_CARD,
  OCCASION_META,
  QUICK_PROMPTS,
  SHOWCASE_CARDS,
} from "@/lib/types";
import BrandMark from "./BrandMark";
import CardPaper from "./CardPaper";
import Envelope3D from "./Envelope3D";
import ParticleCanvas from "./ParticleCanvas";
import WelcomeCurtain from "./WelcomeCurtain";
import { trackEvent } from "@/lib/track-client";

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  { id: "arrival", label: "Arrival" },
  { id: "unfold-theater", label: "Unfold" },
  { id: "craft", label: "Craft" },
  { id: "showcase", label: "Occasions" },
  { id: "sendoff", label: "Create" },
];

export default function LandingExperience() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroEnvRef = useRef<HTMLDivElement | null>(null);
  const morphBoxRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [prompt, setPrompt] = useState("");
  const [activeChapter, setActiveChapter] = useState(0);
  const [heroReady, setHeroReady] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleWelcomeDone = useCallback(() => {
    setHeroReady(true);
  }, []);

  useEffect(() => {
    trackEvent({ type: "page_view", path: "/" });
  }, []);

  // Gentle tactile cursor tilt on Hero envelope
  const handleHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    const env = heroEnvRef.current;
    if (!env) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(env, {
      rotateY: nx * 14,
      rotateX: -ny * 10,
      x: nx * 12,
      y: ny * 8,
      duration: 0.7,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleHeroLeave = () => {
    const env = heroEnvRef.current;
    if (!env) return;
    gsap.to(env, {
      rotateY: 0,
      rotateX: 0,
      x: 0,
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const launchStudio = (value: string) => {
    if (isLeaving) return;
    setIsLeaving(true);
    const trimmed = value.trim();
    const url = trimmed
      ? `/studio?prompt=${encodeURIComponent(trimmed)}`
      : "/studio";
    window.setTimeout(() => router.push(url), 280);
  };

  // Hero entrance triggered cleanly right as welcome curtains part
  useEffect(() => {
    if (!heroReady || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-env-arrive",
        { y: 38, scale: 0.92, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 1.05,
          ease: "power4.out",
          clearProps: "transform",
        }
      );
      gsap.fromTo(
        ".hero-mask-line",
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.1,
          ease: "power4.out",
        }
      );
      gsap.fromTo(
        ".hero-stagger",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.18,
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [heroReady]);

  // Master GSAP ScrollTrigger Choreography
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.4,
          },
        });
      }

      // Accurate ScrollTrigger chapter spy synced to actual pinned sections
      ScrollTrigger.create({
        trigger: "#arrival",
        start: "top center",
        end: "bottom center",
        onEnter: () => setActiveChapter(0),
        onEnterBack: () => setActiveChapter(0),
      });
      ScrollTrigger.create({
        trigger: "#showcase",
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveChapter(3),
        onEnterBack: () => setActiveChapter(3),
      });
      ScrollTrigger.create({
        trigger: "#sendoff",
        start: "top 60%",
        end: "bottom bottom",
        onEnter: () => setActiveChapter(4),
        onEnterBack: () => setActiveChapter(4),
      });

      if (prefersReduced) {
        gsap.set(".hero-mask-line, .hero-stagger, .hero-env-arrive", {
          opacity: 1,
          y: 0,
          yPercent: 0,
        });
        gsap.set(".morph-after-layer", { clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }

      // Multi-layer depth parallax via data-speed
      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        const speed = parseFloat(el.dataset.speed || "1");
        gsap.to(el, {
          yPercent: (1 - speed) * -55,
          ease: "none",
          scrollTrigger: {
            trigger: el.closest("section") || root,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      });

      // STAGES 2 & 3: Pinned true Z-layered envelope unfold + AI scanner blade
      const theaterTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#unfold-theater",
          start: "top top",
          end: "+=2500",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (self.isActive) {
              setActiveChapter(self.progress < 0.45 ? 1 : 2);
            }
          },
        },
      });

      const flapEl = root.querySelector<HTMLElement>(".th-flap");

      theaterTl
        .set(".th-seal", { scale: 1, opacity: 1, filter: "blur(0px)" })
        .set(".th-flash", { opacity: 0, scale: 0.35 })
        .set(".th-flap", { rotateX: 0, zIndex: 30 })
        .set(".th-pocket-letter", { yPercent: 0 })
        .set(".th-envelope", { y: 0, scale: 1, opacity: 1 })
        .set(".th-morph-wrap", { y: 36, scale: 0.86, opacity: 0 })
        .set(".morph-after-layer", { clipPath: "inset(0% 0% 100% 0%)" })
        .set(".th-scan-blade", { y: -12, opacity: 0 })
        .set(".th-caption-1", { opacity: 1, y: 0 })
        .set(".th-caption-2", { opacity: 0, y: 18 })
        .set(".th-pill-after", { opacity: 0 });

      // 2a. Seal pulses, fractures & dissolves with gold radial flash
      theaterTl
        .to(
          ".th-seal",
          {
            scale: 1.5,
            opacity: 0,
            filter: "blur(10px)",
            duration: 0.75,
            ease: "power2.in",
          },
          0.1
        )
        .to(
          ".th-flash",
          { opacity: 0.9, scale: 2.3, duration: 0.45, ease: "power2.out" },
          0.12
        )
        .to(
          ".th-flash",
          { opacity: 0, scale: 3.1, duration: 0.5, ease: "power2.out" },
          0.55
        )
        // 2b. Top flap hinges open 180° revealing patterned noir-soft interior liner
        .to(
          ".th-flap",
          {
            rotateX: 180,
            duration: 1.0,
            ease: "power2.inOut",
            onUpdate: function () {
              if (flapEl) flapEl.style.zIndex = this.progress() > 0.45 ? "1" : "30";
            },
          },
          0.48
        )
        // 2c. Letter physically slides UP out from behind the front pocket flaps!
        .to(
          ".th-pocket-letter",
          { yPercent: -72, duration: 1.05, ease: "power3.out" },
          1.0
        )
        // 3a. Transition to full AI morph card center stage
        .to(
          ".th-caption-1",
          { opacity: 0, y: -16, duration: 0.45, ease: "power2.in" },
          1.95
        )
        .to(
          ".th-caption-2",
          { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" },
          2.15
        )
        .to(
          ".th-envelope",
          { y: 70, scale: 0.84, opacity: 0, duration: 0.9, ease: "power2.inOut" },
          1.98
        )
        .to(
          ".th-morph-wrap",
          { y: 0, scale: 1, opacity: 1, duration: 0.95, ease: "power3.out" },
          2.08
        )
        // 3b. Sharp electric gold blade sweeps vertically with opaque clip-path wipe
        .to(".th-scan-blade", { opacity: 1, duration: 0.16 }, 2.95)
        .to(
          ".th-scan-blade",
          {
            y: () => (morphBoxRef.current ? morphBoxRef.current.offsetHeight : 480),
            duration: 1.85,
            ease: "none",
          },
          3.0
        )
        .to(
          ".morph-after-layer",
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.85, ease: "none" },
          3.0
        )
        .to(".th-pill-after", { opacity: 1, duration: 0.4 }, 4.65)
        .to(".th-scan-blade", { opacity: 0, duration: 0.28 }, 4.82);

      // STAGE 4: Pinned horizontal drift showcase
      const track = root.querySelector<HTMLElement>(".showcase-track");
      if (track) {
        const getDist = () =>
          Math.max(track.scrollWidth - window.innerWidth + 140, 520);

        const showcaseTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#showcase",
            start: "top top",
            end: () => `+=${Math.max(1100, getDist() * 1.1)}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        showcaseTl.to(track, { x: () => -getDist(), ease: "none" });

        gsap.utils.toArray<HTMLElement>(".drift-card").forEach((card, i) => {
          const offset = i % 2 === 0 ? -18 : 20;
          const rot = i % 2 === 0 ? 1.8 : -1.8;
          showcaseTl.fromTo(
            card,
            { y: offset, rotate: -rot },
            { y: -offset, rotate: rot, ease: "none" },
            0
          );
        });
      }

      // STAGE 5: Send-Off horizon reveal
      gsap.fromTo(
        ".sendoff-item",
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "#sendoff",
            start: "top 74%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      className={`relative min-h-screen w-full transition-opacity duration-300 ${
        isLeaving ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Cinematic Opening Welcome Animation */}
      <WelcomeCurtain variant="full" onComplete={handleWelcomeDone} />

      {/* Top Cyan Reading Progress Line */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-ivory/8">
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-gold shadow-[0_0_12px_rgba(201,169,110,0.9)]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Minimal Floating Editorial Header */}
      <header className="fixed top-0 left-0 right-0 z-40 px-5 py-4 sm:px-10 sm:py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <BrandMark />

          <nav className="glass-nav hidden items-center gap-7 rounded-full px-6 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase text-ivory/72 md:flex">
            <a href="#arrival" className="transition hover:text-gold">
              Story
            </a>
            <a href="#unfold-theater" className="transition hover:text-gold">
              Unfold
            </a>
            <a href="#showcase" className="transition hover:text-gold">
              Occasions
            </a>
            <a href="#sendoff" className="transition hover:text-gold">
              Compose
            </a>
          </nav>

          <Link
            href="/studio"
            className="btn-gold inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase sm:px-5 sm:py-2.5"
          >
            <span>Open Studio</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Right Chapter Indicator (compact dots, labels reveal on hover to prevent overlap) */}
      <aside
        className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 lg:flex"
        aria-label="Story chapters"
      >
        {CHAPTERS.map((ch, i) => {
          const active = activeChapter === i;
          return (
            <a
              key={ch.id}
              href={`#${ch.id === "craft" ? "unfold-theater" : ch.id}`}
              className="group flex items-center gap-2 rounded-full px-1 py-0.5 focus-gold"
            >
              <span className="text-[9.5px] tracking-[0.22em] uppercase text-gold opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active
                    ? "h-1.5 w-6 bg-gold shadow-[0_0_10px_rgba(201,169,110,0.9)]"
                    : "h-1.5 w-1.5 bg-ivory/32 group-hover:bg-ivory/70"
                }`}
              />
            </a>
          );
        })}
      </aside>

      {/* =========================================================
          STAGE 1: HERO / THE ARRIVAL (0%–20%)
         ========================================================= */}
      <section
        id="arrival"
        onMouseMove={handleHeroMove}
        onMouseLeave={handleHeroLeave}
        className="atelier-grid relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 pt-24 pb-16 sm:px-10"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 64% 56% at 50% 42%, rgba(201, 169, 110, 0.14) 0%, rgba(27, 25, 23, 0.56) 42%, rgba(18, 17, 16, 0.96) 78%)",
          }}
          aria-hidden="true"
        />

        <div className="pointer-events-none absolute inset-0 opacity-80" data-speed="0.72">
          <ParticleCanvas mode="ambient" density={38} />
        </div>

        {/* Center Editorial Composition: Envelope + Headline */}
        <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 lg:pr-8">
          {/* Left editorial headline */}
          <div className="order-2 text-center lg:order-1 lg:col-span-6 lg:text-left">
            <p className="hero-stagger mb-5 inline-flex items-center gap-2 rounded-full border border-ivory/18 bg-noir-soft/45 px-4 py-1.5 text-[10.5px] font-medium tracking-[0.24em] uppercase text-ivory/80 backdrop-blur-md opacity-0">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              Bespoke Digital Stationery Atelier
            </p>

            <h1 className="font-editorial text-[clamp(3.3rem,7.2vw,6.4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-ivory">
              <span className="block overflow-hidden pb-1">
                <span className="hero-mask-line block opacity-0">Words worth</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="hero-mask-line block italic text-ivory-deep opacity-0">
                  unfolding.
                </span>
              </span>
            </h1>

            <p className="hero-stagger mx-auto mt-6 max-w-md text-sm leading-[1.7] text-ivory/70 sm:text-[15.5px] lg:mx-0 opacity-0">
              Choose your occasion, customize every motif, paper stock, frame,
              and wax seal, and send a digital keepsake made to be unfolded.
            </p>

            <div className="hero-stagger mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start opacity-0">
              <Link
                href="/studio"
                className="btn-gold inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase"
              >
                <span>Enter the Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#unfold-theater"
                className="inline-flex items-center gap-2 rounded-full border border-ivory/22 bg-noir-soft/35 px-6 py-3.5 text-xs font-medium tracking-[0.16em] uppercase text-ivory/85 backdrop-blur-md transition hover:border-gold/60 hover:text-gold focus-gold"
              >
                <span>See It Unfold</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right 3D Blush Envelope with Cursor Tilt */}
          <div
            data-speed="1.14"
            className="hero-env-arrive order-1 mx-auto flex w-full max-w-[440px] items-center justify-center opacity-0 lg:order-2 lg:col-span-6 lg:max-w-[500px]"
            style={{ perspective: "1300px" }}
          >
            <div ref={heroEnvRef} className="w-full preserve-3d">
              <a
                href="#unfold-theater"
                aria-label="Scroll to unfold the sealed envelope"
                className="block rounded-2xl focus-gold"
              >
                <Envelope3D
                  monogram="V"
                  recipientLabel="Someone Worth Remembering"
                  stampLabel="EDITION · 2026"
                />
              </a>
            </div>
          </div>
        </div>

        {/* Subtle bottom scroll cue */}
        <div className="hero-stagger pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[9.5px] tracking-[0.28em] uppercase text-ivory/48 opacity-0 sm:flex">
          <span>Scroll to unfold</span>
          <span className="h-8 w-px bg-gradient-to-b from-gold/70 to-transparent" />
        </div>
      </section>

      {/* =========================================================
          STAGES 2 & 3: SEAL BREAKS, UNFOLD & AI MORPH (20%–70%)
         ========================================================= */}
      <section
        id="unfold-theater"
        className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-16 sm:px-10"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(201, 169, 110, 0.1) 0%, rgba(27, 25, 23, 0.48) 40%, rgba(18, 17, 16, 1) 82%)",
          }}
          aria-hidden="true"
        />

        {/* Dynamic chapter captions */}
        <div className="relative z-20 mb-8 h-20 w-full max-w-2xl text-center">
          <div className="th-caption-1 absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[10px] font-semibold tracking-[0.28em] uppercase text-gold">
              02 · The Unfold
            </span>
            <h2 className="mt-1.5 font-editorial text-3xl font-medium text-ivory sm:text-5xl">
              Break the seal. <span className="italic">Pull the letter free.</span>
            </h2>
          </div>

          <div className="th-caption-2 absolute inset-0 flex flex-col items-center justify-center opacity-0">
            <span className="text-[10px] font-semibold tracking-[0.28em] uppercase text-gold">
              03 · Bespoke Craft
            </span>
            <h2 className="mt-1.5 font-editorial text-3xl font-medium text-ivory sm:text-5xl">
              Simple note to <span className="italic">keepsake prose.</span>
            </h2>
          </div>
        </div>

        {/* Theater Grid: Envelope and Morphing Letter share the exact stage */}
        <div
          className="relative z-10 grid w-full max-w-[540px] place-items-center"
          style={{ perspective: "1300px" }}
        >
          {/* Stage 2 Envelope */}
          <div className="th-envelope col-start-1 row-start-1 w-full max-w-[460px]">
            <Envelope3D
              monogram="B"
              recipientLabel="Daniel"
              stampLabel="BIRTHDAY EDITION"
              flapClassName="th-flap"
              sealClassName="th-seal"
              flashClassName="th-flash"
              innerLetterSlot={
                <div className="th-pocket-letter flex h-full w-full flex-col justify-between rounded-xl border border-noir-soft/15 bg-ivory p-5 text-noir shadow-xl">
                  <span className="text-[9px] font-semibold tracking-[0.24em] uppercase text-noir-soft/55">
                    Draft Inside
                  </span>
                  <p className="font-mono text-xs leading-relaxed text-noir-soft/75">
                    &ldquo;a funny birthday letter for my best friend who loves
                    football...&rdquo;
                  </p>
                  <span className="h-px w-10 bg-noir-soft/25" />
                </div>
              }
            />
          </div>

          {/* Stage 3 Morph Card (CSS grid guarantees exact matching height — zero clipping!) */}
          <div className="th-morph-wrap col-start-1 row-start-1 z-20 w-full opacity-0">
            <div
              ref={morphBoxRef}
              className="relative grid overflow-hidden rounded-2xl shadow-[0_42px_96px_-22px_rgba(18,17,16,0.98)]"
            >
              {/* BEFORE: Simple handwritten note */}
              <div className="col-start-1 row-start-1 flex flex-col justify-between rounded-2xl border border-noir-soft/20 bg-ivory p-7 text-noir sm:p-11">
                <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.26em] uppercase text-noir-soft/62">
                  <span className="inline-flex items-center gap-2">
                    <Wand2 className="h-3.5 w-3.5 text-noir-soft/65" />
                    Your First Thought
                  </span>
                  <span>Unstyled Draft</span>
                </div>

                <div className="my-8 rounded-xl border border-dashed border-noir-soft/30 bg-noir-soft/6 p-6">
                  <p className="font-mono text-sm leading-relaxed text-noir-soft/84 sm:text-[15px]">
                    &ldquo;a funny birthday letter for my best friend Daniel who
                    loves football and late-night matches, tease him about
                    yelling at the referee and getting old...&rdquo;
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {["Cotton Ivory", "Starburst Crest", "Gold Wax Seal"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-noir-soft/20 px-3 py-1 font-mono text-[10px] text-noir-soft/62"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* AFTER: Opaque Cotton-Blush Keepsake Card wiped via clip-path */}
              <div
                className="morph-after-layer col-start-1 row-start-1 z-10"
                style={{ clipPath: "inset(0% 0% 100% 0%)" }}
              >
                <CardPaper
                  card={HERO_MORPH_CARD}
                  className="h-full"
                  showFooterBadge
                />
              </div>

              {/* Razor-Sharp Electric Cyan Laser Blade */}
              <div
                className="th-scan-blade pointer-events-none absolute inset-x-0 top-0 z-40 h-[3px] opacity-0"
                style={{
                  backgroundColor: "#C9A96E",
                  boxShadow:
                    "0 0 22px 4px rgba(201, 169, 110, 0.9), 0 -18px 26px 4px rgba(201, 169, 110, 0.25)",
                }}
                aria-hidden="true"
              />
            </div>

            <div className="th-pill-after mt-4 flex items-center justify-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-gold opacity-0">
              <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_8px_rgba(201,169,110,0.9)]" />
              Birthday Edition · Playful · Antique Gold Seal
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          STAGE 4: OCCASION SHOWCASE — HORIZONTAL DRIFT (70%–85%)
         ========================================================= */}
      <section
        id="showcase"
        className="relative flex min-h-screen w-full flex-col justify-center overflow-hidden py-20"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 22% 52%, rgba(201, 169, 110, 0.08) 0%, rgba(27, 25, 23, 0.42) 40%, rgba(18, 17, 16, 1) 82%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto mb-12 w-full max-w-7xl px-5 sm:px-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.28em] uppercase text-gold">
                04 · Curated Occasions
              </span>
              <h2 className="mt-1.5 font-editorial text-4xl font-medium text-ivory sm:text-5xl">
                Every milestone, <span className="italic">crafted in ivory.</span>
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-ivory/65 sm:text-right sm:text-sm">
              Every occasion carries its own paper stock, motif artwork,
              typography, and wax seal — ready to personalize.
            </p>
          </div>
        </div>

        <div className="relative z-10 w-full overflow-visible">
          <div className="showcase-track flex w-max items-center gap-8 px-6 sm:gap-12 sm:px-14">
            {SHOWCASE_CARDS.map((card, idx) => {
              const meta = OCCASION_META[card.occasion];
              const depth =
                idx === 1 ? "scale-[0.95]" : idx === 2 ? "scale-[1.03]" : "scale-100";
              return (
                <button
                  key={card.occasion}
                  type="button"
                  onClick={() => launchStudio(meta.samplePrompt)}
                  className={`drift-card group relative w-[82vw] max-w-[375px] shrink-0 cursor-pointer rounded-2xl text-left focus-gold ${depth}`}
                >
                  <div className="mb-3 flex items-center justify-between px-1">
                    <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-ivory/65">
                      0{idx + 1} · {meta.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-gold opacity-80 transition group-hover:translate-x-0.5 group-hover:opacity-100">
                      Open in Studio
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2.5">
                    <CardPaper
                      card={card}
                      compact
                      truncate
                      showStackEdge
                      className="min-h-[345px] border border-gold/18 shadow-[0_34px_72px_-20px_rgba(18,17,16,0.96)] group-hover:shadow-[0_0_44px_-10px_rgba(201,169,110,0.3),0_38px_82px_-22px_rgba(18,17,16,0.98)]"
                    />
                  </div>
                  <p className="mt-3 px-1 font-editorial text-sm italic text-ivory/60">
                    {meta.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          STAGE 5: THE SEND-OFF / INTERACTIVE ENTRY (85%–100%)
         ========================================================= */}
      <section
        id="sendoff"
        className="atelier-grid relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-24 sm:px-10"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 52% at 50% 60%, rgba(201, 169, 110, 0.15) 0%, rgba(27, 25, 23, 0.56) 44%, rgba(18, 17, 16, 1) 82%)",
          }}
          aria-hidden="true"
        />

        <div className="pointer-events-none absolute inset-0 opacity-60">
          <ParticleCanvas mode="sparkles" density={26} />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
          <span className="sendoff-item text-[10px] font-semibold tracking-[0.28em] uppercase text-gold">
            05 · The Send-Off
          </span>

          <h2 className="sendoff-item mt-3 font-editorial text-5xl font-medium leading-[0.98] text-ivory sm:text-6xl">
            What are we <span className="italic text-ivory-deep">celebrating?</span>
          </h2>

          <p className="sendoff-item mt-4 max-w-lg text-sm leading-relaxed text-ivory/70 sm:text-[15.5px]">
            Tell Vellum who it&rsquo;s for and how it should feel. We&rsquo;ll
            write, typeset, and prepare your interactive reveal.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              launchStudio(prompt);
            }}
            className="sendoff-item glass-gold-ring mt-9 flex w-full flex-col gap-3 rounded-3xl p-3 sm:flex-row sm:items-center sm:rounded-full sm:p-2 sm:pl-6"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Write a romantic 1-year anniversary letter for Maya..."
              aria-label="Describe your digital letter"
              className="w-full flex-1 bg-transparent py-2.5 text-sm text-ivory placeholder:text-ivory/42 focus:outline-none sm:text-[15px]"
            />
            <button
              type="submit"
              className="btn-gold inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase"
            >
              <span>Open Studio</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="sendoff-item mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setPrompt(item.prompt);
                  launchStudio(item.prompt);
                }}
                className="cursor-pointer rounded-full border border-ivory/20 bg-noir-soft/40 px-4 py-1.5 text-xs font-medium tracking-[0.08em] text-ivory/85 backdrop-blur-md transition hover:border-gold/60 hover:bg-gold/12 hover:text-gold focus-gold"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <footer className="relative z-10 mt-24 flex w-full max-w-6xl flex-col items-center justify-between gap-4 border-t border-ivory/14 pt-8 text-xs text-ivory/55 sm:flex-row">
          <p className="font-editorial text-lg italic text-ivory/78">
            Vellum — Words worth unfolding.
          </p>
          <div className="flex items-center gap-6 text-[10.5px] tracking-[0.18em] uppercase">
            <Link href="/studio" className="transition hover:text-gold">
              Atelier Studio
            </Link>
            <a href="#arrival" className="transition hover:text-gold">
              Top
            </a>
          </div>
        </footer>
      </section>
    </div>
  );
}
