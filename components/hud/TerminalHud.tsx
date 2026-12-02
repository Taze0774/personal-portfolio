"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import HudOverlay from "@/components/hud/HudOverlay";
import HudPanel from "@/components/hud/HudPanel";
import StatusIndicator from "@/components/hud/StatusIndicator";

const SECTION_LABELS: Record<string, { code: string; name: string }> = {
  home: { code: "01", name: "HERO" },
  about: { code: "02", name: "ABOUT" },
  skills: { code: "03", name: "SKILLS" },
  projects: { code: "04", name: "PROJECTS" },
  achievements: { code: "05", name: "ACHIEVEMENTS" },
  contact: { code: "06", name: "CONTACT" },
};

const SECTION_IDS = Object.keys(SECTION_LABELS);

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-GB", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function pad(value: number, length = 3) {
  return String(Math.max(0, Math.round(value))).padStart(length, "0");
}

/** Terminal-inspired viewport HUD with live telemetry, status indicators, and reduced-motion support. */
export default function TerminalHud() {
  const [hudVisible, setHudVisible] = useState(true);
  const [activeSection, setActiveSection] = useState("home");
  const [scrollPercent, setScrollPercent] = useState(0);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    const init = window.setTimeout(() => {
      setClock(formatTime(new Date()));
    }, 0);
    const timer = window.setInterval(() => {
      setClock(formatTime(new Date()));
    }, 1000);
    return () => {
      window.clearTimeout(init);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hudVisible) return;

    let scrollRaf = 0;
    const updateScroll = () => {
      scrollRaf = 0;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
      setScrollPercent(Math.min(100, Math.max(0, Math.round(pct))));
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScroll);
    };

    let moveRaf = 0;
    const onPointerMove = (event: PointerEvent) => {
      if (moveRaf) return;
      const { clientX, clientY } = event;
      moveRaf = window.requestAnimationFrame(() => {
        moveRaf = 0;
        setCoords({ x: clientX, y: clientY });
      });
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      if (moveRaf) window.cancelAnimationFrame(moveRaf);
    };
  }, [hudVisible]);

  const currentSection = SECTION_LABELS[activeSection] ?? SECTION_LABELS.home;

  return (
    <MotionConfig reducedMotion="user">
      <HudOverlay />

      <aside
        aria-label="Interface telemetry HUD"
        className="pointer-events-none fixed inset-0 z-40"
      >
        <AnimatePresence>
          {hudVisible && (
            <div key="hud-top-left" className="fixed left-4 top-20 hidden xl:block">
              <HudPanel delay={0.05} direction="down">
                <div className="flex flex-col gap-1">
                  <StatusIndicator label="SYSTEM ONLINE" tone="emerald" />
                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted">
                    PORTFOLIO INTERFACE v1.0
                  </p>
                  <p className="font-mono text-[10px] tracking-[0.16em] text-muted/90">
                    CONNECTION ESTABLISHED
                  </p>
                </div>
              </HudPanel>
            </div>
          )}

          {hudVisible && (
            <div key="hud-top-right" className="fixed right-4 top-20 hidden xl:block">
              <HudPanel delay={0.12} direction="down">
                <div className="flex flex-col items-end gap-1">
                  <StatusIndicator label="STATUS: AVAILABLE" tone="emerald" />
                  <p className="font-mono text-[10px] tabular-nums tracking-[0.16em] text-fg/85">
                    LOCAL {clock}
                  </p>
                  <button
                    type="button"
                    onClick={() => setHudVisible(false)}
                    className="pointer-events-auto font-mono text-[10px] uppercase tracking-[0.16em] text-muted/90 transition-colors hover:text-emerald-300"
                  >
                    [HIDE HUD]
                  </button>
                </div>
              </HudPanel>
            </div>
          )}

          {hudVisible && (
            <div key="hud-bottom-left" className="fixed bottom-16 left-4 hidden xl:block">
              <HudPanel delay={0.18} direction="up">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em]">
                    <span className="text-muted">SEC //</span>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={currentSection.code}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="text-emerald-300"
                      >
                        {currentSection.code} {currentSection.name}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted/90">
                    NODE: MNL-PH // 14.70N 121.06E
                  </p>
                </div>
              </HudPanel>
            </div>
          )}

          {hudVisible && (
            <div key="hud-bottom-right" className="fixed bottom-4 right-4 hidden xl:block">
              <HudPanel delay={0.24} direction="up">
                <div className="flex flex-col items-end gap-1.5">
                  <div className="flex items-center gap-3 font-mono text-[10px] tabular-nums tracking-[0.14em] text-muted">
                    <span>
                      XY {pad(coords.x, 4)}:{pad(coords.y, 4)}
                    </span>
                    <span className="text-emerald-300">
                      DEPTH {pad(scrollPercent)}%
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-1 w-24 overflow-hidden bg-line/70"
                  >
                    <div
                      className="h-full bg-emerald-400/80 transition-[width] duration-150 ease-out"
                      style={{ width: `${scrollPercent}%` }}
                    />
                  </div>
                </div>
              </HudPanel>
            </div>
          )}
        </AnimatePresence>

        {/* Compact mobile/tablet badge + desktop restore trigger when hidden */}
        <div
          className={`fixed bottom-3 right-3 ${
            hudVisible ? "xl:hidden" : ""
          }`}
        >
          <button
            type="button"
            onClick={() => setHudVisible((prev) => !prev)}
            aria-label={hudVisible ? "Hide HUD telemetry" : "Show HUD telemetry"}
            className="pointer-events-auto flex items-center gap-2 border border-line/80 bg-canvas/85 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted backdrop-blur-sm transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
          >
            <StatusIndicator
              label={hudVisible ? "SYS: ONLINE" : "HUD: OFF"}
              tone={hudVisible ? "emerald" : "muted"}
              pulse={hudVisible}
            />
          </button>
        </div>
      </aside>
    </MotionConfig>
  );
}
