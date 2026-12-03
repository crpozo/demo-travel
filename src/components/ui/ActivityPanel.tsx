/* Panel lateral: expediente del cliente + "Actividad de agentes". */
import type { AuditEntry } from "@/types/agency";
import { DEST, HITL, KIND_NAME, PARITY, agentName } from "@/data/seed";
import { balOf, clientOf, paidOf, route, sellerName, tTotal } from "@/lib/agency";
import { fmt } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import { ArrowRight, FolderOpen, X } from "./icons";
import { Dot, KV, Status, TripStatus } from "./primitives";

export function AuditRow({ a, pulse }: { a: AuditEntry; pulse?: boolean }) {
  return (
    <li className={(pulse && a.live ? "lognew " : "fi ") + "px-5 py-2.5"}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-2">
          <span className="font-semibold ink">{agentName(a.agent)}</span>
          <span className="bd rounded px-1.5 mut" style={{ fontSize: 11 }}>
            {KIND_NAME[a.type]}
          </span>
        </span>
        <span className="nm mut">{a.ts}</span>
      </div>
      <div className="text-sm mt-0.5">{a.summary}</div>
      <div className="mt-1">
        <Status k={HITL[a.hitl][1]}>{HITL[a.hitl][0]}</Status>
      </div>
    </li>
  );
}

export function ActivityPanel() {
  const { state: s, setExp, go, setFocus } = useAgency();
  const c = s.ui.exp ? clientOf(s, s.ui.exp) : undefined;
  const trips = c ? s.trips.filter((t) => t.clientId === c.id) : [];
  const dest = c && (c.kind === "prospecto" ? "call-center" : c.kind === "corporativo" ? "pagos" : "concierge");
  return (
    <div className="flex flex-col h-full" style={{ width: 340 }}>
      {c && (
        <div className="bb fi overflow-y-auto scr" style={{ maxHeight: "58%" }}>
          <div className="px-5 py-3 flex items-center justify-between bb">
            <span className="lbl flex items-center gap-1.5">
              <FolderOpen size={14} />
              Expediente
            </span>
            <button onClick={() => setExp(null)} aria-label="Cerrar expediente" className="mut hv rounded p-1">
              <X size={14} />
            </button>
          </div>
          <div className="px-5 pt-3">
            <div className="ed text-xl">{c.name}</div>
            <div className="text-xs mut">
              {c.city}
              {" · "}
              {c.source}
              {c.points ? (
                <>
                  {" · "}
                  <span className="tn">{c.points.toLocaleString("es-EC").replace(/,/g, ".")}</span>
                  {" puntos"}
                </>
              ) : null}
            </div>
          </div>
          <div className="px-5 py-2">
            <KV
              rows={[
                ["Prefiere", c.prefs],
                ["Viaja con", c.travelsWith],
                ["Asesor", sellerName(s, c.seller)],
              ]}
            />
          </div>
          {trips.map((t) => {
            const tot = tTotal(t);
            return (
              <div key={t.pnr} className="px-5 py-3 bt">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm">
                    <span className="nm">{t.pnr}</span>
                    {" · "}
                    <span className="nm">{route(t)}</span>
                  </span>
                  <TripStatus st={t.status} />
                </div>
                {t.lineItems.length ? (
                  <>
                    <table className="w-full text-xs mt-2">
                      <thead>
                        <tr className="mut">
                          <th className="text-left font-medium pb-1">Partida · proveedor</th>
                          <th className="text-right font-medium pb-1">Venta</th>
                          <th className="text-right font-medium pb-1">Margen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {t.lineItems.map((l) => (
                          <tr key={l.id} className="bt">
                            <td className="py-1.5 pr-2">
                              <span className="flex items-center gap-1.5">
                                <Dot k={PARITY[l.rateParity][1]} size={6} />
                                <span className="font-medium">{l.supplier}</span>
                              </span>
                              <span className="mut">{l.desc}</span>
                            </td>
                            <td className="text-right tn align-top py-1.5">{fmt(l.sellPrice)}</td>
                            <td className="text-right tn align-top py-1.5">{l.marginPct}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="flex justify-between text-xs mt-2 pt-2 bt">
                      <span className="mut">Total · pagado · saldo</span>
                      <span className="tn font-medium">
                        {fmt(tot)}
                        {" · "}
                        {fmt(paidOf(s, t.pnr))}
                        {" · "}
                        {fmt(balOf(s, t))}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-xs mut mt-1">
                    {"Sin cotizar todavía · interés "}
                    {DEST[t.destKey].n}
                  </div>
                )}
              </div>
            );
          })}
          <div className="px-5 py-3 bt">
            <button
              className="b1"
              onClick={() => {
                if (dest === "concierge") setFocus(c.id);
                if (dest) go(dest);
              }}
            >
              {dest === "concierge" ? "Abrir en Concierge" : dest === "pagos" ? "Ver en Pagos" : "Ver llamada"}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
      <div className="px-5 py-3 bb flex items-center justify-between gap-3 shrink-0">
        <span className="text-sm font-semibold whitespace-nowrap">Actividad de agentes</span>
        <span className="text-xs mut whitespace-nowrap shrink-0">
          <span className="tn">{s.auditLog.length}</span>
          {" acciones"}
        </span>
      </div>
      <ol className="flex-1 overflow-y-auto scr dv">
        {s.auditLog.map((a) => (
          <AuditRow key={a.id} a={a} pulse={true} />
        ))}
      </ol>
    </div>
  );
}
