"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Slice from "./Slice";
import Timecode from "./Timecode";
import ToolsField from "./ToolsField";
import { presetBooking } from "../lib/bookingStore";

export default function Club() {
  const num = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = num.current!, fmt = (n: number) => new Intl.NumberFormat("uk-UA").format(Math.round(n));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(12480); return; }
    const o = { v: 0 };
    const st = ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => gsap.to(o, { v: 12480, duration: 2.4, ease: "power3.out", onUpdate: () => { el.textContent = fmt(o.v); } }) });
    return () => st.kill();
  }, []);
  return (
    <section id="club" className="relative overflow-hidden px-4 pb-32 pt-40 md:px-10" aria-labelledby="club-h">
      <Timecode t="00:04:02" label="Сцена 06 — Клуб" />
      <ToolsField className="hidden md:block" tools={[{ tool: "pomade", x: "84%", y: "6%", size: 150, depth: 0.7, rot: -10 }, { tool: "razor", x: "62%", y: "14%", size: 200, depth: 0.4, rot: 18 }]} />
      <Slice lines={["Клуб"]} className="h-section mb-10" />
      <h2 id="club-h" className="sr-only">Програма лояльності</h2>
      <p className="mono relative text-[clamp(48px,11vw,190px)] font-medium leading-none tracking-tight"><span ref={num}>12 480</span></p>
      <p className="tc relative mt-3">стрижок зроблено з першого дня</p>

      <div className="relative mt-20 grid gap-10 md:grid-cols-2">
        <div>
          <h3 className="mb-6 font-display text-2xl font-black uppercase">Кожна шоста — з мінусом 50%</h3>
          <ol className="grid grid-cols-6 gap-1.5" aria-label="Картка клубу: шість візитів">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <li key={n} className={`perf-card relative grid aspect-[3/4] place-items-center border text-sm ${n === 6 ? "border-lime bg-lime text-black" : "border-steel"}`}>
                <span className="mono">{n === 6 ? "−50%" : n}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 max-w-md text-mute">Картка живе в Telegram-боті та на касі. Рахуємо за номером телефону — нічого не губиться.</p>
        </div>
        <div className="border border-steel p-8">
          <h3 className="mb-3 font-display text-2xl font-black uppercase">Подарунковий сертифікат</h3>
          <p className="max-w-sm text-mute">На номінал від 800 ₴ або на конкретну послугу. Електронний — за хвилину, у тебе на пошті.</p>
          <button onClick={() => presetBooking({})} className="btn-ghost mt-6">Замовити сертифікат</button>
        </div>
      </div>
    </section>
  );
}
