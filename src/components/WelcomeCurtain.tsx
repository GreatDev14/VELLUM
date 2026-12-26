"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface WelcomeCurtainProps {
  /** Compact variant for fast transition into /studio */
  variant?: "full" | "quick";
  subtitle?: string;
  onComplete?: () => void;
}

export default function WelcomeCurtain({
  variant = "full",
  subtitle = "Digital Stationery Atelier",
  onComplete,
}: WelcomeCurtainProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [hidden, setHidden] = useState(false);

  const dismiss = () => {
    const el = overlayRef.current;
    if (!el) {
      setHidden(true);
      onComplete?.();
      return;
    }
    gsap.killTweensOf(el.querySelectorAll("*"));
    gsap.to(el, {
      opacity: 0,
      duration: 0.35,
      ease: "power2.out",
      onComplete: () => {
        setHidden(true);
        onComplete?.();
      },
    });
  };

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      const id = window.setTimeout(() => {
        setHidden(true);
        onComplete?.();
      }, 60);
      return () => window.clearTimeout(id);
    }

    const ctx = gsap.context(() => {
      const isQuick = variant === "quick";
      const tl = gsap.timeline({
        onComplete: () => {
          setHidden(true);
          onComplete?.();
        },
      });

      gsap.set(".wc-ring", { strokeDasharray: 290, strokeDashoffset: 290 });
      gsap.set(".wc-inner-ring", { strokeDasharray: 220, strokeDashoffset: 220 });
      gsap.set(".wc-monogram", { scale: 0.72, opacity: 0 });
      gsap.set(".wc-letter", { yPercent: 115, opacity: 0 });
      gsap.set(".wc-rule", { scaleX: 0 });
      gsap.set(".wc-sub", { y: 12, opacity: 0 });
      gsap.set(".wc-curtain-top", { yPercent: 0 });
      gsap.set(".wc-curtain-bottom", { yPercent: 0 });
      gsap.set(".wc-seam", { scaleX: 0, opacity: 0 });

      if (isQuick) {
        tl.to(".wc-ring", {
          strokeDashoffset: 0,
          duration: 0.45,
          ease: "power3.inOut",
        })
          .to(
            ".wc-monogram",
            { scale: 1, opacity: 1, duration: 0.3, ease: "power3.out" },
            0.12
          )
          .to(
            ".wc-letter",
            {
              yPercent: 0,
              opacity: 1,
              stagger: 0.03,
              duration: 0.35,
              ease: "power3.out",
            },
            0.15
          )
          .to(
            ".wc-center",
            { opacity: 0, scale: 0.96, duration: 0.28, ease: "power2.in" },
            0.62
          )
          .to(
            ".wc-curtain-top",
            { yPercent: -102, duration: 0.58, ease: "power4.inOut" },
            0.68
          )
          .to(
            ".wc-curtain-bottom",
            { yPercent: 102, duration: 0.58, ease: "power4.inOut" },
            0.68
          );
      } else {
        tl.to(".wc-ring", {
          strokeDashoffset: 0,
          duration: 0.75,
          ease: "power3.inOut",
        })
          .to(
            ".wc-inner-ring",
            { strokeDashoffset: 0, duration: 0.65, ease: "power2.inOut" },
            0.15
          )
          .to(
            ".wc-monogram",
            {
              scale: 1,
              opacity: 1,
              duration: 0.48,
              ease: "back.out(1.6)",
            },
            0.35
          )
          .to(
            ".wc-seal-glow",
            { opacity: 0.85, scale: 1.25, duration: 0.55, ease: "power2.out" },
            0.38
          )
          .to(
            ".wc-letter",
            {
              yPercent: 0,
              opacity: 1,
              stagger: 0.055,
              duration: 0.62,
              ease: "power4.out",
            },
            0.52
          )
          .to(
            ".wc-rule",
            { scaleX: 1, duration: 0.5, ease: "power3.inOut" },
            0.85
          )
          .to(
            ".wc-sub",
            { y: 0, opacity: 1, duration: 0.48, ease: "power3.out" },
            0.92
          )
          // Brief poetic hold, then gold light seam draws horizontally & curtains part!
          .to(
            ".wc-center",
            {
              opacity: 0,
              scale: 1.06,
              filter: "blur(6px)",
              duration: 0.42,
              ease: "power2.in",
            },
            1.62
          )
          .to(
            ".wc-seam",
            {
              scaleX: 1,
              opacity: 1,
              duration: 0.36,
              ease: "power3.inOut",
            },
            1.72
          )
          .to(
            ".wc-seam",
            { opacity: 0, duration: 0.25, ease: "power2.out" },
            2.08
          )
          .to(
            ".wc-curtain-top",
            { yPercent: -102, duration: 0.85, ease: "power4.inOut" },
            1.96
          )
          .to(
            ".wc-curtain-bottom",
            { yPercent: 102, duration: 0.85, ease: "power4.inOut" },
            1.96
          );
      }
    }, el);

    return () => ctx.revert();
  }, [variant, onComplete]);

  if (hidden) return null;

  const word = "VELLUM";

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      aria-label="Welcome to Vellum"
    >
      {/* Top & bottom velvet curtains that smoothly part */}
      <div
        className="wc-curtain-top pointer-events-none absolute inset-x-0 top-0 h-[50.5%] bg-noir"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 90% at 50% 100%, rgba(27, 25, 23, 0.92) 0%, #121110 72%)",
          borderBottom: "1px solid rgba(250, 246, 240, 0.08)",
        }}
      />
      <div
        className="wc-curtain-bottom pointer-events-none absolute inset-x-0 bottom-0 h-[50.5%] bg-noir"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 90% at 50% 0%, rgba(27, 25, 23, 0.92) 0%, #121110 72%)",
          borderTop: "1px solid rgba(250, 246, 240, 0.08)",
        }}
      />

      {/* Razor-thin electric gold parting seam */}
      <div
        className="wc-seam pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[1.5px] -translate-y-1/2 origin-center bg-gold"
        style={{
          boxShadow: "0 0 24px 3px rgba(201, 169, 110, 0.8)",
        }}
      />

      {/* Centered monogram emblem + masked serif wordmark */}
      <div className="wc-center relative z-30 flex flex-col items-center px-6 text-center">
        <div className="relative mb-7 flex h-24 w-24 items-center justify-center">
          {/* Soft ambient gold halo */}
          <div
            className="wc-seal-glow pointer-events-none absolute inset-0 rounded-full opacity-0"
            style={{
              background:
                "radial-gradient(circle, rgba(201, 169, 110, 0.42) 0%, rgba(201, 169, 110, 0) 70%)",
            }}
          />

          <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
            <circle
              className="wc-ring"
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#C9A96E"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle
              className="wc-inner-ring"
              cx="50"
              cy="50"
              r="35"
              fill="none"
              stroke="#FAF6F0"
              strokeOpacity="0.45"
              strokeWidth="0.9"
              strokeDasharray="2 4"
            />
          </svg>

          <span className="wc-monogram font-editorial absolute text-4xl font-semibold italic text-ivory">
            V
          </span>
        </div>

        <h1 className="flex items-center justify-center gap-[0.18em] font-editorial text-5xl font-medium tracking-[0.22em] text-ivory sm:text-6xl">
          {word.split("").map((ch, idx) => (
            <span key={`${ch}-${idx}`} className="inline-block overflow-hidden">
              <span className="wc-letter inline-block">{ch}</span>
            </span>
          ))}
        </h1>

        <span className="wc-rule mt-5 block h-px w-28 origin-center bg-gradient-to-r from-transparent via-gold/75 to-transparent" />

        <p className="wc-sub mt-4 text-[10.5px] font-medium tracking-[0.32em] uppercase text-ivory/68">
          {subtitle}
        </p>
      </div>

      {/* Subtle Skip button */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute right-6 bottom-6 z-40 cursor-pointer rounded-full border border-ivory/18 px-3.5 py-1.5 text-[10px] font-medium tracking-[0.2em] uppercase text-ivory/55 transition hover:border-gold/55 hover:text-gold focus-gold"
      >
        Skip
      </button>
    </div>
  );
}
