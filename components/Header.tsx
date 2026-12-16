"use client";
import { useEffect, useState } from "react";
import { ADDRESS } from "../lib/data";
import { whenReady } from "../lib/ready";

const NAV = [["services", "Послуги"], ["masters", "Майстри"], ["works", "Роботи"], ["club", "Клуб"], ["location", "Контакти"]] as const;

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <a href="#top" onClick={onClick} aria-label="Blade Club — на початок" className="group flex items-center gap-3">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden className="transition-transform duration-500 group-hover:-rotate-12">
        <path d="M4 24 20 4h6L10 24z" fill="#C6FF3D" />
        <path d="M13 24 26 8" stroke="#0B0B0C" strokeWidth="1.4" />
      </svg>
      <span className="font-display text-[15px] font-extrabold uppercase leading-none tracking-[.06em]">Blade<span className="text-lime"> Club</span></span>
    </a>
  );
}

export default function Header() {
  const [shown, setShown] = useState(false);       // з'являється після прелоадера
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => { whenReady().then(() => setShown(true)); }, []);

  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      setScrolled(y > 40);
      setHidden((h) => (y > 260 && y > last + 2 ? true : y < last - 2 ? false : h));
      last = y;
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    [...NAV.map(([id]) => id), "booking"].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.__lenis?.stop(); else window.__lenis?.start();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => { removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; };
  }, [open]);

  // lenis повинен бути активним до кліку по якорю, інакше scrollTo ігнорується
  const go = () => { window.__lenis?.start(); setOpen(false); };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-all duration-500 ${shown ? "" : "-translate-y-full opacity-0"} ${hidden && !open ? "!-translate-y-full" : ""} ${scrolled || open ? "border-b border-white/10 bg-ink/70 backdrop-blur-xl" : "border-b border-transparent bg-gradient-to-b from-black/70 to-transparent"}`}
      >
        <div className={`flex items-center justify-between gap-6 px-4 transition-[height] duration-500 md:px-10 ${scrolled ? "h-16" : "h-[76px] md:h-[88px]"}`}>
          <Logo onClick={go} />

          <nav aria-label="Основна навігація" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {NAV.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={active === id ? "true" : undefined}
                    className={`relative py-2 text-[13px] font-semibold uppercase tracking-[.14em] transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-lime after:transition-transform after:duration-300 hover:text-bone ${active === id ? "text-bone after:scale-x-100" : "text-bone/65 after:scale-x-0 hover:after:scale-x-100"}`}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <a href="#booking" data-cursor="book" className={`btn-lime btn-sm max-sm:!hidden transition-all duration-500 ${scrolled ? "" : "lg:pointer-events-none lg:translate-y-1 lg:opacity-0"}`}>Записатися</a>
            <button
              type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Закрити меню" : "Відкрити меню"}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 lg:hidden"
            >
              <span className={`absolute h-px w-5 bg-bone transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span className={`absolute h-px w-5 bg-bone transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu" {...(!open && { inert: true })} aria-hidden={!open}
        className={`fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto bg-ink/95 px-4 pb-8 pt-28 backdrop-blur-2xl transition-opacity duration-500 md:px-10 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <ul>
          {NAV.map(([id, label], i) => (
            <li key={id} className="border-b border-white/10">
              <a href={`#${id}`} onClick={go} style={{ transitionDelay: open ? `${120 + i * 55}ms` : "0ms" }}
                className={`flex items-baseline gap-4 py-4 font-display text-[clamp(30px,8vw,52px)] font-extrabold uppercase leading-none tracking-tight transition-all duration-500 ${open ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"} ${active === id ? "text-lime" : "text-bone"}`}>
                <span className="mono text-xs font-medium text-bone/40">{String(i + 1).padStart(2, "0")}</span>{label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col gap-6">
          <a href="#booking" onClick={go} className="btn-lime self-start sm:!hidden">Записатися</a>
          <div className="tc leading-relaxed">{ADDRESS}<br />Щодня 10:00 – 21:00</div>
          <div className="flex gap-3">
            <span className="btn-ghost">Telegram</span>
            <span className="btn-ghost">Instagram</span>
          </div>
        </div>
      </div>
    </>
  );
}
