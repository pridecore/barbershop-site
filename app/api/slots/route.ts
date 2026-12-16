import { NextResponse } from "next/server";
import { getCatalog } from "../../../lib/db";
import { findSlots } from "../../../lib/availability";
import { addDays, kyivDate } from "../../../lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const date = q.get("date") ?? "", master = q.get("master") ?? "any", ids = (q.get("services") ?? "").split(",").filter(Boolean);
  const today = kyivDate(Date.now());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today || date > addDays(today, 60) || !ids.length) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { services, masters } = await getCatalog();
  const chosen = ids.map((id) => services.find((s) => s.id === id));
  if (chosen.some((s) => !s)) return NextResponse.json({ error: "bad_service" }, { status: 400 });
  const pool = master === "any" ? masters.map((m) => m.id) : masters.filter((m) => m.id === master).map((m) => m.id);
  if (!pool.length) return NextResponse.json({ error: "bad_master" }, { status: 400 });
  const duration = chosen.reduce((a, s) => a + s!.duration, 0);
  try {
    return NextResponse.json({ duration, slots: await findSlots(pool, date, duration) });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
