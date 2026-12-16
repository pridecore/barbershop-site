export type Preset = { serviceId?: string; masterId?: string };
const subs = new Set<(p: Preset) => void>();
export const onPreset = (fn: (p: Preset) => void) => { subs.add(fn); return () => { subs.delete(fn); }; };

/** Передає вибір у форму запису й скролить до неї. */
export function presetBooking(p: Preset) {
  subs.forEach((f) => f(p));
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: string, o?: object) => void } }).__lenis;
  lenis ? lenis.scrollTo("#booking", { offset: -20 }) : document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
}
