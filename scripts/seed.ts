// npm run seed — тестові майстри, послуги, графіки й записи (потрібні .env.local із Supabase-ключами)
import { config } from "dotenv";
config({ path: ".env.local" }); config();
import { createClient } from "@supabase/supabase-js";
import { SERVICES, MASTERS } from "../lib/data";
import { kyivToUtc, kyivDate, addDays } from "../lib/time";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Заповніть NEXT_PUBLIC_SUPABASE_URL і SUPABASE_SERVICE_ROLE_KEY");
const db = createClient(url, key, { auth: { persistSession: false } });
const must = <T>(r: { error: { message: string } | null; data?: T }) => { if (r.error) throw new Error(r.error.message); return r.data; };

(async () => {
  must(await db.from("masters").upsert(MASTERS.map(({ hours: _h, ...m }) => m)));
  must(await db.from("services").upsert(SERVICES.map(({ desc, ...s }, i) => ({ ...s, descr: desc, sort: i }))));
  must(await db.from("schedules").delete().in("master_id", MASTERS.map((m) => m.id)));
  must(await db.from("schedules").insert(MASTERS.flatMap((m) => [0, 1, 2, 3, 4, 5, 6].filter((d) => !m.hours.off.includes(d)).map((d) => ({ master_id: m.id, weekday: d, open_time: m.hours.open, close_time: m.hours.close })))));

  // записи: останні 5 днів (виконані / неявки) + найближчі 4 (нові / підтверджені). Слоти розкладаємо без перетину.
  const names = ["Андрій", "Максим", "Олег", "Влад", "Тарас", "Богдан", "Сергій", "Роман", "Юрій", "Денис"];
  const today = kyivDate(Date.now());
  await db.from("bookings").delete().like("email", "%@seed.test");
  const rows = [];
  let n = 0;
  for (let off = -5; off <= 4; off++) {
    const date = addDays(today, off);
    MASTERS.forEach((m, mi) => {
      let t = 11 + (mi % 2);
      for (let k = 0; k < 3 && t < 19; k++, n++) {
        const svc = [SERVICES[(n + k) % SERVICES.length]]; if (n % 3 === 0) svc.push(SERVICES[6]);
        const dur = svc.reduce((a, s) => a + s.duration, 0), start = kyivToUtc(date, `${String(t).padStart(2, "0")}:00`);
        if (start < Date.now() + 3600_000 && off >= 0) { t += 2; continue; }
        const status = off < 0 ? (n % 9 === 0 ? "no_show" : "done") : n % 2 ? "confirmed" : "new";
        rows.push({ master_id: m.id, service_ids: svc.map((s) => s.id), starts_at: new Date(start).toISOString(), ends_at: new Date(start + dur * 60000).toISOString(), total: svc.reduce((a, s) => a + s.price, 0), name: names[n % names.length], phone: `+38000000000${n % 10}`, email: `client${n}@seed.test`, status });
        t += 2;
      }
    });
  }
  must(await db.from("bookings").insert(rows));
  console.log(`seed ok: ${MASTERS.length} майстри, ${SERVICES.length} послуг, ${rows.length} записів`);
})();
