"use client";
import { useEffect, useRef, type ElementType } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reduced, whenReady } from "../lib/ready";

/**
 * Заголовок, що "розрізається": кожен рядок = дві копії тексту з діагональним клипом.
 * Поява: половинки злітаються. Hover: швидкий рух курсора проводить розріз по траєкторії.
 */
export default function Slice({ lines, as: Tag = "h2", className = "", accent }: { lines: string[]; as?: ElementType; className?: string; accent?: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current!;
    const parts = [...root.querySelectorAll<HTMLElement>(".slice")];
    if (reduced()) return;
    gsap.registerPlugin(ScrollTrigger);
    let cancelled = false, st: ScrollTrigger | undefined;
    gsap.set(root.querySelectorAll(".slice-a"), { xPercent: -8, opacity: 0 });
    gsap.set(root.querySelectorAll(".slice-b"), { xPercent: 8, opacity: 0 });
    whenReady().then(() => {
      if (cancelled) return;
      st = ScrollTrigger.create({
        trigger: root, start: "top 88%", once: true,
        onEnter: () => parts.forEach((p, i) => {
          gsap.to(p.querySelector(".slice-a"), { xPercent: 0, opacity: 1, duration: 1.1, ease: "expo.out", delay: i * 0.12 });
          gsap.to(p.querySelector(".slice-b"), { xPercent: 0, opacity: 1, duration: 1.1, ease: "expo.out", delay: i * 0.12 + 0.06 });
        }),
      });
    });

    let lx = 0, ly = 0, lt = 0;
    const busy = new WeakSet<Element>();
    const onMove = (e: PointerEvent) => {
      const now = performance.now(), dt = now - lt || 16;
      const vx = (e.clientX - lx) / dt, vy = (e.clientY - ly) / dt;
      lx = e.clientX; ly = e.clientY; lt = now;
      if (Math.hypot(vx, vy) < 1.8) return;
      const line = (e.target as HTMLElement).closest<HTMLElement>(".slice");
      if (!line || busy.has(line)) return;
      busy.add(line);
      const r = line.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      const slope = Math.max(-1.2, Math.min(1.2, vy / (Math.abs(vx) < 0.05 ? 0.05 * Math.sign(vx || 1) : vx)));
      line.style.setProperty("--yl", `${py - slope * px}px`);
      line.style.setProperty("--yr", `${py + slope * (r.width - px)}px`);
      const len = Math.hypot(slope, 1), nx = (slope / len) * 7, ny = (-1 / len) * 7;
      const a = line.querySelector(".slice-a"), b = line.querySelector(".slice-b");
      gsap.fromTo(a, { x: nx, y: ny }, { x: 0, y: 0, duration: 1.2, ease: "elastic.out(1,0.35)" });
      gsap.fromTo(b, { x: -nx, y: -ny }, { x: 0, y: 0, duration: 1.2, ease: "elastic.out(1,0.35)", onComplete: () => busy.delete(line) });
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    return () => { cancelled = true; st?.kill(); root.removeEventListener("pointermove", onMove); };
  }, []);

  return (
    <Tag ref={ref} className={`h-display ${className}`} aria-label={lines.join(" ")}>
      {lines.map((l, i) => (
        <span key={l} className={`slice${i === accent ? " is-accent" : ""}`} aria-hidden>
          <span className="slice-a">{l}</span>
          <span className="slice-b">{l}</span>
        </span>
      ))}
    </Tag>
  );
}
