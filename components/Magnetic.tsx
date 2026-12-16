"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/** Притягує дочірній елемент до курсора, відпускає з пружним поверненням. */
export default function Magnetic({ children, strength = 0.35, className = "" }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 1, ease: "elastic.out(1,0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 1, ease: "elastic.out(1,0.4)" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9) { xTo(dx * strength); yTo(dy * strength); } else { xTo(0); yTo(0); }
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [strength]);
  return <div ref={ref} className={`inline-block ${className}`}>{children}</div>;
}
