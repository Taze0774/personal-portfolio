"use client";

import { motion, useReducedMotion } from "motion/react";
import TechLogo from "@/components/skills/TechLogo";
import type { SkillGroup } from "@/data/skills";

type SkillCategoryGroupProps = {
  group: SkillGroup;
  index: number;
};

/**
 * Terminal-framed category row displaying a monospace HUD code, category title,
 * hairline divider, and spacious logo wall grid.
 */
export default function SkillCategoryGroup({
  group,
  index,
}: SkillCategoryGroupProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? false
          : {
              opacity: 0,
              x: index % 2 === 0 ? -28 : 28,
              y: 18,
              scale: 0.97,
            }
      }
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.18 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.55,
        delay: prefersReducedMotion ? 0 : index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="border-t border-[#232A33] pt-7"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
        {/* Category metadata */}
        <div className="lg:w-64 lg:shrink-0">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-emerald-400/80"
            />
            <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-accent-text">
              {group.code}
            </span>
          </div>
          <h3 className="mt-2 font-heading text-xl font-semibold tracking-tight text-fg sm:text-2xl">
            {group.title}
          </h3>
        </div>

        {/* Logo wall */}
        <ul
          role="list"
          style={{ columnGap: "2.5rem", rowGap: "1.5rem" }}
          className="flex flex-1 flex-wrap items-center"
        >
          {group.skills.map((skill) => (
            <TechLogo key={skill.name} skill={skill} />
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
