import { getDays } from "./db";
import { slotStarts } from "./slots";
import { kyivDate, kyivTime } from "./time";

export type Slot = { start: number; label: string; masters: string[] };

/** Вільні слоти на дату: об'єднання по майстрах, кожен слот знає, хто вільний. */
export async function findSlots(masterIds: string[], date: string, duration: number, now = Date.now()): Promise<Slot[]> {
  const days = await getDays(masterIds, date);
  const map = new Map<number, string[]>();
  for (const id of masterIds) {
    const d = days[id];
    if (!d?.hours) continue;
    for (const t of slotStarts({ date, open: d.hours.open, close: d.hours.close, busy: d.busy, duration, now })) map.set(t, [...(map.get(t) ?? []), id]);
  }
  return [...map].sort((a, b) => a[0] - b[0]).map(([start, masters]) => ({ start, label: kyivTime(start), masters }));
}

/** Перевіряє конкретний час і повертає майстра, який вільний (для "будь-який" — першого). */
export async function pickMaster(masterIds: string[], start: number, duration: number) {
  const slots = await findSlots(masterIds, kyivDate(start), duration);
  return slots.find((s) => s.start === start)?.masters[0] ?? null;
}
