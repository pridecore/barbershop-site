"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { toolSrc } from "../lib/data";

export type FloatTool = { tool: string; x: string; y: string; size: number; depth: number; rot?: number };

/**
 * Інструменти "висять" на різній глибині: зсув за курсором із інерцією (lerp),
 * при скролі обертаються й розлітаються. Тінь і хромований відблиск — під кожним.
 */
export default function ToolsField({ tools, className = "" }: { tools: FloatTool[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const items = [...el.querySelectorAll<HTMLElement>("[data-depth]")];
    const pos = items.map(() => ({ x: 0, y: 0 }));
    let mx = 0, my = 0, raf = 0, on = true;
    const move = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const loop = () => {
      if (on) items.forEach((it, i) => {
        const d = +it.dataset.depth!, p = pos[i];
        p.x += (mx * d * 90 - p.x) * 0.06; p.y += (my * d * 90 - p.y) * 0.06;
        it.style.transform = `translate3d(${p.x}px,${p.y}px,0)`;
      });
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
    io.observe(el);
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>("[data-fly]").forEach((f) => {
        const d = +f.dataset.fly!;
        gsap.to(f, { rotation: `+=${40 * d}`, x: (Math.random() - 0.5) * 260 * d, y: -160 * d, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.8 } });
      });
    }, el);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); io.disconnect(); ctx.revert(); };
  }, []);

  return (
    <div ref={root} className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {tools.map((t, i) => (
        <div key={i} data-depth={t.depth} className="absolute will-change-transform" style={{ left: t.x, top: t.y, width: t.size }}>
          <div data-fly={t.depth} style={{ rotate: `${t.rot ?? 0}deg` }}>
            <div className="absolute -bottom-[14%] left-[8%] h-[16%] w-[84%] rounded-[50%] bg-black blur-xl" style={{ opacity: 0.75 }} />
            <div className="relative" style={{ filter: `blur(${Math.max(0, (0.5 - t.depth) * 3)}px)` }}>
              <img src={toolSrc(t.tool)} alt="" width={600} height={600} className="block h-auto w-full" loading="lazy" decoding="async" />
              <span className="glint absolute inset-0 mix-blend-screen" style={{ maskImage: `url(${toolSrc(t.tool)})`, WebkitMaskImage: `url(${toolSrc(t.tool)})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
