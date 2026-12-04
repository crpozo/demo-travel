/* Propuesta dentro del chat: vuelos y hoteles elegibles, totales y pie de reserva. */
import { Stagger, StaggerItem } from "@/components/ui/motion";
import type { ReactNode } from "react";
import { Plane } from "@/components/ui/icons";
import { ParBadge, Status } from "@/components/ui/primitives";
import { buildItems, sum } from "@/lib/agency";
import { durTxt, fmt } from "@/lib/format";
import type { Client, LineItem, SearchResult } from "@/types/agency";
import type { ApprovalFlow, Selection } from "./types";

const PARITIES = ["parity", "undercut", "higher"] as const;

function Radio({ on }: { on: boolean }) {
  return (
    <span className="flex items-center justify-center rounded-full" style={{ width: 14, height: 14, border: "1px solid " + (on ? "var(--color-pick)" : "#E5E7EB") }}>
      {on && <span className="rounded-full" style={{ width: 6, height: 6, background: "var(--color-pick)" }} />}
    </span>
  );
}

interface Props {
  /** Resultado de búsqueda de esta propuesta y su PNR. */
  r: SearchResult;
  id: string;
  /** Cotización vigente del chat: solo esa propuesta es editable. */
  cur: SearchResult | null;
  sel: Selection;
  extras: LineItem[];
  hitl: ApprovalFlow;
  pnr: string | null;
  /** Vista asesor (muestra neto, margen y paridad). */
  adv: boolean;
  client: Client;
  onSelect: (k: keyof Selection, i: number) => void;
  onRequest: () => void;
  /** Pasos de aprobación del asesor para la propuesta vigente. */
  approval: ReactNode;
  /** Parte que se muestra: el viajero la pide en la conversación (por defecto, la propuesta entera). */
  part?: QuotePart;
}
export type QuotePart = "todo" | "vuelo" | "estancia" | "total";

export function QuoteOptions({ r, id, cur, sel, extras, hitl, pnr, adv, client: c, onSelect, onRequest, approval, part = "todo" }: Props) {
  const showF = part === "todo" || part === "vuelo",
    showH = part === "todo" || part === "estancia",
    showT = part === "todo" || part === "total";
  const isCur = r === cur,
    live = isCur && !hitl.done,
    sl: Selection = isCur ? sel : { f: -1, h: -1 },
    it = buildItems(r, isCur ? sel : { f: 2, h: 1 }).concat(isCur ? extras : []),
    t = sum(it, (l) => l.sellPrice),
    n = sum(it, (l) => l.netCost),
    over = !!r.max && t > r.max;
  const cruise = r.key === "crucero";
  const kindSum = (...ks: string[]) => sum(it.filter((l) => ks.includes(l.kind)), (l) => l.sellPrice);
  const known = ["vuelo", "hotel", "crucero", "traslados", "seguro"];
  const rows: [string, number][] = [
    ["Vuelos", kindSum("vuelo")],
    [cruise ? "Crucero y cabina" : "Hotel", kindSum("hotel", "crucero")],
    ["Traslados + Seguro", kindSum("traslados", "seguro")],
    ...(it.some((l) => !known.includes(l.kind)) ? [["Mejoras y tasas", sum(it.filter((l) => !known.includes(l.kind)), (l) => l.sellPrice)] as [string, number]] : []),
  ];
  const breakdown = rows.filter(([, v]) => v > 0);
  const fItem = (i: number) => buildItems(r, { f: i, h: 0 })[0],
    hItem = (i: number) => buildItems(r, { f: 0, h: i })[1];
  const row = (k: keyof Selection, i: number, title: string, sub: string, lit: LineItem) => (
    <button
      key={k + i}
      role="radio"
      aria-checked={sl[k] === i}
      disabled={!live}
      onClick={() => onSelect(k, i)}
      className={"w-full grid gap-2 items-center px-3 py-2.5 text-left bt " + (sl[k] === i ? "sb pks" : "hv")}
      style={{ gridTemplateColumns: adv ? "18px minmax(0,1.6fr) minmax(0,.8fr) minmax(0,.8fr) minmax(0,1fr)" : "18px minmax(0,1fr) auto" }}
    >
      <Radio on={sl[k] === i} />
      <span className="min-w-0">
        <span className="font-semibold text-sm">{title}</span>
        <span className="block text-xs mut truncate">{sub}</span>
        {adv && (
          <span className="block mt-1">
            <ParBadge p={lit.rateParity} />
          </span>
        )}
      </span>
      {adv ? (
        <>
          <span className="text-right">
            <span className="block text-xs mut">Neto</span>
            <span className="tn text-sm">{fmt(lit.netCost)}</span>
          </span>
          <span className="text-right">
            <span className="block text-xs mut">Venta</span>
            <span className="tn text-sm font-medium">{fmt(lit.sellPrice)}</span>
          </span>
          <span className="text-right">
            <span className="block text-xs mut">Margen</span>
            <span className="tn text-sm">{fmt(lit.marginAmount)}</span>{" "}
            <span className="tn text-xs mut">{lit.marginPct}%</span>
          </span>
        </>
      ) : (
        <span className="tn text-sm font-medium text-right">{fmt(lit.sellPrice)}</span>
      )}
    </button>
  );
  return (
    <div className="sf bd rounded-lg overflow-hidden fi shim self-stretch shrink-0">
      {adv ? (
        <div className="px-3 py-2 flex flex-wrap items-center gap-2 text-xs mut sb">
          <Plane size={14} />
          <span className="nm ink">{id}</span>
          <span className="nm ink">
            {"UIO → "}
            {r.d.c}
          </span>
          {r.d.n}
          {" · "}
          {r.mes}
          {" · "}
          <span className="tn">{r.ad + r.ni}</span>
          {" pax"}
          <span className="ml-auto">Vista interna</span>
        </div>
      ) : (
        <div className="px-5 pt-5 pb-3">
          <div className="lbl">{part === "vuelo" ? "Vuelos desde Quito" : part === "estancia" ? (cruise ? "Cabinas disponibles" : "Hoteles disponibles") : part === "total" ? "Total de tu viaje" : c.kind === "web" ? "Tu propuesta" : "Propuesta para " + c.name.split(" ")[0]}</div>
          <div className="ed text-2xl mt-1">{r.d.n}</div>
          <div className="text-sm mut">
            {r.mes}
            {" 2027 · "}
            {r.noches}
            {" noches · "}
            {r.ad + r.ni}
            {" viajeros · salida desde Quito"}
          </div>
        </div>
      )}
      <div className={adv ? "" : "px-2"}>
        {showF && !adv && <div className="px-3 pt-2 text-xs mut">Elige tu vuelo</div>}
        {showF && <Stagger>
          {r.flights.map((f, i) => (
            <StaggerItem key={"f" + i}>{row("f", i, f.air, `${f.tag} · ${f.hora} · ${f.esc ? f.esc + " escala" + (f.esc > 1 ? "s" : "") : "directo"} · ${durTxt(f.dur)}`, fItem(i))}</StaggerItem>
          ))}
        </Stagger>}
        {showH && !adv && <div className="px-3 pt-3 text-xs mut">{cruise ? "Elige tu cabina" : "Elige tu hotel"}</div>}
        {showH && <Stagger>
          {r.hotels.map((h, i) => (
            <StaggerItem key={"h" + i}>{row("h", i, h.n, `${h.st} estrellas · ${h.perk}`, hItem(i))}</StaggerItem>
          ))}
        </Stagger>}
        {showT && part === "total" && isCur && (
          <div className="px-3 pb-2 text-sm flex flex-col gap-1">
            <div className="flex justify-between gap-3">
              <span className="mut">Vuelo</span>
              <span>{r.flights[sel.f].air + " · " + r.flights[sel.f].hora}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="mut">{cruise ? "Cabina" : "Hotel"}</span>
              <span>{r.hotels[sel.h].n}</span>
            </div>
          </div>
        )}
        {showT && isCur && extras.length > 0 && (
          <>
            <div className="px-3 pt-3 pb-1 text-xs mut bt">Mejoras elegidas en 3D</div>
            {extras.map((e) => (
              <div key={e.id} className="px-3 py-2 flex justify-between gap-3 text-sm">
                <span>{e.desc}</span>
                <span className="tn font-medium">{fmt(e.sellPrice)}</span>
              </div>
            ))}
          </>
        )}
      </div>
      {/* Desglose explícito: las partidas suman exactamente el total. */}
      {showT && <dl className="bt px-4 py-2.5 grid gap-1 text-sm" aria-label="Desglose del total">
        {breakdown.map(([l, v]) => (
          <div key={l} className="flex justify-between gap-3">
            <dt className="mut">{l}</dt>
            <dd className="tn">{fmt(v)}</dd>
          </div>
        ))}
      </dl>}
      {showT && <div className="bt px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        {adv ? (
          <>
            <div>
              <div className="text-xs mut">Neto</div>
              <div className="tn font-medium">{fmt(n)}</div>
            </div>
            <div>
              <div className="text-xs mut">Venta</div>
              <div className="tn font-semibold text-lg">{fmt(t)}</div>
            </div>
            <div>
              <div className="text-xs mut">Margen</div>
              <div className="tn font-medium">
                {fmt(t - n)}
                {" · "}
                {(((t - n) / t) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PARITIES.map((p) => {
                const k2 = it.filter((l) => l.rateParity === p).length;
                return k2 ? (
                  <span key={p} className="inline-flex items-center gap-1">
                    <ParBadge p={p} />
                    <span className="tn text-xs mut">×{k2}</span>
                  </span>
                ) : null;
              })}
            </div>
          </>
        ) : (
          <>
            <div className="flex-1">
              <div className="text-xs mut">{cruise ? "Incluye vuelos, crucero, traslados y seguro de viaje" : "Incluye vuelos, hotel, traslados y seguro de viaje"}</div>
              {r.max ? <Status k={over ? "warn" : "ok"}>{over ? "Un poco sobre tu presupuesto" : "Dentro de tu presupuesto"}</Status> : null}
            </div>
            <div className="text-right">
              <div className="text-xs mut">Total</div>
              <div className="tn text-2xl font-semibold">{fmt(t)}</div>
              <div className="text-xs mut">
                {"Reserva con "}
                <span className="tn">{fmt(t * 0.3)}</span>
              </div>
            </div>
          </>
        )}
      </div>}
      {showT && live && id === pnr && adv && approval}
      {showT && live && id === pnr && !adv && (
        <div className="bt px-4 py-3 flex flex-wrap items-center justify-between gap-3 sb">
          {hitl.step === 0 ? (
            <>
              <span className="text-xs mut" style={{ maxWidth: "46ch" }}>
                La agencia revisa precio y disponibilidad antes de cobrar. Reservas con el 30%.
              </span>
              <button className="b1" data-tour="solicitar" onClick={onRequest}>
                Solicitar reserva
              </button>
            </>
          ) : (
            <Status k="warn">{"Solicitud SR-" + id.replace(/^\D+/, "") + " en revisión por la agencia"}</Status>
          )}
        </div>
      )}
    </div>
  );
}
