import Reveal from "@/components/Reveal";
import SkillCategoryGroup from "@/components/skills/SkillCategoryGroup";
import { skillGroups } from "@/data/skills";

export default function Skills() {
  return (
    <section
      id="skills"
      className="relative overflow-hidden border-t border-line py-20 md:py-28"
    >
      {/* Subtle HUD grid backdrop */}
      <div
        aria-hidden="true"
        className="hud-halftone-grid pointer-events-none absolute inset-0 opacity-20"
      />

      <div className="page-container relative z-10 max-w-6xl">
        {/* Section Header */}
        <Reveal once={false} className="mb-14 md:mb-16">
          <p className="flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-text">
            <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
            <span>{`// TECHNICAL_SKILLS`}</span>
          </p>
          <h2 className="mt-4 font-heading text-3xl font-extrabold uppercase tracking-tight text-fg sm:text-4xl md:text-5xl">
            TOOLS OF MY TRADE.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Technologies and tools I use to build digital experiences.
          </p>
        </Reveal>

        {/* Categorized Technology Logo Wall */}
        <div className="space-y-8 border-b border-[#232A33] pb-8">
          {skillGroups.map((group, index) => (
            <SkillCategoryGroup
              key={group.code}
              group={group}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
