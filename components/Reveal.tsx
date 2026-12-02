"use client";

import { useEffect, useRef, useState } from "react";

type RevealVariant = "up" | "left" | "right" | "scale";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
  once?: boolean;
};

const HIDDEN_STATES: Record<RevealVariant, string> = {
  up: "motion-safe:translate-y-10 motion-safe:opacity-0",
  left: "motion-safe:-translate-x-10 motion-safe:opacity-0",
  right: "motion-safe:translate-x-10 motion-safe:opacity-0",
  scale:
    "motion-safe:translate-y-6 motion-safe:scale-[0.92] motion-safe:opacity-0",
};

export default function Reveal({
  children,
  className,
  delay = 0,
  variant = "up",
  once = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setShown(false);
        }
      },
      { threshold: 0.14 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      data-reveal
      style={{ transitionDelay: shown ? `${delay}ms` : undefined }}
      className={`transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        shown
          ? "translate-x-0 translate-y-0 scale-100 opacity-100"
          : HIDDEN_STATES[variant]
      } ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
