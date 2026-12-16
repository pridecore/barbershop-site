"use client";
import { useEffect, useRef } from "react";

const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS = `precision mediump float;varying vec2 v;uniform sampler2D A,B;uniform float P,T;uniform vec2 M,SA,SB;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec4 tex(sampler2D s,vec2 uv,vec2 sc){return texture2D(s,(uv-.5)*sc+.5);}
void main(){
  float d=distance(v,M);
  float ns=n(v*5.+T*.25);
  float m=smoothstep(0.,.45,P*1.7-d*1.1-ns*.5);
  float wob=sin(m*3.14159);
  vec2 disp=vec2(n(v*7.+T*.4)-.5,n(v*7.+9.-T*.4)-.5)*.14*wob+(v-M)*.06*wob;
  vec4 a=tex(A,v+disp,SA),b=tex(B,v-disp,SB);
  vec4 c=mix(a,b,m);
  float edge=pow(1.-abs(m-.5)*2.,5.);
  c.rgb+=edge*vec3(.55,.58,.62);
  c.rgb=mix(vec3(.055,.055,.063),c.rgb,max(c.a,0.));
  gl_FragColor=vec4(c.rgb,1.);
}`;

/** Фото "тане" як рідкий метал: displacement-шейдер, перемикає зображення A ↔ B під курсором. */
export default function LiquidImage({ a, b, alt, className = "" }: { a: string; b: string; alt: string; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ target: number; mouse: [number, number]; start: () => void } | null>(null);

  useEffect(() => {
    const wrapEl = wrap.current!, canvas = cv.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let started = false, raf = 0, ro: ResizeObserver | undefined, gl: WebGLRenderingContext | null = null;
    const state = { target: 0, p: 0, mouse: [0.5, 0.5] as [number, number], start: () => {} };
    api.current = state;

    const init = () => {
      if (started) return; started = true;
      gl = canvas.getContext("webgl", { antialias: false, alpha: false });
      if (!gl) return;
      const sh = (t: number, s: string) => { const o = gl!.createShader(t)!; gl!.shaderSource(o, s); gl!.compileShader(o); return o; };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = (n: string) => gl!.getUniformLocation(pr, n);
      const sizes: [number, number][] = [[1, 1], [1, 1]];
      const load = (src: string, unit: number) => new Promise<void>((res) => {
        const img = new Image(); img.crossOrigin = "anonymous";
        img.onload = () => {
          const t = gl!.createTexture(); gl!.activeTexture(gl!.TEXTURE0 + unit); gl!.bindTexture(gl!.TEXTURE_2D, t);
          gl!.pixelStorei(gl!.UNPACK_FLIP_Y_WEBGL, true);
          gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, img);
          for (const [k, val] of [[gl!.TEXTURE_MIN_FILTER, gl!.LINEAR], [gl!.TEXTURE_MAG_FILTER, gl!.LINEAR], [gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE], [gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE]] as const) gl!.texParameteri(gl!.TEXTURE_2D, k, val);
          sizes[unit] = [img.naturalWidth || 1, img.naturalHeight || 1]; res();
        };
        img.onerror = () => res(); img.src = src;
      });
      gl.uniform1i(U("A"), 0); gl.uniform1i(U("B"), 1);
      const fit = () => {
        const r = wrapEl.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 1.5);
        canvas.width = Math.max(2, r.width * dpr); canvas.height = Math.max(2, r.height * dpr); gl!.viewport(0, 0, canvas.width, canvas.height);
      };
      ro = new ResizeObserver(fit); ro.observe(wrapEl); fit();
      const cover = (i: number): [number, number] => { const ca = canvas.width / canvas.height, ia = sizes[i][0] / sizes[i][1]; return ca > ia ? [1, ia / ca] : [ca / ia, 1]; };
      const t0 = performance.now();
      const frame = () => {
        state.p += (state.target - state.p) * 0.07;
        const sa = cover(0), sb = cover(1);
        gl!.uniform1f(U("P")!, state.p); gl!.uniform1f(U("T")!, (performance.now() - t0) / 1000);
        gl!.uniform2f(U("M")!, state.mouse[0], state.mouse[1]); gl!.uniform2f(U("SA")!, sa[0], sa[1]); gl!.uniform2f(U("SB")!, sb[0], sb[1]);
        gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
        raf = state.target === 0 && state.p < 0.002 ? 0 : requestAnimationFrame(frame);
      };
      state.start = () => { if (!raf) raf = requestAnimationFrame(frame); };
      Promise.all([load(a, 0), load(b, 1)]).then(() => { canvas.style.opacity = "1"; state.start(); });
    };
    state.start = init;
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); gl?.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, [a, b]);

  const hover = (e: React.PointerEvent, on: boolean) => {
    const s = api.current; if (!s) return;
    s.start();
    const r = wrap.current!.getBoundingClientRect();
    s.mouse = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    s.target = on ? 1 : 0; s.start();
  };
  return (
    <div
      ref={wrap} className={`relative overflow-hidden bg-steel ${className}`}
      onPointerEnter={(e) => e.pointerType !== "touch" && hover(e, true)} onPointerMove={(e) => { if (api.current) { const r = wrap.current!.getBoundingClientRect(); api.current.mouse = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; } }} onPointerLeave={(e) => e.pointerType !== "touch" && hover(e, false)}
      onPointerUp={(e) => e.pointerType === "touch" && hover(e, !api.current?.target)}
    >
      <img src={a} alt={alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
      <canvas ref={cv} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300" aria-hidden />
    </div>
  );
}
