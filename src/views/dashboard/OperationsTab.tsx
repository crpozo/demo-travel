/* Operaciones: lista de viajes y mapa de rutas sobre el mismo estado. */
import { useCallback, useRef, useState } from "react";
import type { CSSVars } from "@/components/ui/primitives";
import { Dot, MetricStrip, Status } from "@/components/ui/primitives";
import { SegPill } from "@/components/ui/SegmentedControl";
import { ORDER, ST } from "@/data/seed";
import { clientOf, route, sum, tMargin, tTotal } from "@/lib/agency";
import { fmt, pct0, pct1 } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import { TripDrawer } from "./operations/TripDrawer";
import { TripMap, type HoverSource, type MapScope } from "./operations/TripMap";

type Filter = "all" | "quoted" | "deposited" | "ticketed";
const FILTERS: [Filter, string][] = [
  ["all", "Todos"],
  ["quoted", "Cotizado"],
  ["deposited", "Abonado"],
  ["ticketed", "Emitido"],
];
const SCOPES: [MapScope, string][] = [
  ["ajustar", "Ajustar"],
  ["americas", "Américas"],
  ["mundo", "Mundo"],
];

export function OperationsTab({ active: shown = true }: { active: boolean }) {
  const { state: s } = useAgency();
  const [flt, setFlt] = useState<Filter>("all");
  const [scope, setScope] = useState<MapScope>("ajustar");
  const [hover, setHoverS] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const setHover = useCallback((pnr: string | null, from?: HoverSource) => {
    setHoverS(pnr);
    if (pnr && from === "map") rowRefs.current[pnr]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);
  const close = useCallback(() => setOpen(null), []);
  const trips = [...s.trips].filter((t) => flt === "all" || t.status === flt || (flt === "quoted" && t.status === "held")).sort((a, b) => ORDER.indexOf(b.status) - ORDER.indexOf(a.status) || a.pnr.localeCompare(b.pnr));
  const num: Record<string, number> = {};
  trips.forEach((t, i) => {
    num[t.pnr] = i + 1;
  });
  const active = s.trips.filter((t) => t.status !== "lead"),
    sell = sum(active, tTotal),
    marg = sum(active, tMargin),
    tx = s.bankTransactions;
  const pick = (pnr: string) => {
    setOpen(pnr);
    setHoverS(pnr);
  };
  return (
    <div>
      <MetricStrip
        items={[
          { n: active.length, l: "Viajes en cartera" },
          { n: sell, f: fmt, l: "Valor de venta en cartera" },
          { n: (marg / sell) * 100, f: pct1, l: "Margen promedio" },
          { n: (tx.filter((t) => t.status === "auto").length / tx.length) * 100, f: pct0, l: "Movimientos conciliados" },
          { n: s.trips.filter((t) => t.status === "lead").length, l: "Leads abiertos" },
        ]}
      />
      <div className="p-6 md:p-8">
        <div className="split sf bd rounded-lg overflow-hidden">
          <div className="flex flex-col min-h-0 split-l">
            <div className="px-4 py-3 bb flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">
                {"Viajes "}
                <span className="tn mut font-normal">{trips.length}</span>
              </span>
              <div className="seg" role="group" aria-label="Filtrar por estado">
                <SegPill />
                {FILTERS.map(([k, l]) => (
                  <button key={k} aria-pressed={flt === k} onClick={() => setFlt(k)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <ul className="stg flex-1 overflow-y-auto scr dv" onMouseLeave={() => setHoverS(null)}>
              {trips.length === 0 && <li className="px-4 py-6 text-sm mut">Sin viajes en este estado.</li>}
              {trips.map((t, ix) => {
                const c = clientOf(s, t.clientId),
                  tot = tTotal(t),
                  on = hover === t.pnr || open === t.pnr;
                return (
                  <li
                    key={t.pnr}
                    data-i={ix}
                    ref={(el) => {
                      rowRefs.current[t.pnr] = el;
                    }}
                    onMouseEnter={() => setHover(t.pnr, "list")}
                    onClick={() => pick(t.pnr)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") pick(t.pnr);
                    }}
                    tabIndex={0}
                    className={"px-4 py-3 cursor-pointer grid items-center gap-x-3 " + (on ? "sb" : "")}
                    style={
                      {
                        "--i": ix,
                        gridTemplateColumns: "22px minmax(0,1fr) auto",
                        transition: "background-color .2s cubic-bezier(.22,1,.36,1), box-shadow .2s cubic-bezier(.22,1,.36,1)",
                        boxShadow: on ? "inset 2px 0 0 #14140F" : "none",
                      } as CSSVars
                    }
                  >
                    <span className="flex items-center justify-center rounded-full text-xs font-bold tn" style={{ width: 22, height: 22, border: "1px solid #D2D2C8", background: on ? "#14140F" : "#FFFFFF", color: on ? "#FAFAF5" : "#14140F" }}>
                      {num[t.pnr]}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="nm text-sm">{t.pnr}</span>
                        <span className="nm text-xs mut">{route(t)}</span>
                      </div>
                      <div className="text-sm truncate">{c?.name}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="rounded-full px-2 py-0.5 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap" style={{ border: "1px solid #D2D2C8", background: "#FFFFFF" }}>
                        <Dot k={ST[t.status][1]} size={6} />
                        {ST[t.status][0]}
                      </span>
                      <span className="tn text-xs mut">{tot ? ((tMargin(t) / tot) * 100).toFixed(1) + "% margen" : "sin cotizar"}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="relative split-r bl" style={{ minHeight: 360 }}>
            <TripMap trips={trips} num={num} hover={hover || open} setHover={setHover} onPick={pick} scope={scope} />
            <div className="absolute flex gap-2" style={{ top: 12, right: 12 }}>
              <div className="seg" role="group" aria-label="Encuadre">
                <SegPill />
                {SCOPES.map(([k, l]) => (
                  <button key={k} aria-pressed={scope === k} onClick={() => setScope(k)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="absolute flex flex-wrap gap-3 px-3 py-2 rounded-md" style={{ left: 12, bottom: 12, background: "rgba(255,255,255,.92)", border: "1px solid #D2D2C8" }}>
              {ORDER.map((k) => (
                <Status key={k} k={ST[k][1]}>
                  {ST[k][0]}
                </Status>
              ))}
            </div>
          </div>
        </div>
      </div>
      <TripDrawer pnr={shown ? open : null} onClose={close} />
    </div>
  );
}
