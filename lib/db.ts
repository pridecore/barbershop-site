import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SERVICES, MASTERS, type Service, type Master } from "./data";
import { kyivToUtc, weekdayOf } from "./time";

export type Status = "new" | "confirmed" | "done" | "no_show" | "cancelled";
export type Booking = {
  id: string; master_id: string; service_ids: string[]; starts_at: string; ends_at: string; total: number;
  name: string; phone: string; email: string; comment: string | null; status: Status; cancel_token: string;
  reminded_24h: boolean; reminded_2h: boolean;
};
export type NewBooking = Pick<Booking, "master_id" | "service_ids" | "total" | "name" | "phone" | "email"> & { comment: string; start: number; end: number };
export type DayInfo = { hours: { open: string; close: string } | null; busy: { s: number; e: number }[] };

let _sb: SupabaseClient | null | undefined;
/** null → демо-режим (дані в пам'яті процесу). */
export function sb() {
  if (_sb === undefined) {
    const u = process.env.NEXT_PUBLIC_SUPABASE_URL, k = process.env.SUPABASE_SERVICE_ROLE_KEY;
    _sb = u && k ? createClient(u, k, { auth: { persistSession: false } }) : null;
  }
  return _sb;
}
const mem = ((globalThis as { __bc?: { bookings: Booking[] } }).__bc ??= { bookings: [] });

export async function getCatalog(): Promise<{ services: Service[]; masters: Master[] }> {
  const db = sb();
  if (db) {
    const [s, m] = await Promise.all([
      db.from("services").select("id,title,duration,price,tool,desc:descr").eq("active", true).order("sort"),
      db.from("masters").select("id,name,dative,role,rating,reviews,bio,work").eq("active", true).order("id"),
    ]);
    if (!s.error && !m.error && s.data?.length && m.data?.length) return { services: s.data as Service[], masters: m.data as Master[] };
  }
  return { services: SERVICES, masters: MASTERS.map(({ hours: _h, ...m }) => m) };
}

export async function getDays(masterIds: string[], date: string): Promise<Record<string, DayInfo>> {
  const from = new Date(kyivToUtc(date, "00:00")).toISOString(), to = new Date(kyivToUtc(date, "23:59") + 60000).toISOString();
  const wd = weekdayOf(date);
  const res: Record<string, DayInfo> = {};
  const db = sb();
  if (db) {
    const [sch, off, bk] = await Promise.all([
      db.from("schedules").select("master_id,open_time,close_time").in("master_id", masterIds).eq("weekday", wd),
      db.from("days_off").select("master_id").in("master_id", masterIds).eq("day", date),
      db.from("bookings").select("master_id,starts_at,ends_at").in("master_id", masterIds).neq("status", "cancelled").lt("starts_at", to).gt("ends_at", from),
    ]);
    if (sch.error || off.error || bk.error) throw new Error("db availability failed");
    for (const id of masterIds) {
      const s = sch.data!.find((x) => x.master_id === id), isOff = off.data!.some((x) => x.master_id === id);
      res[id] = { hours: s && !isOff ? { open: s.open_time.slice(0, 5), close: s.close_time.slice(0, 5) } : null, busy: bk.data!.filter((b) => b.master_id === id).map((b) => ({ s: +new Date(b.starts_at), e: +new Date(b.ends_at) })) };
    }
    return res;
  }
  for (const id of masterIds) {
    const m = MASTERS.find((x) => x.id === id);
    res[id] = {
      hours: m && !m.hours.off.includes(wd) ? { open: m.hours.open, close: m.hours.close } : null,
      busy: mem.bookings.filter((b) => b.master_id === id && b.status !== "cancelled").map((b) => ({ s: +new Date(b.starts_at), e: +new Date(b.ends_at) })),
    };
  }
  return res;
}

export async function insertBooking(b: NewBooking): Promise<{ ok: true; booking: Booking } | { ok: false; reason: "taken" | "error" }> {
  const row = { master_id: b.master_id, service_ids: b.service_ids, starts_at: new Date(b.start).toISOString(), ends_at: new Date(b.end).toISOString(), total: b.total, name: b.name, phone: b.phone, email: b.email, comment: b.comment || null };
  const db = sb();
  if (db) {
    const { data, error } = await db.from("bookings").insert(row).select().single();
    if (error) return { ok: false, reason: error.code === "23P01" ? "taken" : "error" }; // exclusion_violation
    return { ok: true, booking: data as Booking };
  }
  if (mem.bookings.some((x) => x.master_id === row.master_id && x.status !== "cancelled" && +new Date(x.starts_at) < b.end && +new Date(x.ends_at) > b.start)) return { ok: false, reason: "taken" };
  const booking: Booking = { ...row, id: crypto.randomUUID(), status: "new", cancel_token: crypto.randomUUID(), reminded_24h: false, reminded_2h: false };
  mem.bookings.push(booking);
  return { ok: true, booking };
}

export async function getBooking(by: { id?: string; token?: string }): Promise<Booking | null> {
  const db = sb();
  if (db) {
    const q = db.from("bookings").select("*");
    const { data } = await (by.id ? q.eq("id", by.id) : q.eq("cancel_token", by.token!)).maybeSingle();
    return (data as Booking) ?? null;
  }
  return mem.bookings.find((x) => (by.id ? x.id === by.id : x.cancel_token === by.token)) ?? null;
}

export async function setBookingStatus(id: string, status: Status): Promise<Booking | null> {
  const db = sb();
  if (db) { const { data } = await db.from("bookings").update({ status }).eq("id", id).select().maybeSingle(); return (data as Booking) ?? null; }
  const b = mem.bookings.find((x) => x.id === id); if (b) b.status = status; return b ?? null;
}
