import { NextResponse } from "next/server";
import { getBooking, setBookingStatus } from "../../../lib/db";
import { tg, bookingText, emailConfirmed } from "../../../lib/notify";

// Webhook бота. setWebhook з secret_token = TELEGRAM_WEBHOOK_SECRET (див. README).
export async function POST(req: Request) {
  if (!process.env.TELEGRAM_WEBHOOK_SECRET || req.headers.get("x-telegram-bot-api-secret-token") !== process.env.TELEGRAM_WEBHOOK_SECRET) return new NextResponse("forbidden", { status: 403 });
  const cb = (await req.json().catch(() => null))?.callback_query;
  if (!cb?.data || !cb.message) return NextResponse.json({ ok: true });
  const [act, id] = String(cb.data).split(":");
  const b = id && (await getBooking({ id }));
  if (!b) return NextResponse.json({ ok: true });
  const target = { chat_id: cb.message.chat.id, message_id: cb.message.message_id, parse_mode: "HTML" };

  if (act === "c") {
    const upd = await setBookingStatus(b.id, "confirmed");
    if (upd) await Promise.allSettled([emailConfirmed(upd), tg("editMessageText", { ...target, text: bookingText(upd) + "\n\n✅ Підтверджено" })]);
  } else if (act === "m") {
    await tg("editMessageText", { ...target, text: bookingText(b) + `\n\n🔁 Перенесення: зателефонуйте клієнту ${b.phone}, потім змініть час в адмінці.` });
  }
  await tg("answerCallbackQuery", { callback_query_id: cb.id });
  return NextResponse.json({ ok: true });
}
