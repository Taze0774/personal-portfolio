"use client";

import { useState } from "react";
import type { IconType } from "react-icons";
import {
  SiCss,
  SiDjango,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRender,
  SiSupabase,
  SiTailwindcss,
  SiVercel,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import { motion, useReducedMotion } from "motion/react";
import type { Skill, SkillIconKey } from "@/data/skills";

const LOGOS: Record<SkillIconKey, IconType> = {
  html5: SiHtml5,
  css3: SiCss,
  javascript: SiJavascript,
  react: SiReact,
  nextjs: SiNextdotjs,
  tailwindcss: SiTailwindcss,
  python: SiPython,
  django: SiDjango,
  postgresql: SiPostgresql,
  supabase: SiSupabase,
  git: SiGit,
  github: SiGithub,
  vscode: VscVscode,
  vercel: SiVercel,
  render: SiRender,
};

type TechLogoProps = {
  skill: Skill;
};

/**
 * Curated technology logo item with grayscale-to-brand-color hover transition
 * and optional subtle floating motion that respects `prefers-reduced-motion`.
 */
export default function TechLogo({ skill }: TechLogoProps) {
  const prefersReducedMotion = useReducedMotion();
  const [active, setActive] = useState(false);
  const Logo = LOGOS[skill.icon];
  const shouldFloat = Boolean(skill.floatDuration && !prefersReducedMotion);

  return (
    <motion.li
      animate={
        shouldFloat
          ? { y: [0, -4, 0] }
          : undefined
      }
      transition={
        shouldFloat
          ? {
              duration: skill.floatDuration,
              delay: skill.floatDelay ?? 0,
              repeat: Infinity,
              ease: "easeInOut",
            }
          : undefined
      }
      className="list-none"
    >
      <div
        tabIndex={0}
        aria-label={skill.name}
        onMouseEnter={() => setActive(true)}
        onMouseLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
        style={{ minWidth: "5.5rem", padding: "0.75rem 0.5rem" }}
        className="group relative flex flex-col items-center gap-3 text-center outline-none focus-visible:ring-1 focus-visible:ring-emerald-400/70"
      >
        {/* Soft brand-tinted glow on hover */}
        <span
          aria-hidden="true"
          style={{
            backgroundColor: skill.brandColor,
            opacity: active ? 0.24 : 0,
          }}
          className="pointer-events-none absolute top-2 size-12 rounded-full blur-xl transition-opacity duration-300"
        />

        <Logo
          aria-hidden="true"
          style={{
            color: active ? skill.brandColor : "rgba(154, 164, 178, 0.72)",
            transform: active ? "scale(1.12)" : "scale(1)",
          }}
          className="relative size-10 shrink-0 transition-all duration-300 ease-out sm:size-11"
        />

        <span
          style={{
            color: active ? "var(--color-fg)" : "rgba(154, 164, 178, 0.85)",
          }}
          className="font-mono text-[11px] tracking-[0.06em] transition-colors duration-300 sm:text-xs"
        >
          {skill.name}
        </span>
      </div>
    </motion.li>
  );
}
