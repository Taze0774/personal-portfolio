"use client";

import { useEffect, useRef } from "react";

const CHARS = " .·:-=+*#%@";
const CELL_W = 14;
const CELL_H = 18;
const FRAME_INTERVAL = 1000 / 24;

/** Smooth layered wave/terrain field in [0, 1] without external noise deps. */
function sampleField(
  col: number,
  row: number,
  t: number,
  px: number,
  py: number,
  hasPointer: boolean
) {
  const x = col * 0.085;
  const y = row * 0.11;

  const w1 = Math.sin(x * 1.15 + t * 0.75) * Math.cos(y * 0.95 - t * 0.45);
  const w2 = Math.sin((x + y) * 0.7 - t * 0.55) * 0.65;
  const w3 = Math.cos(x * 1.8 - y * 1.3 + t * 0.35) * 0.35;

  let value = (w1 + w2 + w3 + 2) / 4;

  if (hasPointer) {
    const dx = col - px;
    const dy = (row - py) * (CELL_H / CELL_W);
    const dist = Math.hypot(dx, dy);
    if (dist < 14) {
      const ripple = Math.cos(dist * 0.55 - t * 3.2) * (1 - dist / 14);
      value += ripple * 0.24;
    }
  }

  return Math.max(0, Math.min(1, value));
}

/** Fixed full-viewport ASCII wave-terrain background shared across all sections. */
export default function AsciiBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let rafId = 0;
    let lastDraw = 0;
    let hasPointer = false;
    let pointerCol = 0;
    let pointerRow = 0;

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `500 13px var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      cols = Math.ceil(width / CELL_W);
      rows = Math.ceil(height / CELL_H);
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = timeMs * 0.001;

      for (let r = 0; r < rows; r++) {
        const y = r * CELL_H + CELL_H * 0.5;
        for (let c = 0; c < cols; c++) {
          const v = sampleField(c, r, t, pointerCol, pointerRow, hasPointer);
          const idx = Math.min(
            CHARS.length - 1,
            Math.floor(v * CHARS.length)
          );
          const ch = CHARS[idx];
          if (ch === " ") continue;

          const x = c * CELL_W + CELL_W * 0.5;
          if (v > 0.72) {
            const alpha = (0.12 + (v - 0.72) * 0.75).toFixed(3);
            ctx.fillStyle = `rgba(52, 211, 153, ${alpha})`;
          } else {
            const alpha = (0.04 + v * 0.14).toFixed(3);
            ctx.fillStyle = `rgba(154, 164, 178, ${alpha})`;
          }

          ctx.fillText(ch, x, y);
        }
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastDraw >= FRAME_INTERVAL) {
        lastDraw = now;
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion || rafId || document.hidden) return;
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    drawFrame(0);
    startLoop();

    const onResize = () => {
      resize();
      if (prefersReducedMotion || document.hidden) drawFrame(lastDraw);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (coarsePointer || prefersReducedMotion) return;
      pointerCol = event.clientX / CELL_W;
      pointerRow = event.clientY / CELL_H;
      hasPointer = true;
    };

    const onPointerLeave = () => {
      hasPointer = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopLoop();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,12,15,0.8)_100%)]" />
    </div>
  );
}
