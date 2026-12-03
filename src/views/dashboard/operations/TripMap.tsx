/* Mapa SVG de rutas desde Quito: arcos por viaje, pines numerados y encuadre animado. */
import { useEffect, useRef, useState } from "react";
import type { Trip } from "@/types/agency";
import { DEST, SEM, ST, UIO } from "@/data/seed";
import { LAND_D, MH, MW, MX, MY, easeOut } from "@/data/worldMap";
import { route } from "@/lib/agency";
import { PlaneOnPath } from "@/components/ui/primitives";

export type MapScope = "ajustar" | "americas" | "mundo";
export type HoverSource = "map" | "list";
/** [lngMin, lngMax, latMin, latMax] */
type Region = [number, number, number, number];
/** viewBox: [x, y, ancho, alto] */
type Box = number[];

const REGION: Record<Exclude<MapScope, "ajustar">, Region> = { americas: [-100, -60, -6, 32], mundo: [-125, 150, -45, 62] };

function regionBox(scope: MapScope, trips: Trip[], cw: number, ch: number): Box {
  let r: Region;
  if (scope === "ajustar") {
    const pts = [UIO, ...trips.map((t) => DEST[t.destKey])];
    const lo = pts.map((p) => p.lng),
      la = pts.map((p) => p.lat);
    r = [Math.min(...lo) - 9, Math.max(...lo) + 9, Math.min(...la) - 11, Math.max(...la) + 9];
    if (r[1] - r[0] < 36) {
      const c = (r[0] + r[1]) / 2;
      r = [c - 18, c + 18, r[2], r[3]];
    }
  } else {
    r = REGION[scope];
  }
  let x = MX(r[0]),
    w = MX(r[1]) - x,
    y = MY(r[3]),
    h = MY(r[2]) - y;
  const A = cw / ch;
  if (w / h < A) {
    const nw = h * A;
    x -= (nw - w) / 2;
    w = nw;
  } else {
    const nh = w / A;
    y -= (nh - h) / 2;
    h = nh;
  }
  if (scope === "ajustar") {
    x -= w * 0.06;
    y -= h * 0.06;
    w *= 1.12;
    h *= 1.12;
  }
  return [x, y, w, h];
}

interface Props {
  trips: Trip[];
  /** Número de orden de cada viaje (por pnr), compartido con la lista. */
  num: Record<string, number>;
  hover: string | null;
  setHover: (pnr: string | null, from?: HoverSource) => void;
  onPick: (pnr: string) => void;
  scope: MapScope;
}

export function TripMap({ trips, num, hover, setHover, onPick, scope }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ cw: 640, ch: 600 });
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const r = e.contentRect;
      if (r.width > 10 && r.height > 10) setSize({ cw: r.width, ch: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const key =
    scope === "ajustar"
      ? trips
          .map((t) => t.destKey)
          .sort()
          .join()
      : "";
  const [box, setBox] = useState<Box>(() => regionBox(scope, trips, size.cw, size.ch));
  const boxRef = useRef<Box>(box);
  useEffect(() => {
    const from = boxRef.current,
      to = regionBox(scope, trips, size.cw, size.ch),
      t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 400),
        e = easeOut(p),
        b = from.map((v, i) => v + (to[i] - v) * e);
      boxRef.current = b;
      setBox(b);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` resume los destinos; `trips` cambia de identidad en cada render
  }, [scope, size.cw, size.ch, key]);
  const k = box[2] / size.cw,
    o = { x: MX(UIO.lng), y: MY(UIO.lat) };
  const deg = (box[2] / MW) * 275,
    ps = Math.max(0.62, Math.min(1, 70 / deg)),
    pr = 9 * ps;
  const byDest: Record<string, string[]> = {};
  trips.forEach((t) => {
    (byDest[t.destKey] = byDest[t.destKey] || []).push(t.pnr);
  });
  const pos = (t: Trip) => {
    const d = DEST[t.destKey],
      arr = byDest[t.destKey],
      j = arr.indexOf(t.pnr),
      sep = pr * 2.5 * k;
    return { x: MX(d.lng) - j * sep * 0.8, y: MY(d.lat) + j * sep * 0.6 };
  };
  return (
    <div ref={wrapRef} className="absolute inset-0">
      <svg viewBox={box.map((v) => v.toFixed(2)).join(" ")} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa de rutas desde Quito" style={{ display: "block", background: "#F8F8F4" }}>
        <rect x={-MW} y={-MH} width={MW * 3} height={MH * 3} fill="#F8F8F4" />
        {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((g) => (
          <line key={"x" + g} x1={MX(g)} y1={-MH} x2={MX(g)} y2={MH * 2} stroke="#EDEDE6" strokeWidth={k} />
        ))}
        {[-60, -30, 0, 30, 60].map((g) => (
          <line key={"y" + g} x1={-MW} y1={MY(g)} x2={MW * 2} y2={MY(g)} stroke={g === 0 ? "#D2D2C8" : "#EDEDE6"} strokeWidth={k} strokeDasharray={g === 0 ? `${4 * k} ${5 * k}` : undefined} />
        ))}
        <path d={LAND_D} fill="#EFEFE8" stroke="#D2D2C8" strokeWidth={k} strokeLinejoin="round" />
        {trips.map((t) => {
          const p = pos(t),
            dist = Math.hypot(p.x - o.x, p.y - o.y),
            cx = (o.x + p.x) / 2,
            cy = (o.y + p.y) / 2 - Math.min(150, dist * 0.32 + 8);
          const lead = t.status === "lead",
            col = lead ? "#6E6E64" : SEM[ST[t.status][1]],
            on = hover === t.pnr,
            dim = !!hover && !on;
          return (
            <path
              key={"a" + t.pnr}
              className={lead ? "arc-fade" : "arc-draw"}
              pathLength="1"
              d={`M${o.x},${o.y} Q${cx},${cy} ${p.x},${p.y}`}
              fill="none"
              stroke={col}
              strokeWidth={(on ? 3.2 : 2) * k}
              strokeLinecap="round"
              strokeDasharray={lead ? "0.012 0.012" : "1"}
              style={{ opacity: dim ? 0.15 : 1, transition: "opacity .3s ease-out, stroke-width .3s ease-out" }}
            />
          );
        })}
        {trips
          .filter((t) => t.pnr === hover)
          .map((t) => {
            const p = pos(t),
              dist = Math.hypot(p.x - o.x, p.y - o.y),
              cx = (o.x + p.x) / 2,
              cy = (o.y + p.y) / 2 - Math.min(150, dist * 0.32 + 8);
            const d = `M${o.x},${o.y} Q${cx},${cy} ${p.x},${p.y}`;
            return (
              <g key={"flow" + t.pnr}>
                <path className="flow" pathLength="1" d={d} fill="none" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth={1.1 * k} strokeLinecap="round" strokeDasharray="0.012 0.038" style={{ pointerEvents: "none" }} />
                <PlaneOnPath o={o} c={{ x: cx, y: cy }} p={p} k={k} />
              </g>
            );
          })}
        <circle cx={o.x} cy={o.y} r={7 * k} fill="#14140F" />
        <circle cx={o.x} cy={o.y} r={12 * k} fill="none" stroke="#14140F" strokeWidth={k} />
        <text x={o.x + 15 * k} y={o.y + 20 * k} fontSize={13 * k} fontWeight="600" fill="#14140F" fontFamily="JetBrains Mono, monospace" paintOrder="stroke" stroke="#F8F8F4" strokeWidth={3 * k}>
          UIO · Quito
        </text>
        {trips.map((t) => {
          const p = pos(t),
            lead = t.status === "lead",
            col = lead ? "#6E6E64" : SEM[ST[t.status][1]],
            on = hover === t.pnr,
            dim = !!hover && !on,
            r = (on ? pr * 1.22 : pr) * k;
          return (
            <g
              key={"p" + t.pnr}
              className="cursor-pointer"
              style={{ opacity: dim ? 0.3 : 1, transition: "opacity .3s ease-out" }}
              onMouseEnter={() => setHover(t.pnr, "map")}
              onMouseLeave={() => setHover(null)}
              onClick={() => onPick(t.pnr)}
              role="button"
              tabIndex={0}
              aria-label={`${t.pnr} ${route(t)}`}
              onKeyDown={(e) => {
                if (e.key === "Enter") onPick(t.pnr);
              }}
            >
              <circle cx={p.x} cy={p.y} r={r} fill={on ? col : "#FFFFFF"} stroke={col} strokeWidth={2 * k} style={{ transition: "r .3s ease-out, fill .3s ease-out" }} />
              <text x={p.x} y={p.y + 3.8 * ps * k} fontSize={11 * ps * k} fontWeight="700" textAnchor="middle" fill={on && col !== SEM.warn ? "#FFFFFF" : "#14140F"} fontFamily="Plus Jakarta Sans, sans-serif">
                {num[t.pnr]}
              </text>
              {(!byDest[t.destKey] || byDest[t.destKey][0] === t.pnr) && (
                <text
                  x={MX(DEST[t.destKey].lng)}
                  y={p.y - (pr + 6) * k}
                  fontSize={Math.max(9.5, 12 * ps) * k}
                  fontWeight="600"
                  textAnchor="middle"
                  fill="#14140F"
                  fontFamily="JetBrains Mono, monospace"
                  paintOrder="stroke"
                  stroke="#F8F8F4"
                  strokeWidth={3 * k}
                >
                  {DEST[t.destKey].c}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
