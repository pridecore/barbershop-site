import { kyivToUtc } from "./time";

export type Busy = { s: number; e: number };

/** Чисті слоти: графік мінус зайняті записи, з урахуванням тривалості, кроку й мінімального запасу часу. */
export function slotStarts(o: { date: string; open: string; close: string; busy: Busy[]; duration: number; now: number; step?: number; lead?: number }): number[] {
  const step = (o.step ?? 30) * 60000, dur = o.duration * 60000, lead = (o.lead ?? 60) * 60000;
  const open = kyivToUtc(o.date, o.open), close = kyivToUtc(o.date, o.close);
  const out: number[] = [];
  for (let t = open; t + dur <= close; t += step) {
    if (t < o.now + lead) continue;
    if (o.busy.some((b) => t < b.e && t + dur > b.s)) continue;
    out.push(t);
  }
  return out;
}
