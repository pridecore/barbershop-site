import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../../lib/admin-auth";
import { MASTERS } from "../../../lib/data";

export const dynamic = "force-dynamic";
const DAYS = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

async function saveService(fd: FormData) {
  "use server";
  const db = await requireAdmin();
  const price = Number(fd.get("price")), duration = Number(fd.get("duration"));
  if (!(price >= 0) || !(duration > 0)) return;
  await db.from("services").update({ price, duration, active: fd.get("active") === "on" }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/settings"); revalidatePath("/");
}
async function saveHours(fd: FormData) {
  "use server";
  const db = await requireAdmin();
  const id = String(fd.get("master"));
  const rows = DAYS.flatMap((_, wd) => {
    const o = String(fd.get(`o${wd}`) ?? ""), c = String(fd.get(`c${wd}`) ?? "");
    return o && c && c > o && fd.get(`on${wd}`) === "on" ? [{ master_id: id, weekday: wd, open_time: o, close_time: c }] : [];
  });
  await db.from("schedules").delete().eq("master_id", id);
  if (rows.length) await db.from("schedules").insert(rows);
  revalidatePath("/admin/settings");
}
async function addOff(fd: FormData) {
  "use server";
  const db = await requireAdmin();
  const day = String(fd.get("day"));
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) await db.from("days_off").upsert({ master_id: String(fd.get("master")), day });
  revalidatePath("/admin/settings");
}
async function delOff(fd: FormData) {
  "use server";
  const db = await requireAdmin();
  await db.from("days_off").delete().eq("master_id", String(fd.get("master"))).eq("day", String(fd.get("day")));
  revalidatePath("/admin/settings");
}

export default async function Settings() {
  const db = await requireAdmin();
  const [{ data: services }, { data: sch }, { data: off }] = await Promise.all([db.from("services").select("*").order("sort"), db.from("schedules").select("*"), db.from("days_off").select("*").order("day")]);
  return (
    <div className="space-y-16">
      <section>
        <h2 className="mb-4 font-display text-2xl font-black uppercase">Послуги</h2>
        <div className="space-y-2">
          {services?.map((s) => (
            <form key={s.id} action={saveService} className="flex flex-wrap items-center gap-3 border border-steel p-3">
              <input type="hidden" name="id" value={s.id} /><span className="w-48 font-semibold">{s.title}</span>
              <label className="mono text-sm">₴ <input name="price" type="number" min={0} defaultValue={s.price} className="field !inline-block !min-h-10 !w-24" /></label>
              <label className="mono text-sm">хв <input name="duration" type="number" min={5} step={5} defaultValue={s.duration} className="field !inline-block !min-h-10 !w-24" /></label>
              <label className="text-sm"><input name="active" type="checkbox" defaultChecked={s.active} /> показувати</label>
              <button className="btn-ghost !min-h-10">Зберегти</button>
            </form>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-4 font-display text-2xl font-black uppercase">Графік майстрів</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {MASTERS.map((m) => (
            <div key={m.id} className="border border-steel p-4">
              <form action={saveHours} className="space-y-2"><input type="hidden" name="master" value={m.id} />
                <p className="mb-3 font-semibold">{m.name}</p>
                {DAYS.map((d, wd) => { const r = sch?.find((x) => x.master_id === m.id && x.weekday === wd); return (
                  <div key={d} className="mono flex items-center gap-2 text-sm"><label className="flex w-14 items-center gap-2"><input type="checkbox" name={`on${wd}`} defaultChecked={!!r} />{d}</label>
                    <input type="time" name={`o${wd}`} defaultValue={r?.open_time.slice(0, 5) ?? "10:00"} className="field !min-h-9 !w-28" /> — <input type="time" name={`c${wd}`} defaultValue={r?.close_time.slice(0, 5) ?? "21:00"} className="field !min-h-9 !w-28" /></div>); })}
                <button className="btn-ghost mt-3 !min-h-10">Зберегти графік</button>
              </form>
              <div className="mt-5 border-t border-steel pt-4">
                <p className="tc mb-2">Вихідні дні</p>
                <div className="mb-3 flex flex-wrap gap-2">{off?.filter((o) => o.master_id === m.id).map((o) => (
                  <form key={o.day} action={delOff}><input type="hidden" name="master" value={m.id} /><input type="hidden" name="day" value={o.day} /><button className="mono border border-steel px-2 py-1 text-xs hover:border-bone" aria-label={`Прибрати вихідний ${o.day}`}>{o.day} ×</button></form>))}</div>
                <form action={addOff} className="flex gap-2"><input type="hidden" name="master" value={m.id} /><input type="date" name="day" required className="field !min-h-10" aria-label="Дата вихідного" /><button className="btn-ghost !min-h-10">Додати</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
