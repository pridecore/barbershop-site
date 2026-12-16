"use client";
import { useEffect, useRef } from "react";

const LABELS: Record<string, string> = { view: "Дивитись", book: "Запис", drag: "Тягни" };

export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current!;
    document.documentElement.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY; el.classList.add("on");
      const mode = (e.target as HTMLElement).closest?.<HTMLElement>("[data-cursor]")?.dataset.cursor || "default";
      if (el.dataset.mode !== mode) { el.dataset.mode = mode; label.current!.textContent = LABELS[mode] ?? ""; }
    };
    const leave = () => el.classList.remove("on");
    const loop = () => { cx += (x - cx) * 0.25; cy += (y - cy) * 0.25; el.style.transform = `translate3d(${cx}px,${cy}px,0)`; raf = requestAnimationFrame(loop); };
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); document.documentElement.classList.remove("has-cursor"); };
  }, []);
  return (
    <div ref={root} className="cursor" data-mode="default" aria-hidden>
      <i className="ch" /><i className="cv" /><b><span ref={label} /></b>
    </div>
  );
}
