import Slice from "./Slice";
import Timecode from "./Timecode";
import BeforeAfter from "./BeforeAfter";
import LiquidImage from "./LiquidImage";
import { WORKS } from "../lib/data";

const titles = ["Fade, 6 мм → 0", "Класика з проділом", "Crop, текстура", "Борода, контур", "Скін-фейд"];
// асиметрична сітка (desktop, 12 колонок)
const cells = ["md:col-span-7", "md:col-span-5 md:mt-24", "md:col-span-4", "md:col-span-4 md:mt-16", "md:col-span-4 md:mt-4"];
const ratio = ["aspect-[4/3]", "aspect-[4/5]", "aspect-[4/5]", "aspect-[4/5]", "aspect-[4/5]"];

export default function Works() {
  return (
    <section id="works" className="relative px-4 pb-32 pt-40 md:px-10" aria-labelledby="works-h">
      <Timecode t="00:02:08" label="Сцена 04 — Роботи" />
      <Slice lines={["Роботи"]} className="h-section mb-6" />
      <h2 id="works-h" className="sr-only">Роботи до і після</h2>
      <p className="mb-14 max-w-md text-mute">Тягни лезо — дивись, що було і що стало. Наведи або торкнись фото — побачиш деталі.</p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {WORKS.map((w, i) => (
          <figure key={w.n} className={cells[i]}>
            <div className={`${ratio[i]} overflow-hidden rounded-3xl [mask-image:radial-gradient(ellipse_85%_88%_at_50%_48%,#000_58%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_85%_88%_at_50%_48%,#000_58%,transparent_100%)]`}>
              {i < 3
                ? <BeforeAfter before={w.before} after={w.after} alt={titles[i]} className="h-full w-full" />
                : <LiquidImage a={w.before} b={w.after} alt={titles[i]} className="h-full w-full" />}
            </div>
            <figcaption className="tc mt-3 flex justify-between"><span>{String(i + 1).padStart(2, "0")}</span><span className="text-bone">{titles[i]}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
