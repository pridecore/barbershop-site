"use client";
import { useEffect, useRef } from "react";

export default function Footer() {
  const t = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = t.current!;
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    let tx = 50, ty = 50, x = 50, y = 50, raf = 0, on = false;
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width) * 100; ty = ((e.clientY - r.top) / r.height) * 100; };
    const loop = () => { if (on) { x += (tx - x) * 0.1; y += (ty - y) * 0.1; el.style.setProperty("--gx", `${x}%`); el.style.setProperty("--gy", `${y}%`); } raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
    io.observe(el); addEventListener("pointermove", move, { passive: true }); raf = requestAnimationFrame(loop);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return (
    <footer className="relative overflow-hidden px-4 pb-10 pt-24 md:px-10" aria-label="Підвал">
      <p ref={t} className="select-none whitespace-nowrap text-center font-display font-black uppercase leading-[.85] tracking-[-0.05em]" style={{ fontSize: "11.3vw", ["--gx" as string]: "50%", ["--gy" as string]: "50%", backgroundImage: "radial-gradient(circle 22vw at var(--gx) var(--gy), #fff 0%, rgba(255,255,255,0) 60%), linear-gradient(180deg,#F5F6F8 0%,#8A8F98 48%,#F5F6F8 52%,#4d5057 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>Blade Club</p>
      <div className="mt-20 grid gap-10 text-center md:grid-cols-3">
        {[["Режисер стрижок", "Артем"], ["Оператор гоління", "Марко"], ["Музика", "Тиша й один вінілловий кліп"]].map(([a, b]) => (
          <p key={a}><span className="tc block">{a}</span><span className="mt-1 block text-lg">{b}</span></p>
        ))}
      </div>
      <p className="tc mt-16 text-center">© {new Date().getFullYear()} Blade Club · Київ · Всі права на лезо збережено</p>
    </footer>
  );
}
