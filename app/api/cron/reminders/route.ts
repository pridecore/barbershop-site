import { NextResponse } from "next/server";
import { sb, type Booking } from "../../../../lib/db";
import { emailReminder } from "../../../../lib/notify";

export const dynamic = "force-dynamic";
const H = 3600_000;

// Запускається кожні 15 хв (vercel.json). Нагадує за 24 год і за 2 год; прапорці не дають надіслати двічі.
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new NextResponse("forbidden", { status: 403 });
  const db = sb();
  if (!db) return NextResponse.json({ skipped: "demo mode" });
  const now = Date.now();
  let sent = 0;
  for (const [flag, label, within, atLeast] of [["reminded_24h", "24 години", 24 * H, 2 * H], ["reminded_2h", "2 години", 2 * H, 0]] as const) {
    const { data } = await db.from("bookings").select("*").in("status", ["new", "confirmed"]).eq(flag, false).gt("starts_at", new Date(now + atLeast).toISOString()).lte("starts_at", new Date(now + within).toISOString());
    for (const b of (data ?? []) as Booking[]) {
      await emailReminder(b, label);
      await db.from("bookings").update({ [flag]: true }).eq("id", b.id);
      sent++;
    }
  }
  // запис, створений менш ніж за 2 год, не потребує "24-годинного" нагадування — позначимо
  await db.from("bookings").update({ reminded_24h: true }).eq("reminded_24h", false).lte("starts_at", new Date(now + 2 * H).toISOString());
  return NextResponse.json({ sent });
}
