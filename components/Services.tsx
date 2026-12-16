"use client";
import { useState } from "react";
import Slice from "./Slice";
import Timecode from "./Timecode";
import { money, toolSrc, type Service } from "../lib/data";
import { presetBooking } from "../lib/bookingStore";

export default function Services({ services }: { services: Service[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section id="services" className="relative px-4 pb-32 pt-40 md:px-10" aria-labelledby="services-h">
      <Timecode t="00:00:42" label="Сцена 02 — Послуги" />
      <Slice lines={["Послуги"]} className="h-section mb-16" />
      <h2 id="services-h" className="sr-only">Послуги та ціни</h2>
      <ul className="border-b border-steel" onMouseLeave={() => setOpen(null)}>
        {services.map((s, i) => {
          const isOpen = open === s.id;
          return (
            <li key={s.id} className="group border-t border-steel" onMouseEnter={() => matchMedia("(hover:hover)").matches && setOpen(s.id)}>
              <button
                aria-expanded={isOpen} aria-controls={`svc-${s.id}`}
                onClick={() => setOpen(isOpen ? null : s.id)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOpen(s.id)}
                className="grid w-full grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-1 py-6 text-left md:grid-cols-[3rem_minmax(0,1fr)_5rem_6.5rem] md:gap-x-4 md:py-8 lg:grid-cols-[4rem_minmax(0,1fr)_9rem_9rem] lg:gap-x-8"
              >
                <span className="mono text-xs text-lime/80">{String(i + 1).padStart(2, "0")}</span>
                <span className={`font-display text-[clamp(26px,5vw,76px)] font-black uppercase leading-none tracking-tight transition-colors ${isOpen ? "text-bone" : "text-bone/70 group-hover:text-bone"}`}>{s.title}</span>
                <span className="mono col-start-2 text-sm text-bone/60 md:col-start-auto md:text-right md:text-base">{s.duration} хв</span>
                <span className="col-start-3 row-start-1 whitespace-nowrap text-right font-display text-lg font-bold md:col-start-auto md:row-start-auto md:text-xl lg:text-2xl">{money(s.price)}</span>
              </button>
              <div id={`svc-${s.id}`} className="grid transition-[grid-template-rows] duration-500 ease-out" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }} {...(!isOpen && { inert: true })}>
                <div className="overflow-hidden">
                  <div className="grid items-center gap-6 pb-10 md:grid-cols-[4rem_1fr_18rem] md:gap-8">
                    <div />
                    <div>
                      <p className="max-w-xl text-lg leading-snug text-bone/85">{s.desc}</p>
                      <button onClick={() => presetBooking({ serviceId: s.id })} data-cursor="book" className="btn-lime mt-6">Записатися на {s.title.toLowerCase()}</button>
                    </div>
                    <img src={toolSrc(s.tool)} alt="" width={600} height={600} className="mx-auto w-40 -rotate-12 drop-shadow-[0_25px_25px_rgba(0,0,0,.7)] md:w-60" loading="lazy" />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
