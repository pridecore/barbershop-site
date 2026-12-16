"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Slice from "./Slice";
import Magnetic from "./Magnetic";
import LiquidImage from "./LiquidImage";
import Timecode from "./Timecode";
import { masterSrc, type Master } from "../lib/data";
import { presetBooking } from "../lib/bookingStore";

export default function Masters({ masters }: { masters: Master[] }) {
  const sec = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null);
  const n = masters.length;

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.to(track.current, { xPercent: -100 * (n - 1) / n, ease: "none", scrollTrigger: { trigger: sec.current, pin: true, scrub: 0.6, invalidateOnRefresh: true, end: () => `+=${innerWidth * (n - 1)}` } });
    });
    return () => mm.revert();
  }, [n]);

  // Прожектор: курсор = промінь світла, що висвітлює cutout-фігури
  useEffect(() => {
    const frames = [...sec.current!.querySelectorAll<HTMLElement>("[data-frame]")];
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    let mx = innerWidth / 2, my = innerHeight / 2, raf = 0;
    const cur = new Map<HTMLElement, [number, number]>();
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const loop = () => {
      for (const f of frames) {
        const r = f.getBoundingClientRect();
        if (r.right < 0 || r.left > innerWidth) continue;
        const c = cur.get(f) ?? [mx - r.left, my - r.top];
        c[0] += (mx - r.left - c[0]) * 0.16; c[1] += (my - r.top - c[1]) * 0.16; cur.set(f, c);
        f.style.setProperty("--mx", `${c[0]}px`); f.style.setProperty("--my", `${c[1]}px`);
      }
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);

  return (
    <section ref={sec} id="masters" className="relative overflow-hidden bg-black" aria-labelledby="masters-h" style={{ ["--n" as string]: n }}>
      <h2 id="masters-h" className="sr-only">Майстри</h2>
      <div ref={track} className="flex flex-col motion-safe:md:w-[calc(var(--n)*100vw)] motion-safe:md:flex-row">
        {masters.map((m, i) => (
          <article key={m.id} data-frame className="relative min-h-[100svh] w-full overflow-hidden md:w-screen motion-safe:md:h-screen motion-safe:md:shrink-0" style={{ ["--mx" as string]: "50%", ["--my" as string]: "40%" }}>
            <Timecode t={`00:01:${String(24 + i * 6).padStart(2, "0")}`} label={`Сцена 03 — Майстри ${i + 1}/${n}`} />
            {i === 0 && <div className="absolute left-4 top-24 z-10 md:left-auto md:right-10 md:top-24"><Slice lines={["Майстри"]} className="!text-[clamp(28px,4vw,56px)]" /></div>}
            <div className="outline-text pointer-events-none absolute inset-x-0 bottom-[8%] select-none whitespace-nowrap text-center font-display text-[18vw] font-black uppercase leading-none" aria-hidden>{m.name.split(" ")[0]}</div>

            <div className="absolute inset-y-0 left-0 w-full md:w-[58%]">
              <img src={masterSrc(m.id)} alt="" aria-hidden className="dim-layer absolute bottom-0 left-1/2 h-[88%] w-auto max-w-none -translate-x-1/2 object-contain opacity-[.13] md:h-[92%]" loading="lazy" />
              <div className="lit-layer absolute inset-0 opacity-50 md:opacity-100" style={{ WebkitMaskImage: "radial-gradient(circle 320px at var(--mx) var(--my), #000 0%, rgba(0,0,0,.6) 45%, transparent 100%)", maskImage: "radial-gradient(circle 320px at var(--mx) var(--my), #000 0%, rgba(0,0,0,.6) 45%, transparent 100%)" }}>
                <img src={masterSrc(m.id)} alt={`${m.name}, ${m.role}`} width={800} height={1000} className="absolute bottom-0 left-1/2 h-[88%] w-auto max-w-none -translate-x-1/2 object-contain md:h-[92%]" loading="lazy" />
              </div>
            </div>

            <div className="relative z-10 flex min-h-[100svh] flex-col justify-end gap-6 p-4 pb-12 md:absolute md:inset-y-0 md:right-0 md:w-[42%] md:justify-center md:p-10 md:pr-16 [&>*]:shrink-0 md:gap-4">
              <p className="mono text-xs text-mute">Майстер {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</p>
              <h3 className="font-display text-[clamp(32px,4.4vw,72px)] font-black uppercase leading-[.95] tracking-tight">{m.name}</h3>
              <p className="text-xl text-bone/90">{m.role}</p>
              <p className="max-w-sm text-mute">{m.bio}</p>
              <p className="mono text-sm"><span aria-hidden>★</span> {m.rating.toFixed(1)} <span className="text-mute">· {m.reviews} відгуків</span></p>
              <LiquidImage a={`/images/works/work-${m.work}-before.webp`} b={`/images/works/work-${m.work}-after.webp`} alt={`Робота майстра ${m.name}`} className="hidden aspect-[4/3] w-full max-w-xs rounded-3xl [mask-image:radial-gradient(ellipse_80%_85%_at_50%_45%,#000_50%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_80%_85%_at_50%_45%,#000_50%,transparent_100%)] [@media(min-width:768px)_and_(min-height:780px)]:block" />
              <Magnetic><button onClick={() => presetBooking({ masterId: m.id })} data-cursor="book" className="btn-lime">Записатися до {m.dative}</button></Magnetic>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
