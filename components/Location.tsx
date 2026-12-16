import Slice from "./Slice";
import Timecode from "./Timecode";
import { ADDRESS } from "../lib/data";

export default function Location() {
  return (
    <section id="location" className="relative px-4 pb-32 pt-40 md:px-10" aria-labelledby="loc-h">
      <Timecode t="00:04:40" label="Сцена 07 — Локація" />
      <Slice lines={["Локація"]} className="h-section mb-14" />
      <h2 id="loc-h" className="sr-only">Адреса та графік</h2>
      <div className="grid gap-10 md:grid-cols-[1.2fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden border border-steel bg-[#0e0e10]" role="img" aria-label={`Мапа: ${ADDRESS}`}>
          <svg viewBox="0 0 800 600" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <g stroke="#2A2B2E" strokeWidth="2" fill="none">
              {[60, 150, 250, 340, 450, 540].map((y, i) => <path key={y} d={`M0 ${y} L800 ${y + (i % 2 ? 40 : -30)}`} />)}
              {[90, 210, 330, 470, 600, 720].map((x, i) => <path key={x} d={`M${x} 0 L${x + (i % 2 ? 60 : -40)} 600`} />)}
              <path d="M0 520 C200 440 360 520 560 380 S760 300 800 280" stroke="#4a4c52" strokeWidth="14" />
            </g>
            <g fill="#17181b" stroke="#2A2B2E">{[[120, 90], [250, 130], [520, 70], [640, 210], [140, 360], [560, 480], [330, 410]].map(([x, y]) => <rect key={x + "-" + y} x={x} y={y} width="70" height="46" />)}</g>
          </svg>
          <div className="absolute left-[52%] top-[44%]">
            <span className="absolute -inset-5 animate-ping rounded-full border border-bone/60" />
            <span className="relative block h-4 w-4 rounded-full bg-bone shadow-[0_0_24px_#fff]" />
          </div>
        </div>
        <div className="flex flex-col justify-between gap-10">
          <div className="space-y-6">
            <p className="font-display text-3xl font-black uppercase leading-tight">{ADDRESS}</p>
            <dl className="mono space-y-2 text-sm">
              <div className="flex justify-between border-b border-steel pb-2"><dt className="text-mute">Пн–Нд</dt><dd>10:00 – 21:00</dd></div>
              <div className="flex justify-between border-b border-steel pb-2"><dt className="text-mute">Запис онлайн</dt><dd>24/7</dd></div>
            </dl>
          </div>
          <div className="flex flex-wrap gap-3">
            <span className="btn-ghost">Telegram</span>
            <span className="btn-ghost">Instagram</span>
            <span className="btn-ghost">Маршрут</span>
          </div>
        </div>
      </div>
    </section>
  );
}
