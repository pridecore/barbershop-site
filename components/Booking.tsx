"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Slice from "./Slice";
import Timecode from "./Timecode";
import { money, type Master, type Service } from "../lib/data";
import { formSchema, maskPhone, normalizePhone, type FormValues } from "../lib/validation";
import { addDays, kyivDate, kyivLong } from "../lib/time";
import { onPreset } from "../lib/bookingStore";

type Slot = { start: number; label: string; masters: string[] };
const STEPS = ["Послуги", "Майстер", "Час", "Контакти", "Підтвердження"];
const dayLabel = (d: string) => { const x = new Date(`${d}T12:00:00Z`); return { wd: new Intl.DateTimeFormat("uk-UA", { weekday: "short", timeZone: "UTC" }).format(x), n: x.getUTCDate(), m: new Intl.DateTimeFormat("uk-UA", { month: "short", timeZone: "UTC" }).format(x) }; };

function Film({ step }: { step: number }) {
  return (
    <ol className="mb-10 grid grid-cols-5 gap-1.5" aria-label="Кроки запису">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === step ? "step" : undefined} className={`relative border px-1 pb-2 pt-4 text-center transition-colors ${i === step ? "border-lime bg-lime/10" : i < step ? "border-bone/40" : "border-steel"}`}>
          <span className="perf absolute inset-x-0 top-0 h-2.5 opacity-60" aria-hidden />
          <span className={`mono text-[11px] ${i === step ? "text-lime" : "text-mute"}`}>{String(i + 1).padStart(2, "0")}</span>
          <span className="sr-only md:not-sr-only md:block md:text-xs md:text-bone/80">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Booking({ services, masters }: { services: Service[]; masters: Master[] }) {
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const [master, setMaster] = useState("any");
  const [days, setDays] = useState<string[]>([]);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ cancelUrl: string } | null>(null);

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { name: "", phone: "+380", email: "", comment: "" }, mode: "onTouched" });
  const chosen = useMemo(() => services.filter((s) => sel.includes(s.id)), [services, sel]);
  const total = chosen.reduce((a, s) => a + s.price, 0), duration = chosen.reduce((a, s) => a + s.duration, 0);

  useEffect(() => { const t = kyivDate(Date.now()); setDays(Array.from({ length: 14 }, (_, i) => addDays(t, i))); setDate(kyivDate(Date.now())); }, []);
  useEffect(() => onPreset((p) => { if (p.serviceId) { setSel([p.serviceId]); setStep(1); } if (p.masterId) setMaster(p.masterId); setDone(null); }), []);

  useEffect(() => {
    if (step !== 2 || !date || !sel.length) return;
    const ac = new AbortController();
    setSlots(null); setSlot(null);
    fetch(`/api/slots?date=${date}&master=${master}&services=${sel.join(",")}`, { signal: ac.signal })
      .then((r) => r.json()).then((j) => (j.slots ? setSlots(j.slots) : setErr("Не вдалося завантажити слоти. Спробуйте ще раз."))).catch(() => {});
    return () => ac.abort();
  }, [step, date, master, sel]);

  const canNext = [sel.length > 0, true, !!slot, true, true][step];
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const go = (n: number) => { setErr(""); setStep(n); };
  const next = () => (step === 3 ? form.handleSubmit(() => go(4))() : go(step + 1));

  async function submit() {
    setBusy(true); setErr("");
    const v = form.getValues();
    const r = await fetch("/api/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ serviceIds: sel, masterId: master, start: slot!.start, name: v.name, phone: normalizePhone(v.phone), email: v.email, comment: v.comment, website: (document.getElementById("hp") as HTMLInputElement)?.value ?? "" }) }).catch(() => null);
    setBusy(false);
    if (r?.ok) return setDone(await r.json());
    if (r?.status === 409) { setErr("Цей час щойно зайняли. Оберіть інший."); return go(2); }
    setErr("Не вийшло записати. Спробуйте ще раз або напишіть нам у Telegram.");
  }

  const masterName = master === "any" ? "Будь-який вільний" : masters.find((m) => m.id === master)?.name;
  const slide = { initial: { opacity: 0, x: 40 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 }, transition: { duration: 0.3 } };

  return (
    <section id="booking" className="relative bg-[#0e0e10] px-4 pb-24 pt-40 md:px-10" aria-labelledby="booking-h">
      <Timecode t="00:03:15" label="Сцена 05 — Запис" />
      <Slice lines={["Запис"]} className="h-section mb-12" />
      <h2 id="booking-h" className="sr-only">Онлайн-запис</h2>

      <div className="relative mx-auto max-w-3xl">
        {done ? (
          <div className="relative overflow-hidden py-24 text-center" role="status">
            {[0, 1].map((h) => (
              <motion.div key={h} aria-hidden className="perf absolute inset-x-0 z-10 bg-steel" style={{ [h ? "bottom" : "top"]: 0, height: "50%", clipPath: h ? "polygon(0 30%,100% 0,100% 100%,0 100%)" : "polygon(0 0,100% 0,100% 70%,0 100%)" }}
                initial={{ y: 0 }} animate={{ y: h ? "105%" : "-105%" }} transition={{ duration: 1.1, delay: 0.25, ease: [0.76, 0, 0.24, 1] }} />
            ))}
            <p className="tc">Стоп. Знято.</p>
            <h3 className="mt-4 font-display text-5xl font-black uppercase md:text-7xl">Записано</h3>
            <p className="mx-auto mt-6 max-w-md text-lg">{kyivLong(slot!.start)}<br /><span className="text-mute">Підтвердження прийде на вашу пошту.</span></p>
            <a href={done.cancelUrl} className="mt-8 inline-block text-sm text-mute underline">Скасувати запис</a>
          </div>
        ) : (
          <>
            <Film step={step} />
            <div className="min-h-[360px]">
              <AnimatePresence mode="wait">
                <motion.div key={step} {...slide}>
                  {step === 0 && (
                    <fieldset>
                      <legend className="mb-4 text-xl font-semibold">Що робимо?</legend>
                      <div className="space-y-2">
                        {services.map((s) => (
                          <label key={s.id} className={`flex min-h-16 cursor-pointer items-center gap-4 border px-4 py-3 transition-colors ${sel.includes(s.id) ? "border-lime bg-lime/10" : "border-steel hover:border-bone/50"}`}>
                            <input type="checkbox" className="peer sr-only" checked={sel.includes(s.id)} onChange={() => toggle(s.id)} />
                            <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center border ${sel.includes(s.id) ? "border-lime bg-lime text-black" : "border-mute"}`}>{sel.includes(s.id) && "✓"}</span>
                            <span className="flex-1 font-semibold peer-focus-visible:underline">{s.title}</span>
                            <span className="mono text-sm text-mute">{s.duration} хв</span>
                            <span className="mono w-20 text-right">{money(s.price)}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  {step === 1 && (
                    <fieldset>
                      <legend className="mb-4 text-xl font-semibold">До кого?</legend>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {[{ id: "any", name: "Будь-який вільний", role: "Найближчий вільний час" }, ...masters.map((m) => ({ id: m.id, name: m.name, role: m.role }))].map((m) => (
                          <button type="button" key={m.id} aria-pressed={master === m.id} onClick={() => setMaster(m.id)} className={`min-h-20 border px-4 py-3 text-left transition-colors ${master === m.id ? "border-lime bg-lime/10" : "border-steel hover:border-bone/50"}`}>
                            <span className="block font-semibold">{m.name}</span><span className="text-sm text-mute">{m.role}</span>
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  {step === 2 && (
                    <div>
                      <p className="mb-4 text-xl font-semibold">Коли?</p>
                      <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-3" role="listbox" aria-label="Дата">
                        {days.map((d) => { const l = dayLabel(d); return (
                          <button type="button" role="option" aria-selected={date === d} key={d} onClick={() => setDate(d)} className={`min-h-20 w-16 shrink-0 snap-start border text-center transition-colors ${date === d ? "border-lime bg-lime text-black" : "border-steel hover:border-bone/50"}`}>
                            <span className="block text-xs uppercase opacity-70">{l.wd}</span><span className="mono block text-xl font-semibold">{l.n}</span><span className="block text-xs opacity-70">{l.m}</span>
                          </button>); })}
                      </div>
                      <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4" aria-live="polite">
                        {slots === null && !err && Array.from({ length: 8 }, (_, i) => <div key={i} className="h-12 animate-pulse bg-steel/60" />)}
                        {slots?.map((s) => (
                          <button type="button" key={s.start} aria-pressed={slot?.start === s.start} onClick={() => setSlot(s)} className={`mono min-h-12 border text-base transition-colors ${slot?.start === s.start ? "border-lime bg-lime text-black" : "border-steel hover:border-bone/50"}`}>{s.label}</button>
                        ))}
                      </div>
                      {slots?.length === 0 && <p className="mt-4 text-mute">На цей день вільних слотів немає. Спробуйте інший.</p>}
                    </div>
                  )}
                  {step === 3 && (
                    <form className="space-y-4" onSubmit={(e) => e.preventDefault()} noValidate>
                      <p className="text-xl font-semibold">Як з вами зв'язатися?</p>
                      <input id="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                      {([["name", "Ім'я", "text", "given-name"], ["phone", "Телефон", "tel", "tel"], ["email", "Email для підтвердження", "email", "email"]] as const).map(([k, label, type, ac]) => (
                        <div key={k}>
                          <label htmlFor={`f-${k}`} className="mb-1.5 block text-sm text-mute">{label}</label>
                          <input id={`f-${k}`} type={type} autoComplete={ac} inputMode={k === "phone" ? "tel" : undefined} className="field" aria-invalid={!!form.formState.errors[k]} aria-describedby={`e-${k}`}
                            {...form.register(k, k === "phone" ? { onChange: (e) => form.setValue("phone", maskPhone(e.target.value), { shouldValidate: form.formState.touchedFields.phone }) } : undefined)} />
                          <p id={`e-${k}`} className="mt-1 text-sm text-[#ff8a8a]" role="alert">{form.formState.errors[k]?.message}</p>
                        </div>
                      ))}
                      <div>
                        <label htmlFor="f-comment" className="mb-1.5 block text-sm text-mute">Коментар (необов'язково)</label>
                        <textarea id="f-comment" rows={3} className="field py-3" {...form.register("comment")} />
                      </div>
                    </form>
                  )}
                  {step === 4 && slot && (
                    <div>
                      <p className="mb-4 text-xl font-semibold">Перевірте кадр</p>
                      <dl className="divide-y divide-steel border-y border-steel">
                        {[["Послуги", chosen.map((s) => s.title).join(" + ")], ["Майстер", masterName], ["Коли", kyivLong(slot.start)], ["Тривалість", `${duration} хв`], ["Клієнт", `${form.getValues("name")} · ${form.getValues("phone")}`], ["До сплати у барбершопі", money(total)]].map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-6 py-3"><dt className="text-mute">{k}</dt><dd className="mono text-right">{v}</dd></div>
                        ))}
                      </dl>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            {err && <p className="mt-4 text-[#ff8a8a]" role="alert">{err}</p>}

            <div className="sticky bottom-0 -mx-4 mt-8 flex items-center justify-between gap-4 border-t border-steel bg-[#0e0e10]/95 px-4 py-4 backdrop-blur md:mx-0 md:px-0">
              <div className="mono text-sm leading-tight"><span className="text-mute">{duration ? `${duration} хв` : "—"}</span><br /><span className="text-lg">{money(total)}</span></div>
              <div className="flex gap-3">
                {step > 0 && <button type="button" onClick={() => go(step - 1)} className="btn-ghost">Назад</button>}
                {step < 4 ? <button type="button" disabled={!canNext} onClick={next} data-cursor="book" className="btn-lime">Далі</button>
                  : <button type="button" disabled={busy} onClick={submit} data-cursor="book" className="btn-lime">{busy ? "Записуємо…" : "Підтвердити"}</button>}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
