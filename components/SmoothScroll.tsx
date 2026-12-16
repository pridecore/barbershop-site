"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reduced } from "../lib/ready";

export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    window.__lenis = lenis;
    const edge = document.getElementById("ca-edge");
    lenis.on("scroll", (l: Lenis) => {
      ScrollTrigger.update();
      window.__vel = l.velocity;
      if (edge) edge.style.opacity = String(Math.min(Math.abs(l.velocity) / 45, 0.85));
    });
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    if (document.documentElement.classList.contains("is-loading")) lenis.stop();
    const go = () => lenis.start();
    window.addEventListener("preloader:done", go);
    return () => { window.removeEventListener("preloader:done", go); gsap.ticker.remove(tick); lenis.destroy(); window.__lenis = undefined; };
  }, []);
  return <div id="ca-edge" className="ca-edge" aria-hidden />;
}
