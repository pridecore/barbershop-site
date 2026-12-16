"use client";
import { useRef } from "react";

export default function BeforeAfter({ before, after, alt, className = "" }: { before: string; after: string; alt: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const set = (p: number) => {
    p = Math.max(2, Math.min(98, p));
    box.current!.style.setProperty("--pos", `${p}%`);
    handle.current!.setAttribute("aria-valuenow", String(Math.round(p)));
  };
  const fromEvent = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  return (
    <div
      ref={box}
      className={`relative select-none overflow-hidden bg-steel touch-pan-y ${className}`}
      style={{ ["--pos" as string]: "50%" }}
      data-cursor="drag"
      onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); fromEvent(e); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) fromEvent(e); }}
    >
      <img src={before} alt={`${alt} — до`} className="absolute inset-0 h-full w-full object-cover" draggable={false} loading="lazy" decoding="async" />
      <img src={after} alt={`${alt} — після`} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: "inset(0 0 0 var(--pos))" }} draggable={false} loading="lazy" decoding="async" />
      <span className="tc pointer-events-none absolute left-3 top-3 bg-black/60 px-2 py-1">до</span>
      <span className="tc pointer-events-none absolute right-3 top-3 bg-black/60 px-2 py-1 text-bone">після</span>
      <div
        ref={handle} role="slider" tabIndex={0} aria-label={`Порівняння до і після: ${alt}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={50}
        onKeyDown={(e) => { const cur = parseFloat(box.current!.style.getPropertyValue("--pos")) || 50; if (e.key === "ArrowLeft") set(cur - 5); if (e.key === "ArrowRight") set(cur + 5); }}
        className="absolute bottom-0 top-0 w-10 -translate-x-1/2 outline-none focus-visible:[&>i]:bg-lime"
        style={{ left: "var(--pos)" }}
      >
        <i className="absolute inset-y-0 left-1/2 w-px bg-bone shadow-[0_0_12px_rgba(255,255,255,.6)]" />
        <b className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-bone bg-black/70 font-mono text-xs">⇆</b>
      </div>
    </div>
  );
}
