"use client";
import Slice from "./Slice";
import Magnetic from "./Magnetic";
import Marquee from "./Marquee";
import ToolsField from "./ToolsField";
import RazorHero from "./RazorHero";

export default function Hero() {
  return (
    <section id="top" className="relative h-[100svh] min-h-[640px] overflow-hidden" aria-label="Сцена 01">
      <div className="letterbox bottom-0"><span className="tc hidden sm:block">Київ · Поділ</span><span className="tc">24 fps · 2.39:1</span></div>

      <RazorHero />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_60%,transparent_30%,#0B0B0C_95%)]" />

      <ToolsField className="hidden md:block" tools={[
        { tool: "scissors", x: "6%", y: "16%", size: 150, depth: 0.9, rot: -24 },
        { tool: "comb", x: "46%", y: "74%", size: 170, depth: 0.5, rot: 14 },
        { tool: "spray", x: "86%", y: "22%", size: 120, depth: 0.3, rot: 12 },
      ]} />

      <div className="relative z-10 flex h-full flex-col justify-end px-4 pb-[calc(7vh+72px)] md:px-10">
        <Slice as="h1" lines={["Гостро", "Чисто", "Твоє"]} accent={2} className="max-w-[90vw]" />
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Magnetic><a href="#booking" data-cursor="book" className="btn-lime">Записатися</a></Magnetic>
          <p className="max-w-[17rem] border-l border-lime/60 pl-4 text-[17px] leading-snug text-bone/80">Барбершоп на Подолі.<br />Запис за хвилину, без дзвінків.</p>
        </div>
      </div>
      <Marquee items={["Fade", "Crop", "Classic", "Beard", "Hot towel shave"]} className="absolute inset-x-0 bottom-[7vh] z-10 border-t border-steel py-3 text-bone/70" />
    </section>
  );
}
