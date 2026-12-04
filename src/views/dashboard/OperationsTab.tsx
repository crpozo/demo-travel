/* Operaciones: lista de viajes y mapa de rutas sobre el mismo estado. */
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import type { MapBounds, MapPoint } from "@/components/map/TravelMap3D";
import type { CSSVars } from "@/components/ui/primitives";
import { Dot, MetricStrip, Status } from "@/components/ui/primitives";
import { Seg } from "@/components/ui/SegmentedControl";
import { DEST, ORDER, SEM, ST } from "@/data/seed";
import { clientOf, route, sum, tMargin, tTotal } from "@/lib/agency";
import { fmt, pct0, pct1 } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import { Inbox } from "@/components/ui/icons";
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
      setImp(false);
      setFlash(null);
      setOpen(r.pnr);
      setHoverS(r.pnr);
      setLit(r.folio);
    }
  }
  const trips = [...s.trips].filter((t) => flt === "all" || t.status === flt || (flt === "quoted" && t.status === "held")).sort((a, b) => ORDER.indexOf(b.status) - ORDER.indexOf(a.status) || a.pnr.localeCompare(b.pnr));
  const num: Record<string, number> = {};
  trips.forEach((t, i) => {
    num[t.pnr] = i + 1;
  });
  const active = s.trips.filter((t) => t.status !== "lead"),
    sell = sum(active, tTotal),
    marg = sum(active, tMargin),
    tx = s.bankTransactions;
  const seen: Record<string, number> = {};
  const points: MapPoint[] = trips.map((t) => {
    const d = DEST[t.destKey],
      j = seen[t.destKey] || 0,
      lead = t.status === "lead";
    seen[t.destKey] = j + 1;
    return {
      id: t.pnr,
      lngLat: [d.lng, d.lat],
      badge: String(num[t.pnr]),
      label: j === 0 ? d.c : "",
      side: CODE_SIDE[t.destKey] || "top",
      color: lead ? "#6E6E64" : SEM[ST[t.status][1]],
      dashed: lead,
      offset: [-j * 19, j * 15],
      ariaLabel: `${t.pnr} ${route(t)}`,
    };
  });
  const fitKey = scope + ":" + fitN + ":" + trips.map((t) => t.destKey).sort().join();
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
          { n: s.trips.length, l: "Viajes" },
          { n: sell, f: fmt, l: "Valor de venta en cartera" },
          { n: (marg / sell) * 100, f: pct1, l: "Margen promedio" },
          { n: (tx.filter((t) => t.status === "auto").length / tx.length) * 100, f: pct0, l: "Movimientos conciliados" },
          { n: s.trips.filter((t) => t.status === "lead").length, l: "Leads abiertos" },
        ]}
      />
      <div className="p-6 md:p-8">
        <div className="flex justify-end mb-3">
          <button
            className="b2"
            onClick={() => {
              setOpen(null);
              setImp(true);
            }}
          >
            <Inbox size={14} />
            Importar PNR / Correo
          </button>
        </div>
        <RequestsPanel onOpen={pick} />
        <div data-tour="dashboard" className="split sf bd rounded-lg overflow-hidden">
          <div className="flex flex-col min-h-0 split-l">
            <div className="px-4 py-3 bb flex flex-wrap items-center justify-between gap-x-3 gap-y-2 shrink-0">
              <span className="text-sm font-semibold whitespace-nowrap">
                {"Viajes "}
                {/* Mismo total del store que la cifra superior; con filtro se muestra "n de total". */}
                <span className="tn mut font-normal">{flt === "all" ? s.trips.length : `${trips.length} de ${s.trips.length}`}</span>
              </span>
              <Seg value={flt} onChange={setFlt} options={FILTERS} ariaLabel="Filtrar por estado" className="shrink-0" buttonStyle={{ padding: "4px 9px", fontSize: 12 }} />
            </div>
            <ul className="stg flex-1 min-h-0 overflow-y-auto scr dv" onMouseLeave={() => setHoverS(null)}>
              {trips.length === 0 && <li className="px-4 py-6 text-sm mut">Sin viajes en este estado.</li>}
              {trips.map((t, ix) => {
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
                    style={
                      {
                        "--i": ix,
                        gridTemplateColumns: "22px minmax(0,1fr) auto",
                        transition: "background-color .2s cubic-bezier(.22,1,.36,1), box-shadow .2s cubic-bezier(.22,1,.36,1)",
                        boxShadow: on ? "inset 2px 0 0 #14140F" : "none",
                      } as CSSVars
                    }
                  >
                    <span className="flex items-center justify-center rounded-full text-xs font-bold tn" style={{ width: 22, height: 22, border: "1px solid #E5E7EB", background: on ? "#14140F" : "#FFFFFF", color: on ? "#FFFFFF" : "#14140F" }}>
                      {num[t.pnr]}
                    </span>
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
            </ul>
          </div>
          <div className="relative split-r bl" style={{ minHeight: 360 }}>
            <MapBoundary>
              <Suspense fallback={<MapLoading />}>
                <TravelMap3D points={points} activeId={open ?? flash} hoverId={hover} onHover={(id) => setHover(id, "map")} onPick={pick} fit={REGION[scope]} fitKey={fitKey} ariaLabel="Mapa de rutas desde Quito" />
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
