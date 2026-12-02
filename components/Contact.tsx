"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, Copy, Download, Mail } from "lucide-react";
import Reveal from "@/components/Reveal";
import SocialLinks from "@/components/SocialLinks";
import StatusIndicator from "@/components/hud/StatusIndicator";
import { site } from "@/data/site";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable; mailto link remains available.
    }
  };

  return (
    <section id="contact" className="border-t border-line py-20 md:py-28">
      <div className="page-container max-w-3xl text-center">
        <Reveal variant="scale" once={false}>
          <p className="flex items-center justify-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-text">
            <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
            <span>{`// CONTACT`}</span>
          </p>

          <h2 className="mt-4 font-heading text-3xl font-extrabold uppercase tracking-tight text-fg sm:text-4xl md:text-5xl">
            LET&apos;S BUILD SOMETHING TOGETHER.
          </h2>
        </Reveal>

        <Reveal once={false} delay={80} className="mt-6 flex justify-center">
          <div className="inline-flex items-center border border-line bg-surface/80 px-3.5 py-1.5">
            <StatusIndicator label="AVAILABLE FOR IT OJT" tone="emerald" />
          </div>
        </Reveal>

        <Reveal
          once={false}
          delay={120}
          className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-muted sm:text-base"
        >
          <p>
            I&apos;m open to internships, software projects, and learning
            environments where I can contribute. Feel free to reach out.
          </p>
        </Reveal>

        <Reveal
          variant="scale"
          once={false}
          delay={160}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href={`mailto:${site.email}`}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-none bg-accent px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-canvas transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-text hover:shadow-[0_0_26px_rgba(16,185,129,0.4)] sm:w-auto"
          >
            <Mail aria-hidden="true" className="size-4" />
            EMAIL ME
          </a>

          {site.resume ? (
            <a
              href={site.resume}
              download
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-none border border-line bg-surface/80 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-fg transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/60 hover:text-emerald-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] sm:w-auto"
            >
              <Download aria-hidden="true" className="size-4" />
              RESUME
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-none border border-line bg-surface/80 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-muted/60 sm:w-auto"
            >
              <Download aria-hidden="true" className="size-4" />
              RESUME (SOON)
            </span>
          )}
        </Reveal>

        <Reveal delay={180} className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={`Copy email address ${site.email}`}
            className="group inline-flex items-center gap-2 font-mono text-xs tracking-[0.06em] text-muted transition-colors hover:text-emerald-300"
          >
            <span>{site.email}</span>
            {copied ? (
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <Check aria-hidden="true" className="size-3.5" />
                COPIED
              </span>
            ) : (
              <Copy
                aria-hidden="true"
                className="size-3.5 text-muted/70 transition-colors group-hover:text-emerald-300"
              />
            )}
          </button>
        </Reveal>

        <Reveal delay={200} className="mt-8">
          <SocialLinks />
        </Reveal>

        <Reveal
          delay={240}
          className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:flex-row"
        >
          <p>© 2026 {site.name}</p>
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 transition-all hover:-translate-y-0.5 hover:text-emerald-300"
          >
            BACK TO TOP
            <ArrowUp aria-hidden="true" className="size-3.5" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
