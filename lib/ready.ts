declare global { interface Window { __ready?: boolean; __lenis?: import("lenis").default; __vel?: number } }
/** Резолвиться, коли прелоадер закінчився (або його пропущено). */
export const whenReady = () =>
  new Promise<void>((res) => {
    if (window.__ready) return res();
    window.addEventListener("preloader:done", () => res(), { once: true });
  });
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
