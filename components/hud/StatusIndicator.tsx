"use client";

import { motion, useReducedMotion } from "motion/react";

type StatusTone = "emerald" | "accent" | "muted";

type StatusIndicatorProps = {
  label: string;
  tone?: StatusTone;
  pulse?: boolean;
  className?: string;
};

const TONE_DOT: Record<StatusTone, string> = {
  emerald: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]",
  accent: "bg-accent shadow-[0_0_8px_rgba(225,29,72,0.75)]",
  muted: "bg-muted/70",
};

const TONE_TEXT: Record<StatusTone, string> = {
  emerald: "text-emerald-300/90",
  accent: "text-accent-text",
  muted: "text-muted",
};

/** Compact terminal status indicator with a subtle phosphor pulse. */
export default function StatusIndicator({
  label,
  tone = "emerald",
  pulse = true,
  className = "",
}: StatusIndicatorProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] ${TONE_TEXT[tone]} ${className}`}
    >
      <motion.span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${TONE_DOT[tone]}`}
        animate={
          pulse && !prefersReducedMotion
            ? { opacity: [1, 0.3, 1] }
            : { opacity: 1 }
        }
        transition={
          pulse && !prefersReducedMotion
            ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
      />
      <span>{label}</span>
    </span>
  );
}
