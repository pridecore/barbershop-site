import { revalidatePath } from "next/cache";
import { getBooking, setBookingStatus } from "../../../lib/db";
import { kyivLong } from "../../../lib/time";
import { tg } from "../../../lib/notify";

export const metadata = { title: "Скасування запису — Blade Club", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Cancel({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const b = /^[0-9a-f-]{36}$/.test(token) ? await getBooking({ token }) : null;
  async function cancel() {
    "use server";
    const cur = await getBooking({ token });
    if (!cur || cur.status === "cancelled" || +new Date(cur.starts_at) < Date.now()) return;
    await setBookingStatus(cur.id, "cancelled");
    if (process.env.TELEGRAM_FALLBACK_CHAT_ID) await tg("sendMessage", { chat_id: process.env.TELEGRAM_FALLBACK_CHAT_ID, text: `Скасовано: ${cur.name}, ${kyivLong(+new Date(cur.starts_at))}` });
    revalidatePath(`/cancel/${token}`);
  }
  return (
    <main className="mx-auto grid min-h-svh max-w-xl place-content-center gap-6 px-6">
      <p className="tc">Blade Club · запис</p>
      {!b ? <h1 className="font-display text-4xl font-black uppercase">Запис не знайдено</h1> : b.status === "cancelled" ? <h1 className="font-display text-4xl font-black uppercase">Запис скасовано</h1> : (
        <>
          <h1 className="font-display text-4xl font-black uppercase">Скасувати запис?</h1>
          <p className="text-lg">{kyivLong(+new Date(b.starts_at))}<br /><span className="mono text-mute">{b.total} ₴</span></p>
          {+new Date(b.starts_at) < Date.now() ? <p className="text-mute">Візит уже минув.</p> : <form action={cancel}><button className="btn-lime">Так, скасувати</button></form>}
        </>
      )}
      <a href="/" className="text-mute underline">На головну</a>
    </main>
  );
}
