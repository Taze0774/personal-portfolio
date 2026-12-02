"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/BrandIcons";
import { projects, type Project } from "@/data/projects";

function formatNumber(value: number) {
  return String(value).padStart(2, "0");
}

function formatHost(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/.*$/, "").toUpperCase();
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

type ProjectSlideProps = {
  project: Project;
  index: number;
  total: number;
  isDesktop: boolean;
  onVisible: (index: number) => void;
};

function ProjectSlide({
  project,
  index,
  total,
  isDesktop,
  onVisible,
}: ProjectSlideProps) {
  const slideRef = useRef<HTMLElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const enableRichMotion = isDesktop && !prefersReducedMotion;

  const { scrollYProgress } = useScroll({
    target: slideRef,
    offset: ["start end", "end start"],
  });

  // Scroll-driven parallax on background screenshot
  const bgY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    enableRichMotion ? ["-6%", "0%", "6%"] : ["0%", "0%", "0%"]
  );

  // Oversized title scales up as it enters and settles into the viewport
  const titleScale = useTransform(
    scrollYProgress,
    [0.08, 0.45, 0.85],
    enableRichMotion ? [0.9, 1, 1.03] : [1, 1, 1]
  );

  // Foreground depth separation for metadata header and editorial copy
  const headerY = useTransform(
    scrollYProgress,
    [0, 1],
    enableRichMotion ? [-18, 18] : [0, 0]
  );
  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    enableRichMotion ? [28, -20] : [0, 0]
  );

  // Subtle interactive pointer parallax on desktop without blocking links
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 120, damping: 24 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!enableRichMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * -18);
    pointerY.set(ny * -14);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  useEffect(() => {
    const el = slideRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onVisible(index);
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [index, onVisible]);

  const topRightUrl = project.links.live ?? project.links.github;
  const projectNumber = `${formatNumber(index + 1)} / ${formatNumber(total)}`;

  return (
    <article
      ref={slideRef}
      id={`project-${project.slug}`}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group relative flex min-h-dvh w-full flex-col justify-between overflow-hidden border-t border-line bg-canvas"
    >
      {/* Full-bleed project screenshot centerpiece */}
      {project.image && (
        <motion.div
          aria-hidden="true"
          style={
            enableRichMotion
              ? {
                  y: bgY,
                  scale: 1.1,
                }
              : undefined
          }
          className="pointer-events-none absolute inset-0 z-0 h-full w-full will-change-transform"
        >
          <motion.div
            style={
              enableRichMotion
                ? { x: smoothPointerX, y: smoothPointerY }
                : undefined
            }
            className="relative h-full w-full transition-transform duration-700 ease-out motion-safe:md:group-hover:scale-[1.03]"
          >
            <Image
              src={project.image}
              alt=""
              fill
              sizes="100vw"
              priority={index === 0}
              style={{
                filter: isHovered
                  ? "grayscale(0%) blur(0px)"
                  : "grayscale(100%) blur(2px)",
              }}
              className={`object-cover object-center transition-[opacity,filter] duration-500 ease-out ${
                isHovered ? "opacity-75" : "opacity-40"
              }`}
            />
          </motion.div>
        </motion.div>
      )}

      {/* Deep bottom gradient floor + top scrim for HUD/text readability */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(to_bottom,rgba(10,12,15,0.82)_0%,rgba(10,12,15,0.36)_30%,rgba(10,12,15,0.72)_58%,rgba(10,12,15,0.96)_84%,rgba(10,12,15,0.99)_100%)] transition-opacity duration-500 ${
          isHovered ? "opacity-85" : "opacity-100"
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_bottom_left,rgba(10,12,15,0.82)_0%,transparent_65%)]"
      />

      {/* Top metadata bar (inset from TerminalHud corners) */}
      <motion.header
        style={enableRichMotion ? { y: headerY } : undefined}
        className="page-container relative z-10 flex max-w-5xl items-center justify-between gap-4 pt-24 font-mono text-[11px] uppercase tracking-[0.18em] sm:pt-28"
      >
        <div className="flex min-w-0 items-center gap-2.5 text-fg/90">
          <span className="shrink-0 font-semibold text-accent-text">
            {projectNumber}
          </span>
          <span aria-hidden="true" className="text-muted">
            —
          </span>
          <span className="truncate">{project.category}</span>
        </div>

        <span className="hidden text-fg/75 md:inline">
          ~/projects/{project.slug}
        </span>

        {topRightUrl && (
          <a
            href={topRightUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 truncate border-b border-accent/60 pb-0.5 text-fg/90 transition-colors hover:border-accent-text hover:text-accent-text"
          >
            {formatHost(topRightUrl)}
          </a>
        )}
      </motion.header>

      {/* Bottom editorial content (inset from bottom TerminalHud corners) */}
      <motion.div
        style={enableRichMotion ? { y: contentY } : undefined}
        className="page-container relative z-10 flex max-w-5xl flex-col justify-between gap-6 pb-24 pt-16 sm:gap-8 sm:pb-28 lg:flex-row lg:items-end lg:gap-12"
      >
        {/* Oversized project title */}
        <motion.h3
          style={
            enableRichMotion
              ? { scale: titleScale, transformOrigin: "left bottom" }
              : undefined
          }
          initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl font-heading text-3xl font-extrabold leading-[0.98] tracking-tight text-fg drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] sm:text-5xl lg:text-6xl"
        >
          {project.title}
        </motion.h3>

        {/* Borderless description, minimal tech labels, and links */}
        <div className="flex max-w-md flex-col gap-4">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: prefersReducedMotion ? 0 : 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-sm leading-relaxed text-fg/85 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-base"
          >
            {project.description ?? "Project description coming soon."}
          </motion.p>

          <ul
            aria-label="Technologies used"
            className="flex flex-wrap items-center gap-2"
          >
            {project.technologies.map((tech, techIndex) => (
              <motion.li
                key={tech}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: prefersReducedMotion ? 0 : 0.14 + techIndex * 0.045,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="border border-line/60 bg-canvas/60 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-fg/90 backdrop-blur-[2px]"
              >
                {tech}
              </motion.li>
            ))}
          </ul>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{
              duration: 0.4,
              delay: prefersReducedMotion ? 0 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-1 flex flex-wrap items-center gap-3"
          >
            {project.links.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link inline-flex items-center gap-1.5 bg-accent px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-canvas"
              >
                <span>Live Demo</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                />
              </a>
            )}

            {project.links.github && (
              <a
                href={project.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link inline-flex items-center gap-1.5 border border-line bg-canvas/70 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-fg backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-white hover:text-canvas"
              >
                <GitHubIcon className="size-3.5 transition-transform duration-200 group-hover/link:scale-110" />
                <span>Source Code</span>
              </a>
            )}
          </motion.div>
        </div>
      </motion.div>
    </article>
  );
}

function ProjectsHeader() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="page-container max-w-6xl pt-20 pb-14 md:pt-28 md:pb-16">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-text">
          <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
          <span>{`// PROJECTS`}</span>
        </p>
        <h2 className="mt-4 font-heading text-3xl font-extrabold uppercase tracking-tight text-fg sm:text-4xl md:text-5xl">
          SELECTED WORKS.
        </h2>
      </motion.div>
    </div>
  );
}

export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(0);
  const isDesktop = useIsDesktop();

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="projects"
        className="relative overflow-x-clip border-t border-line"
      >
        <ProjectsHeader />

        {/* Right-edge minimal vertical slide indicator */}
        <div className="pointer-events-none absolute inset-y-0 right-3 z-30 hidden sm:right-5 md:block">
          <nav
            aria-label="Project slides"
            className="sticky top-1/2 flex -translate-y-1/2 flex-col items-center gap-2.5"
          >
            {projects.map((project, index) => {
              const isActive = index === activeIndex;
              return (
                <a
                  key={project.slug}
                  href={`#project-${project.slug}`}
                  aria-label={`Jump to ${project.title}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`pointer-events-auto transition-all duration-300 ${
                    isActive
                      ? "h-6 w-1.5 bg-accent shadow-[0_0_10px_rgba(16,185,129,0.7)]"
                      : "size-1.5 rounded-full bg-fg/35 hover:bg-fg/80"
                  }`}
                />
              );
            })}
          </nav>
        </div>

        <div>
          {projects.map((project, index) => (
            <ProjectSlide
              key={project.slug}
              project={project}
              index={index}
              total={projects.length}
              isDesktop={isDesktop}
              onVisible={setActiveIndex}
            />
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}
