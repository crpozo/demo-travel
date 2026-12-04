/* Solicitudes de reserva que llegan del Portal Viajero: lista en Operaciones y detalle en el expediente. */
import type { ReactNode } from "react";
import { ArrowRight } from "@/components/ui/icons";
import { Status } from "@/components/ui/primitives";
import { DEST } from "@/data/seed";
import { clientOf } from "@/lib/agency";
import { fmt } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import type { AgencyState, BookingRequest } from "@/types/agency";

const when = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("es-EC", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};
const paxTxt = (r: BookingRequest): string => `${r.ad} ${r.ad === 1 ? "adulto" : "adultos"}${r.ni ? ` y ${r.ni} ${r.ni === 1 ? "niño" : "niños"}` : ""}`;

/** Lista de solicitudes por revisar; cada una abre el expediente de su viaje. */
export function RequestsPanel({ onOpen }: { onOpen: (pnr: string) => void }) {
  const { state: s } = useAgency();
  const rows = [...s.requests].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <section data-tour="solicitudes" className="sf bd rounded-lg overflow-hidden mb-6" aria-label="Solicitudes de reserva">
      <div className="px-4 py-3 bb flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">
          {"Solicitudes de reserva "}
          <span className="tn mut font-normal">{rows.length}</span>
        </h2>
        <span className="text-xs mut">Enviadas desde el Portal Viajero</span>
      </div>
      <ul className="dv">
        {rows.length === 0 && <li className="px-4 py-3 text-sm mut">Sin solicitudes por revisar. Aparecen aquí cuando un viajero toca «Solicitar reserva».</li>}
        {rows.map((r) => (
          <li key={r.folio}>
            <button className="w-full px-4 py-2.5 text-sm text-left flex flex-wrap items-center gap-x-4 gap-y-1 hv" onClick={() => onOpen(r.pnr)}>
              <span className="nm text-xs font-semibold">{r.folio}</span>
              <span className="font-semibold min-w-[140px]">{clientOf(s, r.clientId)?.name}</span>
              <span className="mut text-xs flex-1 min-w-[180px] truncate">
                {DEST[r.destKey].n}
                {" · "}
                {r.mes}
                {" · "}
                {r.stay}
              </span>
              <span className="tn font-medium">{fmt(r.total)}</span>
              <Status k="warn">Por revisar</Status>
              <span className="lnk text-xs font-medium inline-flex items-center gap-1">
                Abrir expediente
                <ArrowRight size={12} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Detalle de la solicitud dentro del expediente del viaje. */
export function RequestDetail({ s, r, lit = false }: { s: AgencyState; r: BookingRequest; lit?: boolean }) {
  const c = clientOf(s, r.clientId);
  const stayLabel = r.destKey === "crucero" ? "Cabina" : "Hotel";
  const rows: [string, ReactNode][] = [
    ["Perfil", c ? `${c.name} · ${c.prefs}` : "Viajero invitado"],
    ["Destino", DEST[r.destKey].n],
    ["Mes", `${r.mes} 2027 · ${r.noches} noches`],
    ["Viajeros", paxTxt(r)],
    [stayLabel, r.stay],
    ["Vuelo", r.flight],
    ["Extras", r.extras.length ? r.extras.join("; ") : "Sin extras"],
    ["Presupuesto", r.max ? fmt(r.max) + " en total" : "No indicó"],
    ["Última decisión", r.decision],
  ];
  // Si el viajero cambió la propuesta después de solicitar, el expediente lo avisa.
  const t = s.trips.find((x) => x.pnr === r.pnr),
    now = t ? t.lineItems.reduce((a, l) => a + l.sellPrice, 0) : r.total;
  return (
    <div className="px-5 py-4 bb sb" data-tour="solicitud-detalle">
      <div className="flex items-center justify-between gap-3">
        <span className="lbl">Solicitud del viajero</span>
        <Status k="warn">Por revisar</Status>
      </div>
      <div data-shared="folio" className="flex items-end justify-between gap-3 mt-2">
        <div className={lit ? "reqlit px-2 py-1 -ml-2" : ""}>
          <div className="text-xs mut">Folio</div>
          <div className="nm text-lg font-semibold">{r.folio}</div>
        </div>
        <div className={"text-right" + (lit ? " reqlit px-2 py-1 -mr-2" : "")}>
          <div className="text-xs mut">Total solicitado</div>
          <div className="tn text-lg font-semibold">{fmt(r.total)}</div>
        </div>
      </div>
      <dl className="mt-3 flex flex-col gap-1.5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className={"grid gap-3" + (lit && k === stayLabel ? " reqlit px-2 py-1 -mx-2" : "")} style={{ gridTemplateColumns: "112px minmax(0,1fr)" }}>
            <dt className="mut text-xs pt-0.5">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      {now !== r.total && (
        <div className="text-xs font-medium mt-3" style={{ color: "#B45309" }}>
          {"El viajero siguió cotizando después de solicitar: la propuesta abierta está ahora en "}
          <span className="tn">{fmt(now)}</span>.
        </div>
      )}
      <div className="text-xs mut mt-3">
        {"Recibida el "}
        {when(r.at)}
        {" · solicitud de demostración, sin cobro"}
      </div>
    </div>
  );
}
