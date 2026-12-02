"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";

const INTRO_KEY = "intro-seen";
const EXIT_DURATION = 960;
const BLOCK_SIZE = 36;
const WAVE_DELAY = 480;
const FADE_DURATION = 450;
const DISSOLVE_COLOR = "#10B981";
const DECODE_DURATION = 900;
const DECODE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+/<>_";

export default function Intro() {
  const [exiting, setExiting] = useState(false);
  const exitingRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const enterRef = useRef<(x: number, y: number) => void>(() => {});
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (root.dataset.intro === "seen" || prefersReducedMotion) {
      root.dataset.intro = "seen";
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const main = document.getElementById("main-content");
    main?.setAttribute("inert", "");

    const prepareCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, dpr, width, height };
    };

    const drawTitleFrame = (lockedCount?: number) => {
      const sized = prepareCanvas();
      if (!sized) return;

      const { ctx, width, height } = sized;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#0A0C0F";
      ctx.fillRect(0, 0, width, height);

      const title = titleRef.current;
      if (!title) return;

      const finalText = title.dataset.text ?? title.textContent ?? "";
      const rect = title.getBoundingClientRect();
      const style = getComputedStyle(title);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      (
        ctx as CanvasRenderingContext2D & { letterSpacing?: string }
      ).letterSpacing = style.letterSpacing;

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      if (lockedCount === undefined || lockedCount >= finalText.length) {
        ctx.fillStyle = "#F5F7FA";
        ctx.fillText(finalText, centerX, centerY);
        return;
      }

      const totalWidth = ctx.measureText(finalText).width;
      const startX = centerX - totalWidth / 2;

      for (let i = 0; i < finalText.length; i += 1) {
        const ch = finalText[i];
        if (ch === " ") continue;

        const prefixWidth = ctx.measureText(finalText.slice(0, i)).width;
        const charWidth = ctx.measureText(ch).width;
        const charX = startX + prefixWidth + charWidth / 2;

        if (i < lockedCount) {
          ctx.fillStyle = "#F5F7FA";
          ctx.fillText(ch, charX, centerY);
        } else {
          const glyph =
            DECODE_GLYPHS[Math.floor(Math.random() * DECODE_GLYPHS.length)];
          ctx.fillStyle =
            i < lockedCount + 2 ? "#34D399" : "rgba(154, 164, 178, 0.55)";
          ctx.fillText(glyph, charX, centerY);
        }
      }
    };

    const drawStill = () => drawTitleFrame();

    const finish = () => {
      root.dataset.intro = "seen";
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        // sessionStorage unavailable; intro will replay next load.
      }
      document.body.style.overflow = previousOverflow;
      main?.removeAttribute("inert");
    };

    const dissolve = (clientX: number, clientY: number) => {
      const sized = prepareCanvas();
      if (!sized) {
        finish();
        return;
      }

      const { ctx, dpr, width, height } = sized;
      drawStill();

      const buffer = document.createElement("canvas");
      buffer.width = canvas.width;
      buffer.height = canvas.height;
      buffer.getContext("2d")?.drawImage(canvas, 0, 0);

      const block = width > 1600 ? 56 : width > 1024 ? 48 : BLOCK_SIZE;
      const cols = Math.ceil(width / block);
      const rows = Math.ceil(height / block);
      const maxDistance =
        Math.hypot(
          Math.max(clientX, width - clientX),
          Math.max(clientY, height - clientY)
        ) || 1;
      const start = performance.now();

      const frame = (now: number) => {
        const elapsed = now - start;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.globalAlpha = 1;

        let remaining = false;

        for (let row = 0; row < rows; row += 1) {
          for (let col = 0; col < cols; col += 1) {
            const x = col * block;
            const y = row * block;
            const x2 = x + block;
            const y2 = y + block;

            const shards = [
              {
                points: [x, y, x2, y, x, y2] as const,
                cx: x + block / 3,
                cy: y + block / 3,
              },
              {
                points: [x2, y2, x2, y, x, y2] as const,
                cx: x + (block * 2) / 3,
                cy: y + (block * 2) / 3,
              },
            ];

            for (const shard of shards) {
              const distance = Math.hypot(
                shard.cx - clientX,
                shard.cy - clientY
              );
              const delay = (distance / maxDistance) * WAVE_DELAY;
              const progress = Math.min(
                1,
                Math.max(0, (elapsed - delay) / FADE_DURATION)
              );

              if (progress >= 1) continue;
              remaining = true;

              const scale = 1 - progress * 0.7;
              const [ax, ay, bx, by, cx, cy] = shard.points;

              ctx.save();
              ctx.translate(shard.cx, shard.cy);
              ctx.scale(scale, scale);
              ctx.translate(-shard.cx, -shard.cy);

              ctx.globalAlpha = 1 - progress;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.lineTo(cx, cy);
              ctx.closePath();
              ctx.clip();
              ctx.drawImage(
                buffer,
                x * dpr,
                y * dpr,
                block * dpr,
                block * dpr,
                x,
                y,
                block,
                block
              );

              // Crimson glow that peaks as the wavefront passes.
              const tint = Math.sin(progress * Math.PI);
              ctx.globalAlpha = tint * 0.55;
              ctx.fillStyle = DISSOLVE_COLOR;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.lineTo(cx, cy);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
          }
        }

        if (remaining) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, width, height);
        }
      };

      rafRef.current = requestAnimationFrame(frame);
    };

    const enter = (originX: number, originY: number) => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setExiting(true);
      dissolve(originX, originY);

      timerRef.current = window.setTimeout(finish, EXIT_DURATION);
    };

    enterRef.current = enter;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        enter(window.innerWidth / 2, window.innerHeight / 2);
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (event.deltaY > 8) {
        enter(window.innerWidth / 2, window.innerHeight / 2);
      }
    };

    const onTouchMove = () => {
      enter(window.innerWidth / 2, window.innerHeight / 2);
    };

    const onResize = () => {
      if (!exitingRef.current) drawStill();
    };

    const runDecode = () => {
      const textLen = (titleRef.current?.dataset.text ?? site.name).length;
      const start = performance.now();
      let lastTick = 0;

      const step = (now: number) => {
        if (exitingRef.current) return;
        const progress = Math.min((now - start) / DECODE_DURATION, 1);
        const lockedCount = Math.floor(progress * textLen);

        if (now - lastTick >= 40 || progress >= 1) {
          lastTick = now;
          drawTitleFrame(lockedCount);
        }

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          drawStill();
        }
      };

      drawTitleFrame(0);
      rafRef.current = requestAnimationFrame(step);
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", onResize);
    drawTitleFrame(0);
    document.fonts.ready.then(() => {
      if (!exitingRef.current) runDecode();
    });

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      document.body.style.overflow = previousOverflow;
      main?.removeAttribute("inert");
    };
  }, []);

  const title = site.name.toUpperCase();

  return (
    <div
      id="intro"
      role="button"
      tabIndex={0}
      data-cursor="default"
      aria-label="Enter portfolio"
      onClick={(event) => enterRef.current(event.clientX, event.clientY)}
      style={exiting ? { backgroundColor: "transparent" } : undefined}
      className={`fixed inset-0 z-[100] cursor-pointer overflow-hidden bg-canvas ${
        exiting ? "intro--exiting" : ""
      }`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <div className="intro-scanlines" aria-hidden="true" />

      {/* Subtle HUD corner reticles & boot telemetry */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-4 transition-opacity duration-200 sm:inset-6 ${
          exiting ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="absolute left-0 top-0 size-4 border-l border-t border-emerald-400/30" />
        <span className="absolute right-0 top-0 size-4 border-r border-t border-emerald-400/30" />
        <span className="absolute bottom-0 left-0 size-4 border-b border-l border-emerald-400/30" />
        <span className="absolute bottom-0 right-0 size-4 border-b border-r border-emerald-400/30" />

        <div className="flex items-center justify-between px-3 pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted/80">
          <span>SYS.BOOT // PORTFOLIO_OS</span>
          <span className="inline-flex items-center gap-1.5 text-accent-text/80">
            <span className="size-1.5 bg-accent shadow-[0_0_8px_rgba(16,185,129,0.85)]" />
            READY
          </span>
        </div>
      </div>

      <div className="intro-stage relative flex min-h-full flex-col items-center justify-center px-6 text-center">
        <h1
          ref={titleRef}
          className="intro-title font-heading text-[clamp(2.75rem,11vw,10rem)] font-bold uppercase leading-none tracking-[-0.02em]"
          data-text={title}
        >
          {title}
        </h1>

        <p className="mt-6 flex max-w-[calc(100vw-3rem)] flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center font-mono text-[0.65rem] font-medium uppercase leading-relaxed tracking-[0.2em] text-muted sm:text-xs sm:tracking-[0.26em]">
          <span aria-hidden="true" className="size-1.5 bg-accent" />
          {site.role}
        </p>
      </div>

      <div className="intro-hint pointer-events-none absolute inset-x-0 bottom-12 flex justify-center">
        <span className="border border-accent/35 bg-surface/70 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-accent-text/90 shadow-[0_0_16px_rgba(16,185,129,0.12)] backdrop-blur-sm">
          Click, scroll, or press Enter
        </span>
      </div>
    </div>
  );
}
