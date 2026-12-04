/* Columnas laterales de Concierge IA: resumen del viajero (cliente) y expediente (asesor). */
import { AuditRow } from "@/components/ui/ActivityPanel";
import { RotateCcw } from "@/components/ui/icons";
import { KV, TripStatus } from "@/components/ui/primitives";
import { DEST, ST } from "@/data/seed";
import { sellerName, tTotal } from "@/lib/agency";
import { dShort, fmt } from "@/lib/format";
import type { AgencyState, BookingRequest, Client, Trip } from "@/types/agency";

const HOW_TO = (cruise: boolean) => [cruise ? "Eliges vuelo y cabina en la propuesta." : "Eliges vuelo y hotel en la propuesta.", "Tocas «Solicitar reserva»: la agencia revisa precio y disponibilidad.", "Te llega un enlace de pago seguro por el 30%; el saldo se paga hasta 30 días antes."];

export function ClientAside({ s, c, myTrips, requests = [], cruise = false }: { s: AgencyState; c: Client; myTrips: Trip[]; requests?: BookingRequest[]; cruise?: boolean }) {
  return (
    <aside className="sf flex flex-col">
      <div className="px-5 py-4 bb">
        <div className="lbl mb-1">Tu viaje</div>
        <div className="ed text-xl">{c.kind === "web" ? "Hola" : "Hola, " + c.name.split(" ")[0]}</div>
        <div className="text-xs mut">
          {"Tu asesora: "}
          {sellerName(s, c.seller || "gabriela")}
          {" · responde por WhatsApp"}
        </div>
      </div>
      <div className="bb">
        <div className="px-5 pt-3 pb-1 lbl">Tus viajes</div>
        <ul className="dv">
          {myTrips.length === 0 && <li className="px-5 py-3 text-sm mut">Aún no tienes viajes. Pide una cotización en el chat.</li>}
          {myTrips.map((t) => (
            <li key={t.pnr} className="px-5 py-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{DEST[t.destKey].n}</span>
                <TripStatus st={t.status} />
              </div>
              <div className="text-xs mut mt-0.5">
                {t.departs ? "Sale el " + dShort(t.departs) : "Fecha por definir"}
                {" · "}
                <span className="tn">{t.pax}</span>
                {" viajeros"}
                {t.lineItems.length ? (
                  <>
                    {" · "}
                    <span className="tn">{fmt(tTotal(t))}</span>
                  </>
                ) : null}
              </div>
              {requests
                .filter((r) => r.pnr === t.pnr)
                .map((r) => (
                  <div key={r.folio} className="text-xs mt-1 flex items-center gap-1.5">
                    <span className="nm font-semibold">{r.folio}</span>
                    <span className="mut">Solicitud en revisión</span>
                  </div>
                ))}
            </li>
          ))}
        </ul>
      </div>
      <div className="px-5 py-4">
        <div className="lbl mb-2">Cómo reservas</div>
        <ol className="flex flex-col gap-2.5 text-sm">
          {HOW_TO(cruise).map((x, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="flex items-center justify-center rounded-full tn text-xs font-semibold shrink-0" style={{ width: 20, height: 20, border: "1px solid #E5E7EB" }}>
                {i + 1}
              </span>
              <span>{x}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

interface AdvisorProps {
  s: AgencyState;
  c: Client;
  myTrips: Trip[];
  onAttend: (clientId: string) => void;
  onRestart: () => void;
}

export function AdvisorAside({ s, c, myTrips, onAttend, onRestart }: AdvisorProps) {
  const leads = s.clients.filter((x) => x.kind === "lead");
  const trace = s.auditLog.filter((a) => a.clientId === c.id).slice(0, 14);
  return (
    <aside className="sf flex flex-col">
      <div className="px-5 py-4 bb">
        <div className="lbl mb-1">Expediente en el ERP</div>
        <div className="ed text-xl">{c.name}</div>
        <div className="text-xs mut">
          {c.city}
          {" · "}
          {c.source}
          {c.points ? (
            <>
              {" · "}
              <span className="tn">{c.points.toLocaleString("es-EC").replace(/,/g, ".")}</span>
              {" puntos VIP"}
            </>
          ) : null}
        </div>
      </div>
      <div className="px-5 py-2 bb">
        <KV
          rows={[
            ["Prefiere", c.prefs],
            ["Viaja con", c.travelsWith],
            ["Historial", c.history.length ? c.history.map((k) => DEST[k].n).join(", ") : "Sin viajes previos"],
          ]}
        />
      </div>
      <div className="bb">
        <div className="px-5 pt-3 pb-1 lbl">Viajes</div>
        <ul className="dv">
          {myTrips.map((t) => (
            <li key={t.pnr} className="px-5 py-2 flex items-center justify-between gap-2 text-sm">
              <span>
                <span className="nm">{t.pnr}</span>{" "}
                <span className="mut">
                  {"· "}
                  {DEST[t.destKey].n}
                </span>
              </span>
              <TripStatus st={t.status} />
            </li>
          ))}
        </ul>
      </div>
      <div className="bb">
        <div className="px-5 pt-3 pb-1 lbl">Bandeja de leads del kiosco</div>
        <ul className="dv">
          {leads.length === 0 && <li className="px-5 py-2 text-sm mut">Sin leads abiertos.</li>}
          {leads.map((l) => {
            const t = s.trips.find((x) => x.clientId === l.id);
            return (
              <li key={l.id} className={"px-5 py-2 flex items-center justify-between gap-2 text-sm " + (l.id === c.id ? "sb" : "")}>
                <span>
                  <span className="font-semibold">{l.name}</span>{" "}
                  <span className="mut">
                    {"· "}
                    {t ? DEST[t.destKey].c : ""} {t && t.status !== "lead" ? "· " + ST[t.status][0].toLowerCase() : ""}
                  </span>
                </span>
                {l.id !== c.id && (
                  <button className="lnk text-xs font-medium" onClick={() => onAttend(l.id)}>
                    Atender
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="px-5 py-3 bb flex items-center justify-between">
        <h2 className="text-sm font-semibold">Actividad de agentes con este cliente</h2>
        <button className="b2" onClick={onRestart}>
          <RotateCcw size={14} />
          Reiniciar
        </button>
      </div>
      <ol className="flex-1 overflow-y-auto scr dv">
        {trace.length === 0 && <li className="px-5 py-4 text-sm mut">Sin acciones todavía.</li>}
        {trace.map((a) => (
          <AuditRow key={a.id} a={a} />
        ))}
      </ol>
    </aside>
  );
}
