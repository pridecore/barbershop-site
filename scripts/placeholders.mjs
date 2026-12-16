// Генерує SVG-плейсхолдери для cutout-ів і робіт. Заміни файли на справжні PNG/WebP — див. README.
import { mkdirSync, writeFileSync } from "node:fs";
const out = (p, s) => { mkdirSync(p.split("/").slice(0, -1).join("/"), { recursive: true }); writeFileSync(p, s); };
const C = "public/images";
const chrome = `<linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5F6F8"/><stop offset=".45" stop-color="#8A8F98"/><stop offset=".55" stop-color="#D9DBE0"/><stop offset="1" stop-color="#5d6169"/></linearGradient><linearGradient id="d" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2d2e32"/><stop offset="1" stop-color="#0d0d0f"/></linearGradient>`;
const tool = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600"><defs>${chrome}</defs>${body}</svg>`;

const tools = {
  razor: `<path d="M70 250 L430 235 Q480 235 478 275 L455 330 L110 330 Q70 325 70 290Z" fill="url(#c)"/><rect x="260" y="330" width="300" height="46" rx="14" fill="url(#d)" transform="rotate(24 260 350)"/><circle cx="110" cy="290" r="14" fill="#fff"/>`,
  scissors: `<g fill="none" stroke="url(#c)" stroke-width="26" stroke-linecap="round"><circle cx="170" cy="440" r="58"/><circle cx="430" cy="440" r="58"/></g><path d="M200 395 L420 90 L450 112 L260 420Z" fill="url(#c)"/><path d="M400 395 L180 90 L150 112 L340 420Z" fill="url(#c)" opacity=".85"/><circle cx="300" cy="300" r="14" fill="#111"/>`,
  clipper: `<rect x="190" y="90" width="220" height="400" rx="70" fill="url(#c)"/><rect x="215" y="40" width="170" height="70" rx="10" fill="url(#d)"/><g fill="#EDEDED">${Array.from({ length: 9 }, (_, i) => `<rect x="${222 + i * 18}" y="20" width="9" height="28"/>`).join("")}</g><circle cx="300" cy="360" r="34" fill="#0d0d0f"/>`,
  comb: `<rect x="90" y="170" width="420" height="80" rx="18" fill="url(#c)"/><g fill="url(#c)">${Array.from({ length: 22 }, (_, i) => `<rect x="${98 + i * 19}" y="240" width="10" height="${130 - (i % 2) * 14}" rx="4"/>`).join("")}</g>`,
  pomade: `<rect x="150" y="250" width="300" height="210" rx="26" fill="url(#c)"/><rect x="140" y="190" width="320" height="76" rx="22" fill="url(#d)"/><ellipse cx="300" cy="190" rx="160" ry="22" fill="#EDEDED" opacity=".7"/><rect x="190" y="320" width="220" height="70" rx="6" fill="#0B0B0C" opacity=".75"/>`,
  spray: `<rect x="200" y="210" width="200" height="330" rx="46" fill="url(#c)"/><rect x="250" y="130" width="100" height="90" rx="14" fill="url(#d)"/><rect x="240" y="90" width="150" height="44" rx="12" fill="url(#c)"/><circle cx="420" cy="104" r="8" fill="#EDEDED" opacity=".8"/>`,
};
for (const [k, v] of Object.entries(tools)) out(`${C}/cutouts/tools/${k}.svg`, tool(v));

const hairs = {
  artem: `<path d="M272 400 C268 290 330 262 400 262 C470 262 532 290 528 400 C505 340 460 312 400 312 C340 312 295 340 272 400Z" fill="#050506"/>`,
  danylo: `<path d="M268 410 C250 270 340 240 410 250 C480 258 540 300 530 410 C520 350 480 300 380 296 C320 300 280 340 268 410Z" fill="#050506"/>`,
  marko: `<path d="M276 392 C280 300 330 276 400 276 C470 276 520 300 524 392 C500 340 460 318 400 318 C340 318 300 340 276 392Z" fill="#050506"/><path d="M290 470 C300 560 350 600 400 600 C450 600 500 560 510 470 C480 540 440 560 400 560 C360 560 320 540 290 470Z" fill="#050506"/>`,
  ihor: `<path d="M276 396 C276 310 320 282 400 282 C480 282 524 310 524 396 C500 350 470 336 400 336 C330 336 300 350 276 396Z" fill="#050506"/>`,
};
const names = { artem: "Артем", danylo: "Данило", marko: "Марко", ihor: "Ігор" };
for (const [id, hair] of Object.entries(hairs)) {
  out(`${C}/cutouts/masters/${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000"><defs>
<linearGradient id="r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F5F6F8"/><stop offset=".06" stop-color="#8A8F98"/><stop offset=".3" stop-color="#1b1c1f"/><stop offset="1" stop-color="#0a0a0b"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd2d8"/><stop offset=".08" stop-color="#3a3c41"/><stop offset=".4" stop-color="#101012"/><stop offset="1" stop-color="#070708"/></linearGradient></defs>
<path d="M60 1000 C70 800 190 740 320 715 L480 715 C610 740 730 800 740 1000Z" fill="url(#s)"/>
<path d="M340 600 L340 730 L400 780 L460 730 L460 600Z" fill="url(#r)"/>
<ellipse cx="400" cy="450" rx="128" ry="165" fill="url(#r)"/>${hair}
<text x="400" y="930" fill="#ffffff" fill-opacity=".18" font-family="monospace" font-size="22" text-anchor="middle">PLACEHOLDER ${id}.webp · ${names[id]}</text></svg>`);
}

// роботи: до / після
const head = (after, v) => {
  const hair = after
    ? `<path d="M300 380 C300 300 340 270 400 270 C460 270 500 300 500 380 C480 350 450 335 400 335 C350 335 320 350 300 380Z" fill="#17181b"/><path d="M290 440 L305 380" stroke="#8A8F98" stroke-width="3"/>`
    : `<path d="M250 420 C220 300 300 210 400 215 C500 210 580 290 550 430 C540 350 470 300 400 300 C330 300 260 350 250 420Z" fill="#17181b"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${260 + i * 22} ${300 - (i % 3) * 14} l6 -26" stroke="#2a2b2e" stroke-width="8" stroke-linecap="round"/>`).join("")}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c1d20"/><stop offset="1" stop-color="#09090a"/></linearGradient><linearGradient id="f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d7d9de"/><stop offset=".4" stop-color="#6b6e75"/><stop offset="1" stop-color="#2a2b2e"/></linearGradient></defs>
<rect width="800" height="1000" fill="url(#b)"/><path d="M130 1000 C150 800 260 760 330 740 L470 740 C540 760 650 800 670 1000Z" fill="#101012"/>
<path d="M340 600 L340 750 L460 750 L460 600Z" fill="url(#f)"/><ellipse cx="400" cy="460" rx="125" ry="165" fill="url(#f)"/>${hair}
<text x="400" y="960" fill="#fff" fill-opacity=".2" font-family="monospace" font-size="22" text-anchor="middle">PLACEHOLDER work-${v}-${after ? "after" : "before"}.webp</text></svg>`;
};
for (let n = 1; n <= 5; n++) { out(`${C}/works/work-${n}-before.svg`, head(false, n)); out(`${C}/works/work-${n}-after.svg`, head(true, n)); }
console.log("placeholders ok");
