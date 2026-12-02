"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";

type CursorMode =
  | "default"
  | "link"
  | "button"
  | "view"
  | "external"
  | "text";

const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]):not([type="color"]), textarea, [contenteditable="true"], [contenteditable=""]';

function isExternalAnchor(anchor: HTMLAnchorElement): boolean {
  const href = anchor.getAttribute("href") ?? "";
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return false;
  }
  if (anchor.target === "_blank") return true;
  try {
    const url = new URL(anchor.href, window.location.href);
    return url.origin !== window.location.origin;
  } catch {
    return false;
  }
}

function resolveCursorMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return "default";

  if (target.closest(TEXT_INPUT_SELECTOR)) {
    return "text";
  }

  const buttonEl = target.closest(
    'button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]'
  );
  if (buttonEl && buttonEl.getAttribute("data-cursor") !== "default") {
    return "button";
  }

  const anchor = target.closest("a[href]");
  if (anchor instanceof HTMLAnchorElement) {
    return isExternalAnchor(anchor) ? "external" : "link";
  }

  if (target.closest('article[id^="project-"], [data-cursor="view"]')) {
    return "view";
  }

  return "default";
}

const RING_SPRING = { stiffness: 320, damping: 28, mass: 0.45 };
const DOT_SPRING = { stiffness: 950, damping: 42, mass: 0.12 };

/** Futuristic Terminal / HUD custom cursor for desktop fine-pointer devices. */
export default function HudCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [isPressed, setIsPressed] = useState(false);

  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>("default");
  const selectingTextRef = useRef(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const dotX = useSpring(rawX, DOT_SPRING);
  const dotY = useSpring(rawY, DOT_SPRING);
  const ringX = useSpring(rawX, RING_SPRING);
  const ringY = useSpring(rawY, RING_SPRING);

  useEffect(() => {
    const pointerMq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const desktopMq = window.matchMedia("(min-width: 768px)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      const active =
        pointerMq.matches && desktopMq.matches && !motionMq.matches;
      setEnabled(active);
      if (!active) {
        visibleRef.current = false;
        setVisible(false);
      }
    };

    updateEnabled();
    pointerMq.addEventListener("change", updateEnabled);
    desktopMq.addEventListener("change", updateEnabled);
    motionMq.addEventListener("change", updateEnabled);

    return () => {
      pointerMq.removeEventListener("change", updateEnabled);
      desktopMq.removeEventListener("change", updateEnabled);
      motionMq.removeEventListener("change", updateEnabled);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove("hud-cursor-active", "hud-cursor-text");
      return;
    }

    root.classList.add("hud-cursor-active");

    const setCursorMode = (next: CursorMode) => {
      if (modeRef.current === next) return;
      modeRef.current = next;
      setMode(next);
      root.classList.toggle("hud-cursor-text", next === "text");
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;

      rawX.set(e.clientX);
      rawY.set(e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      if (selectingTextRef.current) {
        setCursorMode("text");
        return;
      }

      setCursorMode(resolveCursorMode(e.target));
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setIsPressed(true);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setIsPressed(false);
      selectingTextRef.current = false;
      setCursorMode(resolveCursorMode(e.target));
    };

    const handleSelectionChange = () => {
      const sel = window.getSelection();
      const hasRange = Boolean(sel && sel.type === "Range" && sel.toString().length > 0);
      selectingTextRef.current = hasRange;
      if (hasRange) {
        setCursorMode("text");
      } else if (modeRef.current === "text") {
        setCursorMode("default");
      }
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      setIsPressed(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("selectionchange", handleSelectionChange);
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      root.classList.remove("hud-cursor-active", "hud-cursor-text");
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave
      );
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const isTextMode = mode === "text";
  const isHidden = !visible || isTextMode;

  const ringSize =
    mode === "link"
      ? 44
      : mode === "button"
        ? 36
        : mode === "view" || mode === "external"
          ? 52
          : 30;

  const ringScale = isPressed ? 0.8 : 1;
  const dotScale = isPressed ? 0.65 : mode === "button" ? 1.25 : 1;
  const bracketOffset =
    mode === "button" ? -2 : mode === "link" ? -6 : mode === "view" || mode === "external" ? -7 : -4;
  const labelText =
    mode === "view" ? "VIEW" : mode === "external" ? "OPEN ↗" : null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200] overflow-hidden"
    >
      {/* Trailing outer HUD ring + corner targeting brackets */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{ opacity: isHidden ? 0 : 1 }}
        transition={{ duration: 0.14 }}
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2"
      >
        <motion.div
          animate={{
            width: ringSize,
            height: ringSize,
            scale: ringScale,
            rotate: mode === "button" ? 45 : 0,
            borderColor:
              mode === "default"
                ? "rgba(16, 185, 129, 0.45)"
                : "rgba(52, 211, 153, 0.85)",
          }}
          transition={{
            type: "spring",
            stiffness: 420,
            damping: 30,
            mass: 0.4,
          }}
          className="relative rounded-full border bg-accent/[0.03]"
        >
          {/* Subtle corner targeting brackets */}
          <motion.span
            animate={{ top: bracketOffset, left: bracketOffset }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute size-1.5 border-l border-t border-accent-text/80"
          />
          <motion.span
            animate={{ top: bracketOffset, right: bracketOffset }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute size-1.5 border-r border-t border-accent-text/80"
          />
          <motion.span
            animate={{ bottom: bracketOffset, left: bracketOffset }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute size-1.5 border-b border-l border-accent-text/80"
          />
          <motion.span
            animate={{ bottom: bracketOffset, right: bracketOffset }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute size-1.5 border-b border-r border-accent-text/80"
          />

          {/* Targeting crosshairs for buttons */}
          <AnimatePresence>
            {mode === "button" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.14 }}
                className="absolute inset-0"
              >
                <span className="absolute left-1/2 -top-1.5 h-2 w-px -translate-x-1/2 bg-accent-text" />
                <span className="absolute left-1/2 -bottom-1.5 h-2 w-px -translate-x-1/2 bg-accent-text" />
                <span className="absolute -left-1.5 top-1/2 h-px w-2 -translate-y-1/2 bg-accent-text" />
                <span className="absolute -right-1.5 top-1/2 h-px w-2 -translate-y-1/2 bg-accent-text" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* HUD Action Label (VIEW / OPEN ↗) */}
        <AnimatePresence>
          {labelText && (
            <motion.div
              key={labelText}
              initial={{ opacity: 0, y: 4, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.92 }}
              transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap border border-accent/50 bg-canvas/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-text shadow-[0_0_14px_rgba(16,185,129,0.25)] backdrop-blur-sm"
            >
              {labelText}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Central glowing dot */}
      <motion.div
        style={{ x: dotX, y: dotY }}
        animate={{
          opacity: isHidden ? 0 : 1,
          scale: dotScale,
        }}
        transition={{ duration: 0.12 }}
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2"
      >
        <span className="block size-1.5 rounded-full bg-accent-text shadow-[0_0_10px_rgba(16,185,129,0.9),0_0_20px_rgba(52,211,153,0.45)]" />
      </motion.div>
    </div>
  );
}
