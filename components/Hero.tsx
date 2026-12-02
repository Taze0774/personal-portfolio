"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Mail } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import PixelDissolveTitle from "@/components/hero/PixelDissolveTitle";
import StatusIndicator from "@/components/hud/StatusIndicator";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [nameRevealed, setNameRevealed] = useState(false);

  const handleRevealComplete = useCallback(() => {
    setNameRevealed(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const titleScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.08]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const lowerOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const lowerY = useTransform(scrollYProgress, [0, 0.55], [0, 32]);
  const hudOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const hudY = useTransform(scrollYProgress, [0, 0.45], [0, -24]);
  const lineScaleX = useTransform(scrollYProgress, [0, 0.7], [1, 0.35]);
  const gridY = useTransform(scrollYProgress, [0, 1], [0, -44]);

  const showSequence = Boolean(prefersReducedMotion || nameRevealed);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative z-10 flex min-h-dvh flex-col justify-between overflow-hidden"
    >
      {/* Subtle hero-scoped technical grid & vignette depth layer */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: gridY }}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_45%,rgba(16,185,129,0.06),transparent_70%)]" />
        <motion.div
          style={prefersReducedMotion ? undefined : { scaleX: lineScaleX }}
          className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-line/70 to-transparent"
        />
      </motion.div>

      {/* Upper HUD status bar */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { opacity: hudOpacity, y: hudY }
        }
        className="page-container pt-6 sm:pt-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#232A33] pb-4">
          <div className="flex flex-col gap-1.5">
            <StatusIndicator label="SYSTEM.ONLINE" tone="emerald" />
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              AVAILABLE FOR IT OJT
            </p>
          </div>

          <div className="hidden text-right font-mono text-[10px] uppercase tracking-[0.2em] text-muted/80 sm:block">
            <p>ID // TERMINAL_IDENTITY</p>
            <p className="mt-1 text-emerald-300/80">BSIT // 4TH_YEAR</p>
          </div>
        </div>
      </motion.div>

      {/* Center oversized editorial identity */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { scale: titleScale, opacity: titleOpacity, y: titleY }
        }
        className="page-container my-auto py-6 sm:py-10"
      >
        <div className="relative mx-auto w-fit max-w-full">
          <div
            aria-hidden="true"
            className="mb-3 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-muted/75"
          >
            <span className="inline-block h-px w-6 bg-emerald-400/60" />
            <span>OPERATOR // 01</span>
          </div>

          <PixelDissolveTitle
            firstName="JULIAN PAUL"
            lastName="ALZATE"
            onRevealComplete={handleRevealComplete}
          />
        </div>
      </motion.div>

      {/* Lower split-screen band: professional identity + CTAs */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { opacity: lowerOpacity, y: lowerY }
        }
        className="page-container pb-10 sm:pb-12"
      >
        <div className="grid grid-cols-1 gap-8 border-t border-[#232A33] pt-6 md:grid-cols-12 md:items-end md:gap-10">
          {/* Left: Professional title & concise bio */}
          <div className="md:col-span-7">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={showSequence ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: 0.05 }}
              className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-accent-text sm:text-sm"
            >
              ASPIRING SOFTWARE DEVELOPER
            </motion.p>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                showSequence ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
              }
              transition={{
                duration: prefersReducedMotion ? 0 : 0.5,
                delay: prefersReducedMotion ? 0 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base"
            >
              Fourth-Year BS Information Technology student passionate about
              building useful, functional, and user-focused digital experiences.
            </motion.p>
          </div>

          {/* Right: Primary CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={
              showSequence ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              delay: prefersReducedMotion ? 0 : 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col gap-3 sm:flex-row sm:items-center md:col-span-5 md:justify-end"
          >
            <a
              href="#projects"
              className="group relative inline-flex items-center justify-center gap-2.5 bg-accent px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-canvas transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-text hover:shadow-[0_0_26px_rgba(16,185,129,0.4)]"
            >
              <span>VIEW PROJECTS</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>

            <a
              href="#contact"
              className="group relative inline-flex items-center justify-center gap-2.5 border border-line bg-surface/80 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-fg transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/60 hover:text-emerald-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]"
            >
              <Mail
                aria-hidden="true"
                className="size-4 text-muted transition-colors group-hover:text-emerald-300"
              />
              <span>CONTACT ME</span>
            </a>
          </motion.div>
        </div>

        {/* Subtle scroll cue */}
        <div className="mt-6 flex justify-center md:justify-start">
          <a
            href="#about"
            className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-muted/80 transition-colors hover:text-emerald-300"
          >
            <ArrowDown
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 group-hover:translate-y-0.5"
            />
            <span>SCROLL TO EXPLORE</span>
          </a>
        </div>
      </motion.div>

      {/* Smooth bottom transition into next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-canvas/90"
      />
    </section>
  );
}
