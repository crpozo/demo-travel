/* Operaciones: lista de viajes y mapa de rutas sobre el mismo estado. */
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import type { MapBounds, MapPoint } from "@/components/map/TravelMap3D";
import type { CSSVars } from "@/components/ui/primitives";
import { Dot, MetricStrip, Status } from "@/components/ui/primitives";
import { Seg } from "@/components/ui/SegmentedControl";
import { DEST, ORDER, PORTFOLIO, SEM, ST } from "@/data/seed";
import { clientOf, route, sum, tMargin, tTotal } from "@/lib/agency";
import { fmt, pct0, pct1 } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import { Search, X } from "@/components/ui/icons";
import { ImportDrawer } from "./operations/ImportDrawer";
import { TripDrawer } from "./operations/TripDrawer";
import { RequestsPanel } from "./operations/Requests";
import { KioskLeads } from "../kiosk/KioskLeads";

/** Lado del código de aeropuerto para que no se pisen en el Caribe. */
const CODE_SIDE: Record<string, MapPoint["side"]> = { cancun: "left", crucero: "top", puntacana: "right", galapagos: "left", orlando: "top" };

import { MapBoundary, MapLoading } from "@/components/map/MapFallback";
const TravelMap3D = lazy(() => import("@/components/map/TravelMap3D"));

type MapScope = "ajustar" | "americas" | "mundo";
type HoverSource = "map" | "list";
/** Encuadres fijos [suroeste, noreste] en [lng, lat]; "ajustar" encuadra los viajes visibles. */
const REGION: Record<MapScope, MapBounds | null> = {
  ajustar: null,
  americas: [
    [-100, -8],
    [-58, 32],
  ],
  mundo: [
    [-125, -42],
    [150, 60],
  ],
};

type Filter = "all" | "quoted" | "deposited" | "ticketed";
const FILTERS: [Filter, string][] = [
  ["all", "Todos"],
  ["quoted", "Cotizado"],
  ["deposited", "Abonado"],
  ["ticketed", "Emitido"],
];
/** Filas que se dibujan de una vez: con miles de reservas la lista crece por tramos. */
const PAGE = 60;
/** Cuenta compacta para el marcador: 1.240 reservas → «1,2k». */
const compact = (n: number): string => (n < 1000 ? String(n) : (n / 1000).toFixed(n < 10000 ? 1 : 0).replace(".", ",").replace(",0", "") + "k");
/** Importe abreviado para el mapa: $1,46 M · $386 k · $8.850. */
const money = (v: number): string => (v >= 1e6 ? "$" + (v / 1e6).toFixed(2).replace(".", ",") + " M" : v >= 1e5 ? "$" + Math.round(v / 1e3) + " k" : fmt(v));
const miles = (n: number): string => Math.round(n).toLocaleString("es-EC").replace(/,/g, ".");
const norm = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const SCOPES: [MapScope, string][] = [
  ["ajustar", "Ajustar"],
  ["americas", "Américas"],
  ["mundo", "Mundo"],
];

export function OperationsTab({ active: shown = true }: { active: boolean }) {
  const { state: s } = useAgency();
  const [flt, setFlt] = useState<Filter>("all");
  const [scope, setScope] = useState<MapScope>("ajustar");
  const [fitN, setFitN] = useState(0);
  const [hover, setHoverS] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  /** Destino elegido en el mapa: la lista muestra solo sus reservas. */
  const [dst, setDst] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [cap, setCap] = useState(PAGE);
  /** Destino bajo el cursor en el mapa. */
  const [mapHover, setMapHover] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const setHover = useCallback((pnr: string | null, from?: HoverSource) => {
    setHoverS(pnr);
    if (pnr && from === "map") rowRefs.current[pnr]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);
  /** Solicitud abierta desde la confirmación del viajero: su folio queda resaltado en el expediente. */
  const [lit, setLit] = useState<string | null>(null);
  const close = useCallback(() => {
    setOpen(null);
    setLit(null);
  }, []);
  const [imp, setImp] = useState(false);
  /** Viaje recién importado: se resalta en la lista y vuela en el mapa unos segundos. */
  const [flash, setFlash] = useState<string | null>(null);
  const closeImp = useCallback(() => setImp(false), []);
  const created = useCallback((pnr: string) => {
    setFlt("all");
    setDst(null);
    setQ("");
    setImp(false);
    setOpen(null);
    setFlash(pnr);
  }, []);
  useEffect(() => {
    if (!flash) return;
    const a = window.setTimeout(() => rowRefs.current[flash]?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 120);
    const b = window.setTimeout(() => setFlash(null), 6000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [flash]);
  // «Ver en Panel Agencia»: abre directamente el expediente de la solicitud indicada (por folio exacto).
  const openReq = s.ui.openReq;
  const [seenReq, setSeenReq] = useState<number | null>(null);
  if (openReq && openReq.n !== seenReq) {
    setSeenReq(openReq.n);
    const r = s.requests.find((x) => x.folio === openReq.folio);
    if (r) {
      setFlt("all");
      setDst(null);
      setQ("");
      setImp(false);
      setFlash(null);
      setOpen(r.pnr);
      setHoverS(r.pnr);
      setLit(r.folio);
    }
  }
  const needle = norm(q.trim());
  // En el mapa: todas las reservas del estado y la búsqueda vigentes, agrupadas por destino.
  const matched = s.trips.filter((t) => {
    if (!(flt === "all" || t.status === flt || (flt === "quoted" && t.status === "held"))) return false;
    if (!needle) return true;
    const d = DEST[t.destKey];
    return norm(`${t.pnr} ${clientOf(s, t.clientId)?.name || ""} ${d.n} ${d.c}`).includes(needle);
  });
  const trips = matched.filter((t) => !dst || t.destKey === dst).sort((a, b) => ORDER.indexOf(b.status) - ORDER.indexOf(a.status) || a.pnr.localeCompare(b.pnr));
  const active = s.trips.filter((t) => t.status !== "lead"),
    sell = sum(active, tTotal),
    marg = sum(active, tMargin),
    tx = s.bankTransactions;
  const groups = new Map<string, typeof matched>();
  // Sin filtros, el mapa muestra toda la cartera; con estado o búsqueda, solo los expedientes que coinciden.
  const whole = flt === "all" && !needle;
  if (whole) Object.keys(PORTFOLIO.byDest).forEach((k) => groups.set(k, []));
  matched.forEach((t) => groups.set(t.destKey, [...(groups.get(t.destKey) || []), t]));
  const base = Object.values(PORTFOLIO.byDest),
    baseN = sum(base, (b) => b[0]),
    baseSell = sum(base, (b) => b[0] * b[1]);
  const points: MapPoint[] = [...groups].map(([k, g]) => {
    const d = DEST[k],
      [bn, bv] = (whole && PORTFOLIO.byDest[k]) || [0, 0],
      n = g.length + bn;
    // El aro del marcador toma el estado más frecuente del destino (en cartera, emitido).
    const top = bn ? "ticketed" : ORDER.map((st) => [st, g.filter((t) => t.status === st).length] as const).reduce((m, x) => (x[1] > m[1] ? x : m))[0];
    return {
      id: k,
      lngLat: [d.lng, d.lat],
      badge: compact(n),
      label: d.c,
      sub: money(sum(g, tTotal) + bn * bv),
      side: CODE_SIDE[k] || "top",
      color: top === "lead" ? "#6E6E64" : SEM[ST[top][1]],
      weight: n,
      ariaLabel: `${d.n}: ${n} ${n === 1 ? "reserva" : "reservas"}`,
    };
  });
  const destOf = (pnr: string | null): string | null => (pnr && s.trips.find((t) => t.pnr === pnr)?.destKey) || null;
  const fitKey = scope + ":" + fitN + ":" + [...groups.keys()].sort().join();
  /** Clic en un destino del mapa: filtra la lista (o la libera si ya estaba elegido). */
  const pickDest = (k: string) => {
    setDst((x) => (x === k ? null : k));
    setCap(PAGE);
  };
  const pick = (pnr: string) => {
    setImp(false);
    setFlash(null);
    setOpen(pnr);
    setHoverS(pnr);
  };
  return (
    <div>
      <MetricStrip
        items={[
          { n: baseN + s.trips.length, f: miles, l: "Reservas vigentes" },
          { n: baseSell + sell, f: money, l: "Valor de venta en cartera" },
          { n: ((baseSell * PORTFOLIO.marginPct) / 100 + marg) / (baseSell + sell) * 100, f: pct1, l: "Margen promedio" },
          { n: ((PORTFOLIO.bank[0] + tx.filter((t) => t.status === "auto").length) / (PORTFOLIO.bank[1] + tx.length)) * 100, f: pct0, l: "Movimientos conciliados" },
          { n: PORTFOLIO.leads + s.trips.filter((t) => t.status === "lead").length, l: "Leads abiertos" },
        ]}
      />
      <div className="p-6 md:p-8">
        <RequestsPanel onOpen={pick} />
        <div data-tour="dashboard" className="split sf bd rounded-lg overflow-hidden">
          <div className="flex flex-col min-h-0 split-l">
            <div className="px-4 py-3 bb flex flex-wrap items-center justify-between gap-x-3 gap-y-2 shrink-0">
              <span className="text-sm font-semibold whitespace-nowrap">
                {"En gestión hoy "}
                {/* Mismo total del store que la cifra superior; con filtro se muestra "n de total". */}
                <span className="tn mut font-normal">{trips.length === s.trips.length ? s.trips.length : `${trips.length} de ${s.trips.length}`}</span>
              </span>
              <Seg value={flt} onChange={setFlt} options={FILTERS} ariaLabel="Filtrar por estado" className="shrink-0" buttonStyle={{ padding: "4px 9px", fontSize: 12 }} />
              <div className="flex items-center gap-2 w-full">
                <div className="relative flex-1 min-w-0">
                  <Search size={14} className="mut absolute" style={{ left: 10, top: "50%", transform: "translateY(-50%)" }} />
                  <input
                    className="inp"
                    style={{ padding: "6px 10px 6px 30px", fontSize: 13 }}
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setCap(PAGE);
                    }}
                    placeholder="Buscar viajero, expediente o destino"
                    aria-label="Buscar viajes"
                  />
                </div>
                {dst && (
                  <button className="b2 bk shrink-0" style={{ padding: "5px 8px", fontSize: 12 }} onClick={() => setDst(null)} aria-label={`Quitar filtro de destino ${DEST[dst].n}`}>
                    <span className="nm">{DEST[dst].c}</span>
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>
            <ul className="stg flex-1 min-h-0 overflow-y-auto scr dv" onMouseLeave={() => setHoverS(null)}>
              {trips.length === 0 && <li className="px-4 py-6 text-sm mut">{dst ? `Ningún expediente de ${DEST[dst].n} necesita gestión hoy.` : "Sin expedientes con estos filtros."}</li>}
              {trips.slice(0, cap).map((t, ix) => {
                const c = clientOf(s, t.clientId),
                  tot = tTotal(t),
                  on = hover === t.pnr || open === t.pnr || flash === t.pnr;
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
                    aria-label={`${t.pnr} ${route(t)}`}
                    style={
                      {
                        "--i": ix,
                        gridTemplateColumns: "minmax(0,1fr) auto",
                        transition: "background-color .2s cubic-bezier(.22,1,.36,1), box-shadow .2s cubic-bezier(.22,1,.36,1)",
                        boxShadow: on ? "inset 2px 0 0 #14140F" : "none",
                      } as CSSVars
                    }
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="nm text-sm">{t.pnr}</span>
                        <span className="nm text-xs mut">{route(t)}</span>
                      </div>
                      <div className="text-sm truncate">{c?.name}</div>
                      {s.requests.some((r) => r.pnr === t.pnr) && <div className="text-xs font-medium" style={{ color: "#B45309" }}>Solicitud de reserva por revisar</div>}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="rounded-full px-2 py-0.5 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap" style={{ border: "1px solid #E5E7EB", background: "#FFFFFF" }}>
                        <Dot k={ST[t.status][1]} size={6} />
                        {ST[t.status][0]}
                      </span>
                      <span className="tn text-xs mut">{tot ? ((tMargin(t) / tot) * 100).toFixed(1) + "% margen" : "sin cotizar"}</span>
                    </div>
                  </li>
                );
              })}
              {trips.length > cap && (
                <li className="px-4 py-3">
                  <button className="b2 w-full justify-center" onClick={() => setCap((c) => c + PAGE)}>
                    {"Ver más · quedan "}
                    <span className="tn">{trips.length - cap}</span>
                  </button>
                </li>
              )}
            </ul>
          </div>
          <div className="relative split-r bl" style={{ minHeight: 360 }}>
            <MapBoundary>
              <Suspense fallback={<MapLoading />}>
                <TravelMap3D expedition points={points} activeId={destOf(open ?? flash) ?? dst} hoverId={mapHover ?? destOf(hover)} onHover={setMapHover} onPick={pickDest} fit={REGION[scope]} fitKey={fitKey} ariaLabel="Mapa de reservas por destino desde Quito" />
              </Suspense>
            </MapBoundary>
            <div className="absolute flex gap-2" style={{ top: 12, right: 12 }}>
              <Seg
                value={scope}
                onChange={(k) => {
                  setScope(k);
                  setFitN((n) => n + 1);
                }}
                options={SCOPES}
                ariaLabel="Encuadre"
              />
            </div>
            <div className="absolute flex flex-wrap gap-3 px-3 py-2 rounded-md" style={{ left: 12, bottom: 12, maxWidth: "calc(100% - 76px)", rowGap: 4, background: "rgba(255,255,255,.92)", border: "1px solid #E5E7EB" }}>
              {ORDER.map((k) => (
                <Status key={k} k={ST[k][1]}>
                  {ST[k][0]}
                </Status>
              ))}
            </div>
          </div>
        </div>
        <KioskLeads />
      </div>
      <TripDrawer pnr={shown ? open : null} onClose={close} litFolio={lit} />
      <ImportDrawer open={shown && imp} onClose={closeImp} onCreated={created} />
    </div>
  );
}
