"use client";

import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

/** Lightweight CSS dot-matrix, scanline, and subtle mouse-reactive viewport reticles. */
export default function HudOverlay() {
  const prefersReducedMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const offsetX = useSpring(rawX, { stiffness: 110, damping: 24, mass: 0.5 });
  const offsetY = useSpring(rawY, { stiffness: 110, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (coarsePointer) return;

    const handlePointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      rawX.set(nx * -6);
      rawY.set(ny * -6);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [prefersReducedMotion, rawX, rawY]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      <div className="hud-dot-matrix absolute inset-0 opacity-75" />
      <div className="hud-halftone-grid absolute inset-0 opacity-35" />
      <div className="hud-scanlines absolute inset-0 opacity-60" />

      <motion.div
        style={prefersReducedMotion ? undefined : { x: offsetX, y: offsetY }}
        className="absolute inset-3 hidden sm:inset-5 md:block"
      >
        <span className="absolute left-0 top-0 size-4 border-l border-t border-emerald-400/25" />
        <span className="absolute right-0 top-0 size-4 border-r border-t border-emerald-400/25" />
        <span className="absolute bottom-0 left-0 size-4 border-b border-l border-emerald-400/25" />
        <span className="absolute bottom-0 right-0 size-4 border-b border-r border-emerald-400/25" />
      </motion.div>
    </div>
  );
}
