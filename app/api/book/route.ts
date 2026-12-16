import { NextResponse } from "next/server";
import { bookSchema } from "../../../lib/validation";
import { getCatalog, insertBooking } from "../../../lib/db";
import { pickMaster } from "../../../lib/availability";
import { notifyMaster, emailConfirmation } from "../../../lib/notify";

export async function POST(req: Request) {
  const parsed = bookSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid", issues: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 400 });
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true }); // бот: тихо ігноруємо

  // ціна й тривалість — лише з каталогу сервера, клієнту не довіряємо
  const { services, masters } = await getCatalog();
  const chosen = d.serviceIds.map((id) => services.find((s) => s.id === id));
  if (chosen.some((s) => !s)) return NextResponse.json({ error: "bad_service" }, { status: 400 });
  const duration = chosen.reduce((a, s) => a + s!.duration, 0), total = chosen.reduce((a, s) => a + s!.price, 0);
  const pool = d.masterId === "any" ? masters.map((m) => m.id) : masters.filter((m) => m.id === d.masterId).map((m) => m.id);
  if (!pool.length) return NextResponse.json({ error: "bad_master" }, { status: 400 });

  const master = await pickMaster(pool, d.start, duration);
  if (!master) return NextResponse.json({ error: "taken" }, { status: 409 });

  const res = await insertBooking({ master_id: master, service_ids: d.serviceIds, total, name: d.name, phone: d.phone, email: d.email, comment: d.comment, start: d.start, end: d.start + duration * 60000 });
  if (!res.ok) return NextResponse.json({ error: res.reason }, { status: res.reason === "taken" ? 409 : 500 }); // 23P01 → 409

  // сповіщення не валять запис
  await Promise.allSettled([notifyMaster(res.booking), emailConfirmation(res.booking)]);
  return NextResponse.json({ ok: true, id: res.booking.id, master, cancelUrl: `/cancel/${res.booking.cancel_token}` });
}
