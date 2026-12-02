"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Reveal from "@/components/Reveal";
import Tilt from "@/components/Tilt";

const ABOUT_META = [
  { label: "DEGREE", value: "BS Information Technology" },
  { label: "INSTITUTION", value: "STI College Fairview" },
  { label: "FOCUS", value: "Web Systems & Databases" },
] as const;

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [36, -36]);
  const portraitScale = useTransform(
    scrollYProgress,
    [0, 0.45, 1],
    [0.94, 1, 0.98]
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      className="border-t border-line py-20 md:py-28"
    >
      <div className="page-container max-w-6xl">
        <Reveal once={false} className="mb-14 md:mb-16">
          <p className="flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-text">
            <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
            <span>{`// ABOUT_ME`}</span>
          </p>
          <h2 className="mt-4 font-heading text-3xl font-extrabold uppercase tracking-tight text-fg sm:text-4xl md:text-5xl">
            A LITTLE ABOUT ME.
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-16">
          <Reveal variant="left" once={false} className="md:col-span-5">
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: portraitY, scale: portraitScale }
              }
            >
              <Tilt
                maxTilt={5}
                scale={1.015}
                className="relative mx-auto w-full max-w-[340px] md:max-w-none"
              >
              <div className="group relative border border-line bg-surface p-2 transition-colors hover:border-emerald-400/50">
                {/* Corner brackets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-px -top-px size-3 border-l-2 border-t-2 border-emerald-400/70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-px -top-px size-3 border-r-2 border-t-2 border-emerald-400/70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-px -left-px size-3 border-b-2 border-l-2 border-emerald-400/70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-px -right-px size-3 border-b-2 border-r-2 border-emerald-400/70"
                />

                <div className="relative aspect-[3.8/4.8] overflow-hidden bg-canvas">
                  <Image
                    src="/about-portrait.webp"
                    alt="Monochrome portrait of Julian Paul Alzate"
                    fill
                    sizes="(max-width: 768px) 340px, 440px"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </div>

                <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  <span>ID // PORTRAIT</span>
                  <span className="text-emerald-300/80">BSIT // 4TH_YR</span>
                </div>
              </div>
            </Tilt>
            </motion.div>
          </Reveal>

          <Reveal
            variant="right"
            delay={120}
            once={false}
            className="space-y-6 text-sm leading-[1.8] text-muted sm:text-base md:col-span-7"
          >
            <p className="font-medium text-fg">
              I&apos;m a fourth-year Bachelor of Science in Information
              Technology student at STI College Fairview with a growing
              interest in software and web development. I enjoy exploring
              technologies, building practical applications, and finding ways
              to turn ideas into functional digital solutions.
            </p>
            <p>
              Throughout my academic journey, I&apos;ve gained hands-on
              experience working with technologies such as Java, Python,
              Django, Next.js, JavaScript, and PostgreSQL. I&apos;ve also
              worked on projects involving web-based management systems,
              appointment platforms, and personal productivity applications,
              which have helped me develop my understanding of software
              development and problem-solving.
            </p>

            <dl className="grid grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-3">
              {ABOUT_META.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-text">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-fg sm:text-sm">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
