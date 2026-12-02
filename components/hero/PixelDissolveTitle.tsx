"use client";

import { useEffect, useRef, useState } from "react";

type BasePoint = {
  tx: number;
  ty: number;
  size: number;
  emerald: boolean;
  angle: number;
  speed: number;
};

type Particle = BasePoint & {
  sx: number;
  sy: number;
  delay: number;
};

type PixelDissolveTitleProps = {
  firstName: string;
  lastName: string;
  onRevealComplete?: () => void;
};

const ASSEMBLE_DURATION = 1150;
const MAX_STAGGER = 480;
const FADE_OUT_DURATION = 320;
const HOVER_RADIUS = 88;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Oversized editorial display title with a canvas pixel-dissolve assembly animation.
 * Waits for the initial Intro overlay (if active) before running, and respects
 * `prefers-reduced-motion` by revealing immediately.
 */
export default function PixelDissolveTitle({
  firstName,
  lastName,
  onRevealComplete,
}: PixelDissolveTitleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRef = useRef<HTMLSpanElement>(null);
  const lastRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onRevealComplete);
  const pointsRef = useRef<BasePoint[]>([]);
  const metricsRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });
  const introDoneRef = useRef(false);

  const [revealed, setRevealed] = useState(false);
  const [canvasActive, setCanvasActive] = useState(false);

  useEffect(() => {
    onCompleteRef.current = onRevealComplete;
  }, [onRevealComplete]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      const raf = window.requestAnimationFrame(() => {
        setRevealed(true);
        onCompleteRef.current?.();
      });
      return () => window.cancelAnimationFrame(raf);
    }

    let rafId = 0;
    let cancelled = false;
    let started = false;
    let observer: MutationObserver | null = null;

    const finishImmediate = () => {
      if (cancelled) return;
      setRevealed(true);
      setCanvasActive(false);
      onCompleteRef.current?.();
    };

    const runDissolve = async () => {
      if (started || cancelled) return;
      started = true;

      try {
        await document.fonts.ready;
      } catch {
        // Proceed with fallback font metrics if fonts.ready rejects.
      }
      if (cancelled) return;

      const container = containerRef.current;
      const firstEl = firstRef.current;
      const lastEl = lastRef.current;
      const canvas = canvasRef.current;
      if (!container || !firstEl || !lastEl || !canvas) {
        finishImmediate();
        return;
      }

      const rect = container.getBoundingClientRect();
      const width = Math.ceil(rect.width);
      const height = Math.ceil(rect.height);
      if (width < 2 || height < 2) {
        finishImmediate();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        finishImmediate();
        return;
      }

      // Offscreen rasterization of the two lines matching DOM positions
      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) {
        finishImmediate();
        return;
      }

      const drawLineToOffscreen = (
        el: HTMLElement,
        text: string,
        outlined: boolean
      ) => {
        const elRect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        const cx = elRect.left - rect.left + elRect.width / 2;
        const cy = elRect.top - rect.top + elRect.height / 2;

        offCtx.save();
        offCtx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        (
          offCtx as CanvasRenderingContext2D & { letterSpacing?: string }
        ).letterSpacing = style.letterSpacing;
        offCtx.textAlign = "center";
        offCtx.textBaseline = "middle";

        if (outlined) {
          offCtx.strokeStyle = "#F5F7FA";
          offCtx.lineWidth = Math.max(1.5, parseFloat(style.fontSize) * 0.018);
          offCtx.strokeText(text, cx, cy);
        } else {
          offCtx.fillStyle = "#F5F7FA";
          offCtx.fillText(text, cx, cy);
        }
        offCtx.restore();
      };

      drawLineToOffscreen(firstEl, firstName, false);
      drawLineToOffscreen(lastEl, lastName, true);

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const isMobile = width < 640;
      const step = isMobile ? 5 : 4;
      const particleSize = isMobile ? 3 : 2.6;
      const particles: Particle[] = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imageData[(y * width + x) * 4 + 3];
          if (alpha < 70) continue;

          const normX = x / width;
          const angle = ((x * 73 + y * 137) % 360) * (Math.PI / 180);
          const scatter = (isMobile ? 28 : 54) + ((x * 19 + y * 31) % 68);
          const jitter = ((x * 11 + y * 23) % 100) / 100;

          const speed = 0.65 + (((x * 17 + y * 29) % 100) / 100) * 0.7;

          particles.push({
            tx: x,
            ty: y,
            sx: x + Math.cos(angle) * scatter,
            sy: y + Math.sin(angle) * scatter * 0.65,
            size: particleSize,
            delay: normX * MAX_STAGGER + jitter * 140,
            emerald: (x + y) % 11 === 0,
            angle,
            speed,
          });
        }
      }

      pointsRef.current = particles;
      metricsRef.current = { width, height, dpr };

      if (particles.length === 0) {
        finishImmediate();
        return;
      }

      setCanvasActive(true);
      const totalAssemble = ASSEMBLE_DURATION + MAX_STAGGER + 140;
      const startTime = performance.now();
      let revealTriggered = false;

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const fadeOutStart = totalAssemble - 140;
        const canvasAlpha =
          elapsed > fadeOutStart
            ? Math.max(0, 1 - (elapsed - fadeOutStart) / FADE_OUT_DURATION)
            : 1;

        if (elapsed >= fadeOutStart && !revealTriggered) {
          revealTriggered = true;
          setRevealed(true);
          onCompleteRef.current?.();
        }

        ctx.globalAlpha = canvasAlpha;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const local = Math.max(
            0,
            Math.min(1, (elapsed - p.delay) / ASSEMBLE_DURATION)
          );
          if (local <= 0) continue;

          const eased = easeOutCubic(local);
          const px = p.sx + (p.tx - p.sx) * eased;
          const py = p.sy + (p.ty - p.sy) * eased;

          // Subtle pixel-snapping early in flight, smooth landing at end
          const snap = local < 0.7 ? 2 : 0;
          const drawX = snap ? Math.round(px / snap) * snap : px;
          const drawY = snap ? Math.round(py / snap) * snap : py;

          if (p.emerald && local < 0.85) {
            ctx.fillStyle = "rgba(52, 211, 153, 0.9)";
          } else {
            ctx.fillStyle = `rgba(245, 247, 250, ${Math.min(1, local * 1.4).toFixed(2)})`;
          }

          ctx.fillRect(drawX, drawY, p.size, p.size);
        }

        if (elapsed < fadeOutStart + FADE_OUT_DURATION) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, width, height);
          introDoneRef.current = true;
          setCanvasActive(false);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const root = document.documentElement;
    if (root.dataset.intro === "seen") {
      runDissolve();
    } else {
      observer = new MutationObserver(() => {
        if (root.dataset.intro === "seen") {
          observer?.disconnect();
          observer = null;
          runDissolve();
        }
      });
      observer.observe(root, {
        attributes: true,
        attributeFilter: ["data-intro"],
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [firstName, lastName]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReducedMotion || coarsePointer) return;

    const container = containerRef.current;
    const heading = headingRef.current;
    const canvas = canvasRef.current;
    if (!container || !heading || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let hoverRaf = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetStrength = 0;
    let strength = 0;

    const clearMask = () => {
      heading.style.maskImage = "";
      heading.style.webkitMaskImage = "";
    };

    const drawHover = () => {
      strength += (targetStrength - strength) * 0.18;

      if (strength < 0.01 && targetStrength === 0) {
        strength = 0;
        hoverRaf = 0;
        const { width, height, dpr } = metricsRef.current;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        clearMask();
        return;
      }

      const { width, height, dpr } = metricsRef.current;
      const points = pointsRef.current;
      if (!width || !height || points.length === 0) {
        hoverRaf = 0;
        clearMask();
        return;
      }

      const radius = HOVER_RADIUS * strength;
      const mask = `radial-gradient(circle ${radius.toFixed(1)}px at ${pointerX.toFixed(1)}px ${pointerY.toFixed(1)}px, transparent 0%, rgba(0,0,0,0.35) 55%, black 100%)`;
      heading.style.maskImage = mask;
      heading.style.webkitMaskImage = mask;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      const rSq = radius * radius;
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        const dx = p.tx - pointerX;
        const dy = p.ty - pointerY;
        const distSq = dx * dx + dy * dy;
        if (distSq > rSq) continue;

        const dist = Math.sqrt(distSq);
        const falloff = 1 - dist / radius;
        const displace = falloff * falloff * 38 * p.speed * strength;

        const dirX = dist > 0.5 ? dx / dist : Math.cos(p.angle);
        const dirY = dist > 0.5 ? dy / dist : Math.sin(p.angle);
        const px = p.tx + dirX * displace + Math.cos(p.angle) * displace * 0.45;
        const py = p.ty + dirY * displace + Math.sin(p.angle) * displace * 0.45;

        const drawX = Math.round(px / 2) * 2;
        const drawY = Math.round(py / 2) * 2;
        const alpha = Math.max(0.18, 1 - falloff * 0.65);

        ctx.fillStyle =
          p.emerald || falloff > 0.48
            ? `rgba(52, 211, 153, ${alpha.toFixed(2)})`
            : `rgba(245, 247, 250, ${alpha.toFixed(2)})`;
        ctx.fillRect(drawX, drawY, p.size, p.size);
      }

      hoverRaf = window.requestAnimationFrame(drawHover);
    };

    const ensureLoop = () => {
      if (!hoverRaf) {
        hoverRaf = window.requestAnimationFrame(drawHover);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!introDoneRef.current) return;
      const rect = container.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      targetStrength = 1;
      ensureLoop();
    };

    const onPointerLeave = () => {
      if (!introDoneRef.current) return;
      targetStrength = 0;
      ensureLoop();
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);

    return () => {
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      if (hoverRaf) window.cancelAnimationFrame(hoverRaf);
      clearMask();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative select-none">
      <h1
        ref={headingRef}
        aria-label={`${firstName} ${lastName}`}
        style={{ fontSize: "clamp(3.5rem, 12.5vw, 10rem)" }}
        className={`mx-auto w-fit font-heading font-bold uppercase leading-[0.88] tracking-[-0.025em] transition-opacity duration-500 ease-out ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
      >
        <span ref={firstRef} className="block w-fit text-fg">
          {firstName}
        </span>
        <span
          ref={lastRef}
          style={{
            color: "transparent",
            WebkitTextStroke: "2px rgba(245, 247, 250, 0.88)",
          }}
          className="ml-[0.65em] block w-fit sm:ml-[1.05em]"
        >
          {lastName}
        </span>
      </h1>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          canvasActive || revealed ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
