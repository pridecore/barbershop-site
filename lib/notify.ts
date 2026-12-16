import { Resend } from "resend";
import { sb, type Booking } from "./db";
import { SERVICES, MASTERS, ADDRESS } from "./data";
import { kyivLong } from "./time";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const site = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const titles = (b: Booking) => b.service_ids.map((id) => SERVICES.find((s) => s.id === id)?.title ?? id).join(", ");
const masterName = (id: string) => MASTERS.find((m) => m.id === id)?.name ?? id;

export async function tg(method: string, body: object) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return;
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) console.error("telegram", method, r.status, await r.text());
}

export const bookingText = (b: Booking) =>
  `<b>Новий запис</b>\n${esc(b.name)} · ${esc(b.phone)}\n${esc(titles(b))} — ${b.total} ₴\n${kyivLong(+new Date(b.starts_at))}\nМайстер: ${esc(masterName(b.master_id))}${b.comment ? `\n«${esc(b.comment)}»` : ""}`;

export async function notifyMaster(b: Booking) {
  let chat = process.env.TELEGRAM_FALLBACK_CHAT_ID;
  const db = sb();
  if (db) { const { data } = await db.from("masters").select("chat_id").eq("id", b.master_id).maybeSingle(); if (data?.chat_id) chat = String(data.chat_id); }
  if (!chat) return;
  await tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: bookingText(b), reply_markup: { inline_keyboard: [[{ text: "Підтвердити", callback_data: `c:${b.id}` }, { text: "Перенести", callback_data: `m:${b.id}` }]] } });
}

const shell = (inner: string) => `<div style="background:#0B0B0C;color:#EDEDED;font-family:Arial,sans-serif;padding:32px;max-width:520px"><p style="font:700 22px Arial;letter-spacing:2px;margin:0 0 24px">BLADE CLUB</p>${inner}<p style="color:#A1A3AA;font-size:13px;margin-top:28px">${ADDRESS}</p></div>`;
async function mail(to: string, subject: string, html: string) {
  if (!process.env.RESEND_API_KEY) return;
  const r = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: process.env.RESEND_FROM || "Blade Club <onboarding@resend.dev>", to, subject, html });
  if (r.error) console.error("resend", r.error);
}
const details = (b: Booking) => `<p style="font-size:18px;margin:0 0 6px">${kyivLong(+new Date(b.starts_at))}</p><p style="margin:0;color:#A1A3AA">${esc(titles(b))} · ${b.total} ₴ · ${esc(masterName(b.master_id))}</p>`;
const cancel = (b: Booking) => `<p style="margin-top:20px"><a href="${site()}/cancel/${b.cancel_token}" style="color:#C6FF3D">Скасувати запис</a></p>`;

export const emailConfirmation = (b: Booking) => mail(b.email, "Запис у Blade Club прийнято", shell(`<p>${esc(b.name)}, ми вас чекаємо.</p>${details(b)}${cancel(b)}`));
export const emailConfirmed = (b: Booking) => mail(b.email, "Майстер підтвердив ваш запис", shell(`<p>Запис підтверджено.</p>${details(b)}${cancel(b)}`));
export const emailReminder = (b: Booking, label: string) => mail(b.email, `Нагадування: ${label} до візиту`, shell(`<p>Нагадуємо про візит.</p>${details(b)}${cancel(b)}`));
