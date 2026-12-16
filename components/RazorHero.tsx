"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const SRC = "/images/razor-hero.webp";

/**
 * Головна бритва hero: фото-cutout + 3D-нахил за курсором, повільне "дихання",
 * хромований відблиск, що пробігає лезом, і відліт угору при скролі.
 * Три вкладені шари, щоб трансформації не конфліктували: scroll → pointer → float.
 */
export default function RazorHero() {
  const scroll = useRef<HTMLDivElement>(null), tilt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const el = tilt.current!;
    gsap.set(el, { transformPerspective: 1400 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 1, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 1, ease: "power3.out" });
    const tx = gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      ry(x * 16); rx(-y * 10); tx(x * -30);
    };
    addEventListener("pointermove", move, { passive: true });
    const ctx = gsap.context(() => {
      gsap.to(scroll.current, { yPercent: -14, rotation: 7, ease: "none", scrollTrigger: { trigger: scroll.current!.closest("section"), start: "top top", end: "bottom top", scrub: 0.6 } });
    });
    return () => { removeEventListener("pointermove", move); ctx.revert(); };
  }, []);

  return (
    <div ref={scroll} className="pointer-events-none absolute right-[-22%] top-[6%] aspect-square w-[104%] will-change-transform md:right-[-1%] md:top-[5%] md:w-[52%] md:max-w-[900px]" aria-hidden>
      {/* холодне "ключове" світло за предметом */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,rgba(150,180,255,.16),rgba(150,180,255,.04)_55%,transparent)]" />
      <div ref={tilt} className="relative h-full w-full will-change-transform">
        <div className="razor-float relative h-full w-full">
          <img src={SRC} alt="Небезпечна бритва" width={1400} height={1400} fetchPriority="high" decoding="async" className="relative block h-full w-full select-none" draggable={false} />
          <span className="glint absolute inset-0 mix-blend-screen" style={{ maskImage: `url(${SRC})`, WebkitMaskImage: `url(${SRC})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }} />
        </div>
      </div>
    </div>
  );
}
