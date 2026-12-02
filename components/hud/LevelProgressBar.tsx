"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { navItems } from "@/data/site";
import {
  playLevelUpSfx,
  playTickSfx,
  playWarpSfx,
  setSfxEnabled,
  unlockSfx,
} from "@/lib/sfx";

const LEVELS = [
  { id: "home", code: "00", label: "Start" },
  ...navItems.map((item, idx) => ({
    id: item.id,
    code: String(idx + 1).padStart(2, "0"),
    label:
      item.id === "skills"
        ? "Skills"
        : item.id === "about"
          ? "About"
          : item.label,
  })),
];

const SFX_STORAGE_KEY = "hud-sfx";
const sfxListeners = new Set<() => void>();

function subscribeSfx(cb: () => void) {
  sfxListeners.add(cb);
  return () => sfxListeners.delete(cb);
}

function getSfxSnapshot(): boolean {
  try {
    return localStorage.getItem(SFX_STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

function getSfxServerSnapshot(): boolean {
  return true;
}

/** Fixed bottom HUD level progression crossbar synced to page scroll, section milestones, and Web Audio SFX. */
export default function LevelProgressBar() {
  const fillRef = useRef<HTMLDivElement>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [levelPulse, setLevelPulse] = useState(false);
  const sfxOn = useSyncExternalStore(
    subscribeSfx,
    getSfxSnapshot,
    getSfxServerSnapshot
  );

  useEffect(() => {
    setSfxEnabled(sfxOn);
  }, [sfxOn]);

  useEffect(() => {
    const handleGesture = () => unlockSfx();
    window.addEventListener("pointerdown", handleGesture, { passive: true });
    window.addEventListener("keydown", handleGesture, { passive: true });

    let initialized = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = LEVELS.findIndex((lvl) => lvl.id === entry.target.id);
          if (idx === -1) continue;
          setActiveIndex((prev) => {
            if (prev === idx) return prev;
            if (initialized) {
              playLevelUpSfx(idx > prev ? "up" : "down");
              setLevelPulse(true);
              if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
              pulseTimerRef.current = window.setTimeout(
                () => setLevelPulse(false),
                450
              );
            }
            return idx;
          });
        }
        initialized = true;
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    for (const level of LEVELS) {
      const el = document.getElementById(level.id);
      if (el) observer.observe(el);
    }

    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline", "scroll()");
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    const syncScroll = () => {
      rafId = 0;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;

      setScrollPct(Math.round(ratio * 100));

      if ((!supportsScrollTimeline || prefersReducedMotion) && fillRef.current) {
        fillRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const handleScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("pointerdown", handleGesture);
      window.removeEventListener("keydown", handleGesture);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxEnabled(next);
    if (next) playTickSfx();
    try {
      localStorage.setItem(SFX_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // ignore storage errors
    }
    sfxListeners.forEach((cb) => cb());
  };

  const currentLevel = LEVELS[activeIndex] ?? LEVELS[0];
  const maxCode = LEVELS[LEVELS.length - 1].code;

  return (
    <aside
      aria-label="Level progression"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-canvas/85 backdrop-blur-md"
    >
      <div className="page-container flex h-11 items-center gap-3 sm:gap-5">
        <div
          className={`hidden shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-transform duration-300 motion-reduce:transition-none sm:flex ${
            levelPulse ? "scale-105 text-accent-text" : ""
          }`}
        >
          <span
            className={`inline-block size-1.5 bg-accent transition-shadow duration-300 ${
              levelPulse
                ? "shadow-[0_0_12px_rgba(52,211,153,1)]"
                : "shadow-[0_0_8px_rgba(16,185,129,0.8)]"
            }`}
          />
          <span className="text-accent-text">LVL {currentLevel.code}</span>
          <span className="text-line">/</span>
          <span>{maxCode}</span>
        </div>

        <div className="relative flex flex-1 items-center">
          {/* Base crossbar track */}
          <div
            aria-hidden="true"
            className="level-crossbar-ticks relative h-2 w-full overflow-hidden border border-line/90 bg-surface/90"
          >
            <div
              ref={fillRef}
              className="level-crossbar-fill h-full w-full bg-gradient-to-r from-emerald-600 via-accent to-accent-text shadow-[0_0_12px_rgba(16,185,129,0.5)]"
            />
          </div>

          {/* Level checkpoint nodes */}
          <ol className="pointer-events-none absolute inset-x-0 flex items-center justify-between">
            {LEVELS.map((level, idx) => {
              const isActive = idx === activeIndex;
              const isCleared = idx < activeIndex;
              return (
                <li
                  key={level.id}
                  className="pointer-events-auto relative flex items-center"
                >
                  <a
                    href={`#${level.id}`}
                    onMouseEnter={() => playTickSfx()}
                    onClick={() => playWarpSfx()}
                    aria-label={`Level ${level.code}: ${level.label}`}
                    aria-current={isActive ? "location" : undefined}
                    title={`LVL ${level.code} — ${level.label}`}
                    className="group relative flex size-6 items-center justify-center focus-visible:outline-offset-2"
                  >
                    {isActive && levelPulse && (
                      <span
                        aria-hidden="true"
                        className="absolute size-4 rotate-45 border border-accent-text/70 motion-safe:animate-ping"
                      />
                    )}
                    <span
                      className={`block size-2.5 rotate-45 border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isActive
                          ? "scale-125 border-accent-text bg-accent-text shadow-[0_0_12px_rgba(52,211,153,0.95)]"
                          : isCleared
                            ? "border-accent bg-accent"
                            : "border-line bg-canvas group-hover:scale-110 group-hover:border-accent-text group-hover:bg-surface"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap border border-line bg-canvas/95 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fg opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      {level.code} {level.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] tabular-nums">
          <span aria-hidden="true" className="hidden text-muted md:inline">
            {currentLevel.label}
          </span>
          <span aria-hidden="true" className="text-accent-text">
            {String(scrollPct).padStart(2, "0")}%
          </span>
          <button
            type="button"
            onClick={toggleSfx}
            aria-label={sfxOn ? "Mute HUD sound effects" : "Enable HUD sound effects"}
            aria-pressed={sfxOn}
            title={sfxOn ? "SFX On" : "SFX Off"}
            className="inline-flex size-7 items-center justify-center border border-line/80 bg-surface/70 text-muted transition-colors hover:border-accent-text/60 hover:text-accent-text"
          >
            {sfxOn ? (
              <Volume2 aria-hidden="true" className="size-3.5 text-accent-text" />
            ) : (
              <VolumeX aria-hidden="true" className="size-3.5" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
