"use client";

import React, { useEffect, useRef } from "react";
import { ParticleEffect } from "@/lib/types";

export type CanvasMode = ParticleEffect | "ambient";

interface ParticleCanvasProps {
  mode: CanvasMode;
  className?: string;
  density?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  alpha: number;
  phase: number;
  kind: "ivory" | "gold" | "noir-soft";
  shape: "dot" | "petal" | "heart" | "ribbon" | "flake" | "spark";
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.45, -s * 0.55, -s * 1.1, 0, -s * 0.38);
  ctx.bezierCurveTo(s * 0.55, -s * 1.1, s, -s * 0.45, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawSpark(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(s * 0.14, -s * 0.14, s, 0);
  ctx.quadraticCurveTo(s * 0.14, s * 0.14, 0, s);
  ctx.quadraticCurveTo(-s * 0.14, s * 0.14, -s, 0);
  ctx.quadraticCurveTo(-s * 0.14, -s * 0.14, 0, -s);
  ctx.closePath();
  ctx.fill();
}

export default function ParticleCanvas({
  mode,
  className = "",
  density = 36,
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const makeParticle = (randomY = true): Particle => {
      const r = Math.random();
      const kind: Particle["kind"] =
        r < 0.62 ? "ivory" : r < 0.9 ? "gold" : "noir-soft";

      let shape: Particle["shape"] = "dot";
      let size = 4 + Math.random() * 5;
      let vx = (Math.random() - 0.5) * 0.35;
      let vy = -0.15 - Math.random() * 0.3;

      if (mode === "ambient") {
        shape = kind === "gold" ? "dot" : "petal";
        size = kind === "gold" ? 1.8 + Math.random() * 2.8 : 7 + Math.random() * 10;
        vx = 0.12 + Math.random() * 0.25;
        vy = 0.15 + Math.random() * 0.32;
      } else if (mode === "snow") {
        shape = "flake";
        size = 2 + Math.random() * 4.5;
        vx = (Math.random() - 0.5) * 0.45;
        vy = 0.45 + Math.random() * 0.85;
      } else if (mode === "hearts") {
        shape = "heart";
        size = 5 + Math.random() * 7;
        vx = (Math.random() - 0.5) * 0.35;
        vy = -0.45 - Math.random() * 0.65;
      } else if (mode === "confetti") {
        shape = "ribbon";
        size = 5 + Math.random() * 6;
        vx = (Math.random() - 0.5) * 0.8;
        vy = 0.75 + Math.random() * 1.1;
      } else {
        // sparkles
        shape = Math.random() > 0.35 ? "spark" : "dot";
        size = 3.5 + Math.random() * 5.5;
        vx = (Math.random() - 0.5) * 0.22;
        vy = -0.18 - Math.random() * 0.28;
      }

      return {
        x: Math.random() * Math.max(width, 320),
        y: randomY ? Math.random() * Math.max(height, 320) : vy > 0 ? -24 : height + 24,
        vx,
        vy,
        size,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        kind,
        shape,
      };
    };

    const particles: Particle[] = Array.from({ length: density }, () =>
      makeParticle(true)
    );

    const colorFor = (p: Particle, twinkle: number): string => {
      const a = Math.max(0.08, Math.min(0.92, p.alpha * twinkle));
      if (p.kind === "gold") return `rgba(201, 169, 110, ${a.toFixed(3)})`;
      if (p.kind === "noir-soft") return `rgba(27, 25, 23, ${(a * 0.9).toFixed(3)})`;
      return `rgba(250, 246, 240, ${a.toFixed(3)})`;
    };

    let t = 0;
    const render = () => {
      t += 0.02;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const sway = Math.sin(t + p.phase) * 0.45;
        if (!prefersReduced) {
          p.x += p.vx + sway * 0.4;
          p.y += p.vy;
          p.rotation += p.vRot;
        }

        if (p.x > width + 30) p.x = -20;
        if (p.x < -30) p.x = width + 20;
        if (p.vy > 0 && p.y > height + 30) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.vy < 0 && p.y < -30) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }

        const twinkle =
          p.shape === "spark" || p.kind === "gold"
            ? 0.55 + 0.45 * Math.sin(t * 2.2 + p.phase)
            : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = colorFor(p, twinkle);

        if (p.kind === "gold") {
          ctx.shadowColor = "rgba(201, 169, 110, 0.7)";
          ctx.shadowBlur = 10;
        }

        if (p.shape === "dot" || p.shape === "flake") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "petal") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.46, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "ribbon") {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.24, p.size * 1.2, p.size * 0.48);
        } else if (p.shape === "heart") {
          drawHeart(ctx, p.size);
        } else {
          drawSpark(ctx, p.size);
        }

        ctx.restore();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [mode, density]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none block h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
