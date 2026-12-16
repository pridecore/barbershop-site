"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

function snip() {
  try {
    const ctx = new AudioContext();
    const click = (at: number) => {
      const len = ctx.sampleRate * 0.05, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
      const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
      hp.type = "highpass"; hp.frequency.value = 3200; g.gain.value = 0.5;
      src.buffer = buf; src.connect(hp); hp.connect(g); g.connect(ctx.destination); src.start(ctx.currentTime + at);
    };
    click(0); click(0.11);
  } catch { /* звук — опція */ }
}

const finish = () => { window.__ready = true; document.documentElement.classList.remove("is-loading"); window.dispatchEvent(new Event("preloader:done")); };

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null), tc = useRef<HTMLSpanElement>(null), line = useRef<HTMLDivElement>(null);
  const [sound, setSound] = useState(false);
  const soundRef = useRef(false);
  soundRef.current = sound;

  useEffect(() => {
    const el = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.remove(); finish(); return; }
    const t = { v: 0 };
    const tl = gsap.timeline({ onComplete: () => { el.remove(); } });
    tl.to(t, { v: 2, duration: 2, ease: "power1.inOut", onUpdate: () => {
      const s = Math.floor(t.v), f = Math.floor((t.v % 1) * 24);
      if (tc.current) tc.current.textContent = `00:00:0${s}:${String(f).padStart(2, "0")}`;
    } }, 0)
      .to(line.current, { scaleX: 1, duration: 2, ease: "power1.inOut" }, 0)
      .add(() => { if (soundRef.current) snip(); }, 2.0)
      .to(el.querySelectorAll("[data-fade]"), { opacity: 0, duration: 0.25 }, 2.1)
      .add(finish, 2.3)
      .to(el.querySelector("[data-top]"), { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 2.3)
      .to(el.querySelector("[data-bot]"), { yPercent: 100, duration: 1.1, ease: "expo.inOut" }, 2.3);
    return () => { tl.kill(); };
  }, []);

  return (
    <div ref={root} id="preloader" className="fixed inset-0 z-[9000]" role="status" aria-label="Завантаження">
      <div data-top className="absolute inset-x-0 top-0 h-1/2 bg-black" />
      <div data-bot className="absolute inset-x-0 bottom-0 h-1/2 bg-black" />
      <div data-fade className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <span ref={tc} className="mono block text-5xl font-medium tracking-widest md:text-7xl">00:00:00:00</span>
          <div className="mx-auto mt-6 h-px w-48 bg-steel md:w-72"><div ref={line} className="h-full origin-left scale-x-0 bg-bone" /></div>
          <p className="tc mt-4">Blade Club · сцена 01</p>
        </div>
      </div>
      <button data-fade onClick={() => setSound((s) => !s)} aria-pressed={sound} className="tc absolute bottom-6 right-6 z-10 min-h-11 rounded border border-steel px-3 hover:border-bone">
        Звук: {sound ? "увімк" : "вимк"}
      </button>
    </div>
  );
}
