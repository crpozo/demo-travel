import { useEffect, useRef, useState } from "react";
import type { DestKey } from "@/types/agency";
import { DEST, UIO } from "@/data/seed";
import { LAND_D, MX, MY } from "@/data/worldMap";
import { fmt } from "@/lib/format";
import { PlaneOnPath } from "@/components/ui/primitives";
import { EXKEYS, EXPLORE, explorePkg, type ExploreFilters } from "./catalog";

interface Props {
  /** Destino seleccionado. */
  sel: DestKey;
  onPick: (k: DestKey) => void;
  F: ExploreFilters;
}

/** Mapa de reserva: rutas desde Quito a cada destino con su precio "desde". */
export function ExploreMap({ sel, onPick, F }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [pw, setPw] = useState(720);
  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      if (e && e.contentRect.width > 10) setPw(e.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const x0 = MX(-118),
    x1 = MX(64),
    y0 = MY(52),
    y1 = MY(-22),
    W = x1 - x0,
    H = y1 - y0,
    k = W / pw;
  const o = { x: MX(UIO.lng), y: MY(UIO.lat) };
  return (
    <div ref={wrap} className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`${x0} ${y0} ${W} ${H}`} width="100%" height="100%" role="img" aria-label="Mapa de destinos desde Quito" style={{ display: "block", background: "#F8F8F4", position: "absolute", inset: 0 }}>
        {[-90, -60, -30, 0, 30, 60].map((g) => (
          <line key={"x" + g} x1={MX(g)} y1={y0} x2={MX(g)} y2={y1} stroke="#EDEDE6" strokeWidth={k} />
        ))}
        {[-15, 0, 15, 30, 45].map((g) => (
          <line key={"y" + g} x1={x0} y1={MY(g)} x2={x1} y2={MY(g)} stroke={g === 0 ? "#D2D2C8" : "#EDEDE6"} strokeWidth={k} strokeDasharray={g === 0 ? `${4 * k} ${5 * k}` : undefined} />
        ))}
        <path d={LAND_D} fill="#EFEFE8" stroke="#D2D2C8" strokeWidth={k} strokeLinejoin="round" />
        {EXKEYS.map((key) => {
          const d = DEST[key],
            p = { x: MX(d.lng), y: MY(d.lat) },
            dist = Math.hypot(p.x - o.x, p.y - o.y),
            c = { x: (o.x + p.x) / 2, y: (o.y + p.y) / 2 - Math.min(120, dist * 0.3 + 6) },
            on = sel === key;
          return (
            <g key={"r" + key}>
              <path
                d={`M${o.x},${o.y} Q${c.x},${c.y} ${p.x},${p.y}`}
                fill="none"
                stroke={on ? "#14140F" : "#B4B4AA"}
                strokeWidth={(on ? 2 : 1.1) * k}
                strokeDasharray={on ? undefined : `${3 * k} ${4 * k}`}
                style={{ transition: "stroke .28s cubic-bezier(.22,1,.36,1)" }}
              />
              {on && <PlaneOnPath o={o} c={c} p={p} k={k * 1.1} dur={2400} />}
            </g>
          );
        })}
        <circle cx={o.x} cy={o.y} r={6 * k} fill="#14140F" />
        <text x={o.x + 10 * k} y={o.y + 16 * k} fontSize={12 * k} fontWeight="600" fill="#14140F" paintOrder="stroke" stroke="#F8F8F4" strokeWidth={3 * k}>
          Quito
        </text>
        {EXKEYS.map((key) => {
          const d = DEST[key],
            E = EXPLORE[key],
            p = { x: MX(d.lng), y: MY(d.lat) },
            on = sel === key,
            pp = explorePkg(key, F).pp;
          return (
            <g
              key={key}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={`${d.n}, desde ${fmt(pp)} por persona`}
              onClick={() => onPick(key)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onPick(key);
                }
              }}
            >
              <circle cx={p.x} cy={p.y} r={(on ? 9 : 7) * k} fill={on ? "#14140F" : "#FFFFFF"} stroke="#14140F" strokeWidth={1.6 * k} style={{ transition: "r .2s cubic-bezier(.22,1,.36,1), fill .2s cubic-bezier(.22,1,.36,1)" }} />
              <text x={p.x + E.lab[0] * k} y={p.y + E.lab[1] * k} textAnchor={E.lab[2]} fontSize={12.5 * k} fontWeight="600" fill="#14140F" paintOrder="stroke" stroke="#F8F8F4" strokeWidth={3.5 * k}>
                {d.n.replace(" y Riviera Maya", "").replace(" y Abu Dabi", "").replace(" y España", "")}
              </text>
              <text x={p.x + E.lab[0] * k} y={p.y + (E.lab[1] + 14) * k} textAnchor={E.lab[2]} fontSize={11 * k} fill="#6E6E64" paintOrder="stroke" stroke="#F8F8F4" strokeWidth={3.5 * k}>
                {"desde "}
                {fmt(pp)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
