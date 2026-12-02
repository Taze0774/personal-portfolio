"use client";

import { motion, useReducedMotion } from "motion/react";

type HudPanelProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down";
};

/** Corner HUD container with staggered entrance and subtle terminal framing. */
export default function HudPanel({
  children,
  className = "",
  delay = 0,
  direction = "down",
}: HudPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const offset = prefersReducedMotion ? 0 : direction === "down" ? -8 : 8;

  return (
    <motion.div
      initial={{ opacity: 0, y: offset }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: offset }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.35,
        delay: prefersReducedMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`relative border border-line/80 bg-canvas/75 px-3 py-2 backdrop-blur-sm ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-px -top-px size-1.5 border-l border-t border-emerald-400/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -right-px size-1.5 border-b border-r border-emerald-400/60"
      />
      {children}
    </motion.div>
  );
}
