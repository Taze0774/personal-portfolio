"use client";

import { useEffect, useRef } from "react";

type TriangleVariant = "outline" | "filled" | "gradient" | "glow" | "solid";
type Layer = "far" | "mid" | "near";

type Triangle = {
  variant: TriangleVariant;
  top: string;
  left?: string;
  right?: string;
  size: number;
  rotate: number;
  className?: string;
};

const triangles: Triangle[] = [
  { variant: "outline", top: "2%", left: "4%", size: 120, rotate: 12 },
  { variant: "filled", top: "5%", right: "8%", size: 64, rotate: -8 },
  {
    variant: "gradient",
    top: "8%",
    right: "12%",
    size: 180,
    rotate: 20,
    className: "hidden sm:block",
  },
  { variant: "outline", top: "14%", left: "12%", size: 56, rotate: -22 },
  {
    variant: "glow",
    top: "18%",
    right: "-2%",
    size: 220,
    rotate: 12,
    className: "hidden md:block",
  },
  { variant: "gradient", top: "26%", left: "2%", size: 120, rotate: -14 },
  {
    variant: "outline",
    top: "34%",
    right: "4%",
    size: 200,
    rotate: 18,
    className: "hidden sm:block",
  },
  { variant: "filled", top: "40%", left: "48%", size: 72, rotate: 30 },
  {
    variant: "glow",
    top: "47%",
    left: "-4%",
    size: 160,
    rotate: -10,
    className: "hidden md:block",
  },
  { variant: "outline", top: "54%", right: "14%", size: 96, rotate: -26 },
  {
    variant: "gradient",
    top: "60%",
    right: "6%",
    size: 240,
    rotate: 8,
    className: "hidden sm:block",
  },
  { variant: "filled", top: "66%", left: "6%", size: 48, rotate: 14 },
  {
    variant: "outline",
    top: "74%",
    left: "40%",
    size: 140,
    rotate: -18,
    className: "hidden md:block",
  },
  {
    variant: "glow",
    top: "80%",
    right: "6%",
    size: 200,
    rotate: 24,
    className: "hidden sm:block",
  },
  { variant: "gradient", top: "88%", left: "12%", size: 90, rotate: 10 },
  { variant: "filled", top: "94%", right: "30%", size: 60, rotate: -12 },

  // Small solid dark-red accents
  { variant: "solid", top: "3%", left: "26%", size: 22, rotate: 18 },
  { variant: "solid", top: "7%", right: "30%", size: 30, rotate: -24 },
  { variant: "solid", top: "11%", left: "58%", size: 18, rotate: 42 },
  { variant: "solid", top: "16%", right: "18%", size: 26, rotate: 12 },
  { variant: "solid", top: "22%", left: "22%", size: 34, rotate: -36 },
  { variant: "solid", top: "29%", right: "42%", size: 20, rotate: 28 },
  { variant: "solid", top: "36%", left: "70%", size: 28, rotate: -14 },
  { variant: "solid", top: "43%", left: "16%", size: 24, rotate: 52 },
  { variant: "solid", top: "51%", right: "26%", size: 32, rotate: -40 },
  { variant: "solid", top: "58%", left: "34%", size: 18, rotate: 16 },
  { variant: "solid", top: "64%", right: "52%", size: 26, rotate: -22 },
  { variant: "solid", top: "70%", left: "62%", size: 22, rotate: 38 },
  { variant: "solid", top: "77%", right: "12%", size: 34, rotate: 8 },
  { variant: "solid", top: "84%", left: "28%", size: 20, rotate: -30 },
  { variant: "solid", top: "91%", right: "44%", size: 28, rotate: 24 },
  { variant: "solid", top: "96%", left: "68%", size: 24, rotate: -18 },
];

const layerOf: Record<TriangleVariant, Layer> = {
  outline: "far",
  gradient: "far",
  filled: "mid",
  glow: "near",
  solid: "near",
};

const LAYERS: Layer[] = ["far", "mid", "near"];

const layerItems = LAYERS.map((layer) => ({
  layer,
  items: triangles
    .map((triangle, index) => ({ triangle, index }))
    .filter(({ triangle }) => layerOf[triangle.variant] === layer),
}));

const TRAVEL = { aura: 45, far: 60, mid: 100, near: 150 } as const;
const SCALE: Record<Layer, number> = { far: 1, mid: 1, near: 1.03 };
const EASE = 0.12;

function TriangleShape({
  variant,
  id,
}: {
  variant: TriangleVariant;
  id: string;
}) {
  const points = "50 4 96 92 4 92";

  return (
    <svg viewBox="0 0 100 104" className="size-full" aria-hidden="true">
      {variant === "gradient" && (
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      <polygon
        points={points}
        fill={
          variant === "outline"
            ? "none"
            : variant === "gradient"
              ? `url(#${id})`
              : variant === "solid"
                ? "#065F46"
                : "#10B981"
        }
        fillOpacity={
          variant === "outline"
            ? 0
            : variant === "glow"
              ? 0.12
              : variant === "solid"
                ? 0.22
                : 0.05
        }
        stroke={variant === "outline" ? "#3A424E" : "none"}
        strokeWidth={variant === "outline" ? 1.2 : 0}
        strokeLinejoin="round"
        style={
          variant === "glow"
            ? { filter: "blur(18px)" }
            : undefined
        }
      />
    </svg>
  );
}

export default function BackgroundDesign() {
  const rootRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Record<Layer, HTMLDivElement | null>>({
    far: null,
    mid: null,
    near: null,
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;

    const aura = auraRef.current;
    const layers = layerRefs.current;

    const current = { aura: 0, far: 0, mid: 0, near: 0 };
    const keys = Object.keys(TRAVEL) as (keyof typeof TRAVEL)[];
    let target = 0;
    let frame: number | null = null;
    let active = false;
    let initialized = false;

    const apply = () => {
      if (aura) {
        aura.style.transform = `translate3d(0, ${current.aura.toFixed(1)}px, 0)`;
      }
      for (const layer of LAYERS) {
        const el = layers[layer];
        if (el) {
          el.style.transform = `translate3d(0, ${current[layer].toFixed(1)}px, 0) scale(${SCALE[layer]})`;
        }
      }
    };

    const tick = () => {
      frame = null;
      let moving = false;

      for (const key of keys) {
        const goal = target * TRAVEL[key];
        const delta = goal - current[key];

        if (Math.abs(delta) > 0.1) {
          current[key] += delta * EASE;
          moving = true;
        } else {
          current[key] = goal;
        }
      }

      apply();
      if (moving) frame = requestAnimationFrame(tick);
    };

    const updateTarget = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const onScroll = () => {
      if (!active) return;
      updateTarget();

      if (!initialized) {
        initialized = true;
        for (const key of keys) current[key] = target * TRAVEL[key];
        apply();
        return;
      }

      if (frame === null) frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;

      if (active) {
        onScroll();
      } else {
        initialized = false;
        if (frame !== null) {
          cancelAnimationFrame(frame);
          frame = null;
        }
      }
    });
    observer.observe(root);

    window.addEventListener("scroll", onScroll, { passive: true });
    active = true;
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      if (aura) aura.style.transform = "";
      for (const layer of LAYERS) {
        const el = layers[layer];
        if (el) el.style.transform = "";
      }
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Wavy crimson aura */}
      <div ref={auraRef} className="absolute inset-0 will-change-transform">
        <div className="absolute -left-1/4 top-[6%] size-[42rem] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.16),transparent_70%)] blur-2xl md:blur-3xl motion-safe:md:animate-aura-a" />
        <div className="absolute -right-1/4 top-[24%] size-[38rem] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.13),transparent_70%)] blur-2xl md:blur-3xl motion-safe:md:animate-aura-b" />
        <div className="absolute -left-1/3 top-[48%] size-[40rem] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14),transparent_70%)] blur-2xl md:blur-3xl motion-safe:md:animate-aura-b" />
        <div className="absolute -right-1/3 top-[72%] size-[44rem] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.15),transparent_70%)] blur-2xl md:blur-3xl motion-safe:md:animate-aura-a" />
        <div className="absolute left-1/4 top-[90%] size-[36rem] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.12),transparent_70%)] blur-2xl md:blur-3xl motion-safe:md:animate-aura-a" />
      </div>

      {/* Depth-sorted triangles */}
      {layerItems.map(({ layer, items }) => (
        <div
          key={layer}
          ref={(el) => {
            layerRefs.current[layer] = el;
          }}
          className={`absolute inset-0 will-change-transform ${
            layer === "far" ? "opacity-80" : ""
          }`}
        >
          <ul>
            {items.map(({ triangle, index }) => {
              const id = `triangle-gradient-${index}`;

              return (
                <li
                  key={id}
                  className={`absolute ${triangle.className ?? ""}`}
                  style={{
                    top: triangle.top,
                    left: triangle.left,
                    right: triangle.right,
                    width: triangle.size,
                    height: triangle.size,
                    transform: `rotate(${triangle.rotate}deg)`,
                  }}
                >
                  <TriangleShape variant={triangle.variant} id={id} />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
