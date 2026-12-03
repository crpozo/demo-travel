/* Piezas comunes del sistema visual: estados, tiras de métricas, secciones y gráficos pequeños. */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { RateParity, SemKey, TripStatusKey } from "@/types/agency";
import { PAR_LBL, SEM, ST } from "@/data/seed";
import { reducedMotion } from "@/lib/format";
import { AnimatedNumber } from "./AnimatedNumber";

/** Permite variables CSS (`--n`, `--h`…) en `style`. */
export type CSSVars = CSSProperties & Record<`--${string}`, string | number>;

export function Dot({ k, size = 7 }: { k: SemKey | string; size?: number }) {
  return <span className="inline-block rounded-full shrink-0" style={{ width: size, height: size, background: (SEM as Record<string, string>)[k] || k }} />;
}

export function Status({ k, children }: { k: SemKey | string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium ink whitespace-nowrap">
      <Dot k={k} />
      {children}
    </span>
  );
}

export const TripStatus = ({ st }: { st: TripStatusKey }) => <Status k={ST[st][1]}>{ST[st][0]}</Status>;

/** Etiqueta de paridad de tarifa frente a portales públicos (OTA). */
export const ParBadge = ({ p }: { p: RateParity }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap" style={{ border: "1px solid #D2D2C8", background: "#FFFFFF", lineHeight: "20px" }}>
    <Dot k={PAR_LBL[p][1]} size={6} />
    {PAR_LBL[p][0]}
  </span>
);

export interface Metric {
  /** Etiqueta. */
  l: ReactNode;
  /** Valor numérico animado… */
  n?: number;
  f?: (x: number) => string;
  /** …o contenido fijo. */
  v?: ReactNode;
}

/** Tira de métricas separadas por líneas de 1px (no tarjetas KPI). */
export function MetricStrip({ items }: { items: Metric[] }) {
  return (
    <div className="ms bb" style={{ "--n": items.length } as CSSVars}>
      {items.map((m, i) => (
        <div key={i} className="sf px-6 py-4 flex flex-col justify-center" style={{ minHeight: 88 }}>
          <div className="tn text-2xl font-semibold ink leading-tight" style={{ letterSpacing: "-.02em" }}>
            {m.n !== undefined ? <AnimatedNumber v={m.n} f={m.f} /> : m.v}
          </div>
          <div className="text-xs mut mt-1">{m.l}</div>
        </div>
      ))}
    </div>
  );
}

export function Section({ title, sub, right, children, pad = true }: { title: ReactNode; sub?: ReactNode; right?: ReactNode; children: ReactNode; pad?: boolean }) {
  return (
    <section className="sf bd rounded-lg overflow-hidden">
      <div className="px-4 py-3 bb flex items-center gap-3 justify-between">
        <div>
          <h2 className="text-sm font-semibold ink" style={{ letterSpacing: "-.01em" }}>
            {title}
          </h2>
          {sub && <p className="text-xs mut">{sub}</p>}
        </div>
        {right}
      </div>
      <div className={pad ? "p-4" : ""}>{children}</div>
    </section>
  );
}

export function KV({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="dv text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-5 gap-3 py-2">
          <dt className="col-span-2 mut">{k}</dt>
          <dd className="col-span-3 ink font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Bar({ pct, color = "#14140F" }: { pct: number; color?: string }) {
  return (
    <div className="w-full sb rounded-xs overflow-hidden" style={{ height: 4 }}>
      <div style={{ width: Math.min(100, pct) + "%", height: "100%", background: color, transition: "width .38s cubic-bezier(.22,1,.36,1)" }} />
    </div>
  );
}

export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>
      <div className="inline-flex items-center bd rounded-md sf">
        <button className="px-2.5 py-1 mut hv" aria-label={"Menos " + label.toLowerCase()} disabled={value <= min} onClick={() => onChange(value - 1)}>
          −
        </button>
        <span className="tn text-sm font-semibold text-center" style={{ minWidth: 22 }} aria-live="polite">
          {value}
        </span>
        <button className="px-2.5 py-1 mut hv" aria-label={"Más " + label.toLowerCase()} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
      </div>
    </div>
  );
}

/* ---------- gráficos pequeños ---------- */
interface Pt {
  x: number;
  y: number;
}
const PLANE_D = "M5.5 0 L-0.8 -1.1 L-2.8 -4.6 L-4 -4.6 L-2.6 -1.1 L-4.7 -0.9 L-5.5 -2.3 L-6.1 -2.3 L-5.6 0 L-6.1 2.3 L-5.5 2.3 L-4.7 0.9 L-2.6 1.1 L-4 4.6 L-2.8 4.6 L-0.8 1.1 Z";

/** Avión que recorre una curva cuadrática SVG (origen `o`, control `c`, destino `p`) a escala `k`. */
export function PlaneOnPath({ o, c, p, k, dur = 2600 }: { o: Pt; c: Pt; p: Pt; k: number; dur?: number }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    if (reducedMotion() || typeof requestAnimationFrame === "undefined") return;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = ((now - t0) % dur) / dur,
        u = 1 - t;
      const x = u * u * o.x + 2 * u * t * c.x + t * t * p.x,
        y = u * u * o.y + 2 * u * t * c.y + t * t * p.y;
      const dx = 2 * u * (c.x - o.x) + 2 * t * (p.x - c.x),
        dy = 2 * u * (c.y - o.y) + 2 * t * (p.y - c.y);
      if (ref.current) ref.current.setAttribute("transform", `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1)}) scale(${k})`);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [o.x, o.y, c.x, c.y, p.x, p.y, k, dur]);
  if (reducedMotion()) return null;
  return (
    <g ref={ref} style={{ pointerEvents: "none" }} transform={`translate(${o.x},${o.y}) scale(${k})`}>
      <path d={PLANE_D} fill="#14140F" />
    </g>
  );
}

const WAVE = Array.from({ length: 18 }, (_, i) => ({ d: 520 + ((i * 137) % 380), dl: (i * 73) % 400, h: 0.35 + ((i * 53) % 60) / 100 }));

/** Ecualizador de voz de 18 barras. */
export function Waveform({ active, color }: { active: boolean; color: string }) {
  return (
    <svg width="104" height="24" viewBox="0 0 104 24" aria-hidden="true" style={{ display: "block" }}>
      {WAVE.map((b, i) => (
        <rect
          key={i}
          className={active ? "wv" : ""}
          x={i * 5.8 + 1}
          y="2"
          width="2.6"
          height="20"
          rx="1.3"
          fill={color}
          style={
            {
              transformBox: "fill-box",
              transformOrigin: "50% 50%",
              transform: active ? `scaleY(${b.h})` : "scaleY(0.1)",
              "--h": b.h,
              animationDuration: b.d + "ms",
              animationDelay: -b.dl + "ms",
              transition: "fill .2s cubic-bezier(.22,1,.36,1), transform .25s cubic-bezier(.22,1,.36,1)",
            } as CSSVars
          }
        />
      ))}
    </svg>
  );
}

/** Código de barras determinista (mismo código, mismas barras). */
export function Barcode({ code, w = 112, h = 40 }: { code: string; w?: number; h?: number }) {
  let x = 0,
    seed = [...code].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const bars: [number, number][] = [];
  while (x < w - 2) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const bw = 1 + ((seed >>> 8) % 3),
      gap = 1 + ((seed >>> 12) % 2);
    if (x + bw > w) break;
    bars.push([x, bw]);
    x += bw + gap;
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" shapeRendering="crispEdges">
      {bars.map(([bx, bw], i) => (
        <rect key={i} x={bx} y="0" width={bw} height={h} fill="#14140F" />
      ))}
    </svg>
  );
}
