import Link from "next/link";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../lib/admin-auth";
import { SERVICES, MASTERS, money } from "../../lib/data";
import { addDays, kyivDate, kyivLong, kyivToUtc } from "../../lib/time";
import type { Booking, Status } from "../../lib/db";

export const dynamic = "force-dynamic";
const LABEL: Record<Status, string> = { new: "нове", confirmed: "підтверджено", done: "виконано", no_show: "не прийшов", cancelled: "скасовано" };
const STATUSES = Object.keys(LABEL) as Status[];

async function setStatus(fd: FormData) {
  "use server";
  const db = await requireAdmin();
  const status = String(fd.get("status")) as Status;
  if (!STATUSES.includes(status)) return;
  await db.from("bookings").update({ status }).eq("id", String(fd.get("id")));
  revalidatePath("/admin");
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ range?: string; master?: string }> }) {
  const db = await requireAdmin();
  const { range = "today", master = "" } = await searchParams;
  const today = kyivDate(Date.now());
  const from = kyivToUtc(today, "00:00"), to = kyivToUtc(addDays(today, range === "week" ? 7 : 1), "00:00");
  let q = db.from("bookings").select("*").gte("starts_at", new Date(from).toISOString()).lt("starts_at", new Date(to).toISOString()).order("starts_at");
  if (master) q = q.eq("master_id", master);
  const { data: list } = await q;

  // статистика — за останні 7 днів, усі майстри
  const wFrom = new Date(kyivToUtc(addDays(today, -6), "00:00")).toISOString();
  const { data: wk } = await db.from("bookings").select("status,total,service_ids").gte("starts_at", wFrom).lt("starts_at", new Date(kyivToUtc(addDays(today, 1), "00:00")).toISOString());
  const w = (wk ?? []) as Pick<Booking, "status" | "total" | "service_ids">[];
  const live = w.filter((b) => b.status !== "cancelled");
  const done = w.filter((b) => b.status === "done"), noShow = w.filter((b) => b.status === "no_show").length;
  const counts: Record<string, number> = {};
  live.forEach((b) => b.service_ids.forEach((s) => (counts[s] = (counts[s] ?? 0) + 1)));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const stats = [
    ["Записів за 7 днів", String(live.length)],
    ["Дохід (виконані)", money(done.reduce((a, b) => a + b.total, 0))],
    ["Топ-послуга", top ? `${SERVICES.find((s) => s.id === top[0])?.title ?? top[0]} · ${top[1]}` : "—"],
    ["Неявки", done.length + noShow ? `${Math.round((noShow / (done.length + noShow)) * 100)}%` : "0%"],
  ];
  const tab = (active: boolean) => `px-4 py-2 border ${active ? "border-lime text-lime" : "border-steel"}`;

  return (
    <>
      <dl className="mb-10 grid grid-cols-2 gap-px bg-steel md:grid-cols-4">
        {stats.map(([k, v]) => <div key={k} className="bg-ink p-5"><dt className="tc">{k}</dt><dd className="mono mt-2 text-2xl">{v}</dd></div>)}
      </dl>
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        <Link className={tab(range === "today")} href={`/admin?range=today&master=${master}`}>Сьогодні</Link>
        <Link className={tab(range === "week")} href={`/admin?range=week&master=${master}`}>Тиждень</Link>
        <span className="w-4" />
        <Link className={tab(!master)} href={`/admin?range=${range}`}>Усі майстри</Link>
        {MASTERS.map((m) => <Link key={m.id} className={tab(master === m.id)} href={`/admin?range=${range}&master=${m.id}`}>{m.name.split(" ")[0]}</Link>)}
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm">
        <thead className="tc"><tr><th className="py-2">Час</th><th>Клієнт</th><th>Послуги</th><th>Майстер</th><th>Сума</th><th>Статус</th></tr></thead>
        <tbody>
          {(list as Booking[] | null)?.map((b) => (
            <tr key={b.id} className="border-t border-steel align-top">
              <td className="mono py-3 pr-3">{kyivLong(+new Date(b.starts_at))}</td>
              <td className="pr-3">{b.name}<br /><a className="mono text-mute" href={`tel:${b.phone}`}>{b.phone}</a>{b.comment && <><br /><span className="text-mute">«{b.comment}»</span></>}</td>
              <td className="pr-3">{b.service_ids.map((id) => SERVICES.find((s) => s.id === id)?.title ?? id).join(", ")}</td>
              <td className="pr-3">{MASTERS.find((m) => m.id === b.master_id)?.name ?? b.master_id}</td>
              <td className="mono pr-3">{money(b.total)}</td>
              <td>
                <form action={setStatus} className="flex gap-2"><input type="hidden" name="id" value={b.id} />
                  <select name="status" defaultValue={b.status} aria-label="Статус" className="field !min-h-10 !w-auto !px-2 text-sm">{STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}</select>
                  <button className="btn-ghost !min-h-10">ОК</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>{!list?.length && <p className="py-10 text-mute">Записів немає.</p>}</div>
    </>
  );
}
