/* Cómo se conectan los agentes con el ERP: tarjetas por sistema y tabla comparativa. */
import type { AgentId } from "@/types/agency";
import { Dot, Status } from "@/components/ui/primitives";
import { Lock, Search } from "@/components/ui/icons";
import { SEM, agentName } from "@/data/seed";
import { reducedMotion } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";

/** Nivel de permiso interno del agente; en pantalla se muestra en lenguaje de negocio. */
type Permission = "write-gated" | "read";
const PERM_LABEL: Record<Permission, string> = { "write-gated": "Con aprobación del equipo", read: "Solo consulta" };

interface SystemNode {
  /** Nombre visible. */
  t: string;
  /** Destino de navegación. */
  v: string;
  srv: AgentId;
  perm: Permission;
  scope: string;
  hoy: string;
  next: string;
}

export const SYS: SystemNode[] = [
  { t: "ERP propio", v: "pagos", srv: "erp-core", perm: "write-gated", scope: "Clientes, viajes, facturas SRI", hoy: "Reservas, clientes y proveedores en un solo sistema.", next: "Clientes, viajes y facturas SRI se consultan y actualizan solos; facturar requiere confirmación." },
  { t: "Concierge", v: "concierge", srv: "concierge", perm: "write-gated", scope: "Cotizaciones y cobros", hoy: "Chat en construcción que solo cotiza.", next: "Cotiza, confirma y cobra el 30% en la conversación con aprobación del cliente." },
  { t: "Kiosco UIO", v: "operaciones", srv: "kiosco-uio", perm: "write-gated", scope: "Solo crea leads", hoy: "Stand con premios y personal.", next: "Cada partida crea cliente y viaje en estado lead." },
  { t: "Call center", v: "call-center", srv: "callcenter", perm: "write-gated", scope: "Notas y extras del viaje", hoy: "Asesores con el ERP abierto.", next: "Copiloto que llena el viaje y alerta a supervisión." },
  { t: "Comisiones", v: "comisiones", srv: "rewards", perm: "write-gated", scope: "Acciones sugeridas", hoy: "Tablero de ganancias por vendedor.", next: "Comisión proyectada calculada desde los viajes." },
  { t: "Pagos", v: "pagos", srv: "bancos", perm: "write-gated", scope: "Conciliación con aprobación humana", hoy: "Integración bancaria funcionando.", next: "Conciliación con aprobación humana de los casos dudosos." },
  { t: "Web de la agencia", v: "explorar", srv: "web-buscador", perm: "read", scope: "Búsqueda y paridad", hoy: "Página y buscador de vuelos y hoteles.", next: "Portada por cliente y paridad de tarifas." },
];

export function Topology() {
  const { state: s, go } = useAgency();
  const recentSet = new Set<AgentId>(s.auditLog.slice(0, 8).map((x) => x.agent));
  const stat = (srv: AgentId) => {
    const a = s.auditLog.filter((x) => x.agent === srv);
    return { r: a.filter((x) => x.type === "read").length, w: a.filter((x) => x.type === "write").length, p: a.filter((x) => x.hitl === "prepared").length, last: a[0] ? a[0].ts : "—", recent: recentSet.has(srv) };
  };
  return (
    <div className="flex flex-col gap-6">
      <div className="sf bd rounded-lg overflow-hidden">
        <div className="px-4 py-3 bb flex flex-wrap items-center justify-between gap-3">
          <h2 className="ed text-base">Agentes conectados al ERP</h2>
          <div className="flex flex-wrap gap-4 text-xs mut">
            <span className="inline-flex items-center gap-1.5">
              <span style={{ width: 18, borderTop: "2px solid #14140F" }} />
              Con aprobación del equipo
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span style={{ width: 18, borderTop: "2px dashed #6E6E64" }} />
              Solo consulta
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Dot k="ok" size={6} />
              <Dot k="act" size={6} />
              Actividad reciente
            </span>
          </div>
        </div>
        <div className="overflow-x-auto scr">
          <div className="p-5" style={{ minWidth: 980 }}>
            <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(7,minmax(0,1fr))" }}>
              {SYS.map((x) => {
                const st = stat(x.srv),
                  w = x.perm !== "read";
                return (
                  <div key={x.srv} className="flex flex-col items-stretch">
                    <button onClick={() => go(x.v)} className="flex-1 bd rounded-md px-3 py-3 text-left hv sf">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs mut">{w ? "Con aprobación" : "Solo consulta"}</span>
                        {w ? <Lock size={13} className="mut" /> : <Search size={13} className="mut" />}
                      </div>
                      <div className="text-sm font-semibold mt-1">{x.t}</div>
                      <div className="text-xs mut">{x.scope}</div>
                      <div className="flex flex-col mt-2 text-xs">
                        <span>
                          <span className="tn font-semibold">{st.r}</span> <span className="mut">{st.r === 1 ? "consulta" : "consultas"}</span>
                        </span>
                        <span>
                          <span className="tn font-semibold">{st.w}</span> <span className="mut">{st.w === 1 ? "acción" : "acciones"}</span>
                        </span>
                      </div>
                      {st.p > 0 && (
                        <div className="mt-1">
                          <Status k="warn">
                            <span className="tn">{st.p}</span>
                            {" preparadas"}
                          </Status>
                        </div>
                      )}
                    </button>
                    <svg className="mx-auto" width="12" height="34" viewBox="0 0 12 34" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
                      <line x1="6" y1="0" x2="6" y2="34" stroke={w ? "#14140F" : "#6E6E64"} strokeWidth="2" strokeDasharray={w ? undefined : "4 3"} />
                      {st.recent && !reducedMotion() && (
                        <circle r="1.75" fill={w ? SEM.ok : SEM.act}>
                          <animateMotion path="M6,0 L6,34" dur="1.6s" repeatCount="indefinite" />
                        </circle>
                      )}
                    </svg>
                  </div>
                );
              })}
            </div>
            <div className="inkbg rounded-md px-5 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold">ERP de la agencia</span>
              <span className="text-xs" style={{ opacity: 0.75 }}>
                <span className="tn">{s.clients.length}</span>
                {" clientes · "}
                <span className="tn">{s.trips.length}</span>
                {" viajes · "}
                <span className="tn">{s.bankTransactions.length}</span>
                {" movimientos · "}
                <span className="tn">{s.auditLog.length}</span>
                {" acciones registradas"}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="sf bd rounded-lg overflow-x-auto scr">
        <table className="tbl" style={{ minWidth: 860 }}>
          <thead>
            <tr>
              <th>Sistema</th>
              <th>Hoy</th>
              <th>Con agentes</th>
              <th>Permiso</th>
              <th className="r">Acciones</th>
              <th className="r">Última</th>
            </tr>
          </thead>
          <tbody>
            {SYS.map((x) => {
              const st = stat(x.srv);
              return (
                <tr key={x.t} className="hv cursor-pointer" onClick={() => go(x.v)}>
                  <td className="font-semibold whitespace-nowrap">
                    {x.t}
                    <div className="text-xs mut font-normal">
                      {"Agente: "}
                      {agentName(x.srv)}
                    </div>
                  </td>
                  <td className="mut">{x.hoy}</td>
                  <td>{x.next}</td>
                  <td className="whitespace-nowrap">
                    <Status k={x.perm === "read" ? "off" : "act"}>{PERM_LABEL[x.perm]}</Status>
                  </td>
                  <td className="r tn">{st.r + st.w}</td>
                  <td className="r nm text-xs">{st.last}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
