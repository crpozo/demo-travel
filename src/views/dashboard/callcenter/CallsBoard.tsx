/* Call Center · tablero de todas las llamadas del día y resumen de las ya atendidas. Datos ilustrativos. */
import { useState } from "react";
import type { SemKey } from "@/types/agency";
import { fmt } from "@/lib/format";
import { ArrowLeft, ArrowRight, Check, Search } from "@/components/ui/icons";
import { KV, MetricStrip, Section, Status } from "@/components/ui/primitives";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { mmss } from "./script";

type CallState = "vivo" | "cerrada" | "seguimiento" | "perdida";

export interface CallRow {
  id: string;
  hora: string;
  cliente: string;
  asesor: string;
  motivo: string;
  canal: "Teléfono" | "WhatsApp" | "Web";
  secs: number;
  st: CallState;
  /** Ánimo del cliente al cierre, de -1 a 1. */
  animo: number;
  resultado: string;
  valor: number;
  ref?: string;
  resumen: string;
  datos: [string, string][];
  pasos: string[];
}

/** La llamada con guion completo (copiloto en vivo). */
export const LIVE_ID = "c01";

export const CALLS: CallRow[] = [
  { id: "c01", hora: "10:42", cliente: "Roberto Jácome", asesor: "Gabriela R.", motivo: "Crucero por el Caribe · cumpleaños 60", canal: "WhatsApp", secs: 0, st: "vivo", animo: 0.4, resultado: "En curso", valor: 6240, ref: "MV-0426", resumen: "", datos: [], pasos: [] },
  { id: "c02", hora: "10:38", cliente: "Altavista Cia. Ltda.", asesor: "Marco T.", motivo: "Cancún · cambio de habitación", canal: "Teléfono", secs: 312, st: "vivo", animo: 0.2, resultado: "En curso", valor: 44400, ref: "MV-0415", resumen: "La coordinadora del viaje de incentivos pide pasar dos habitaciones dobles a una suite familiar. El hotel confirma disponibilidad con una diferencia de $180.", datos: [["Viajeros", "18 · equipo comercial"], ["Hotel", "Todo incluido, Cancún"], ["Cambio", "2 dobles → 1 suite familiar"], ["Diferencia", "$180"]], pasos: ["Enviar la diferencia para aprobación de la empresa", "Reemitir la confirmación del hotel"] },
  { id: "c03", hora: "10:31", cliente: "Mariana Paz", asesor: "Paola M.", motivo: "Reclamo por cambio de vuelo", canal: "Teléfono", secs: 655, st: "vivo", animo: -0.6, resultado: "En curso · con alerta", valor: 1980, ref: "MV-0388", resumen: "La aerolínea movió el vuelo de regreso seis horas. La clienta pierde una conexión y pide que no se le cobre la penalidad por cambiar de fecha.", datos: [["Ruta", "UIO → MAD"], ["Cambio", "Regreso 6 h más tarde"], ["Penalidad", "$120"], ["Política", "Exonerable por cambio involuntario"]], pasos: ["Supervisión autoriza exonerar la penalidad", "Reubicar en el vuelo de la mañana"] },
  { id: "c04", hora: "10:26", cliente: "Luis Andrade", asesor: "Luis C.", motivo: "Orlando · familia de 5", canal: "Web", secs: 128, st: "vivo", animo: 0.3, resultado: "En curso", valor: 9850, resumen: "Familia de cinco busca parques y hotel con cocina para julio. Comparan dos hoteles cerca de los parques.", datos: [["Viajeros", "2 adultos, 3 niños"], ["Fecha", "Julio · 8 noches"], ["Interés", "Parques + hotel con cocina"], ["Presupuesto", "$10.000"]], pasos: ["Enviar las dos opciones con entradas incluidas"] },
  { id: "c05", hora: "10:12", cliente: "Familia Cordero", asesor: "Daniela P.", motivo: "Punta Cana · forma de pago", canal: "Teléfono", secs: 426, st: "cerrada", animo: 0.7, resultado: "Venta cerrada", valor: 9000, ref: "MV-0430", resumen: "Confirmaron el todo incluido en Punta Cana para cuatro. Pagan 30% por transferencia y el saldo en dos cuotas con tarjeta.", datos: [["Viajeros", "2 adultos, 2 niños"], ["Hotel", "Todo incluido · 7 noches"], ["Anticipo", "$2.700 por transferencia"], ["Saldo", "2 cuotas con tarjeta"]], pasos: ["Enlace de pago seguro enviado", "Factura emitida al recibir el anticipo"] },
  { id: "c06", hora: "09:58", cliente: "Sofía Guerrero", asesor: "Gabriela R.", motivo: "Japón · asientos y traslados", canal: "WhatsApp", secs: 284, st: "cerrada", animo: 0.8, resultado: "Venta adicional", valor: 340, ref: "MV-0401", resumen: "Pidió asientos de ventana juntos para ella y su hermana y sumó el traslado privado en Tokio.", datos: [["Asientos", "Ventana, fila 23"], ["Traslado", "Privado Narita → hotel"], ["Extra", "$340"]], pasos: ["Asientos confirmados con la aerolínea", "Bono del traslado enviado"] },
  { id: "c07", hora: "09:47", cliente: "Carlos Mena", asesor: "Andrés V.", motivo: "Galápagos en yate · 5 días", canal: "Teléfono", secs: 538, st: "seguimiento", animo: 0.5, resultado: "Cotización enviada", valor: 7480, resumen: "Pareja interesada en el yate de 5 días para marzo. Dudan entre cabina doble y superior con ventanal; quieren ver el itinerario día a día.", datos: [["Viajeros", "2 adultos"], ["Fecha", "Marzo"], ["Cabina", "Doble o superior con ventanal"], ["Presupuesto", "$7.500"]], pasos: ["Llamar el jueves con la decisión de cabina", "Mantener la tarifa 48 horas"] },
  { id: "c08", hora: "09:35", cliente: "Verónica Salas", asesor: "Verónica S.", motivo: "Madrid · visa y seguro", canal: "Teléfono", secs: 251, st: "cerrada", animo: 0.4, resultado: "Venta cerrada", valor: 1620, resumen: "Compró el vuelo a Madrid y el seguro de viaje exigido para el ingreso. Recibió la lista de requisitos.", datos: [["Ruta", "UIO → MAD"], ["Seguro", "Cobertura Schengen · 15 días"], ["Total", "$1.620"]], pasos: ["Boleto y póliza enviados al correo"] },
  { id: "c09", hora: "09:21", cliente: "Diego Paredes", asesor: "Esteban N.", motivo: "Cancún · consulta de precios", canal: "Web", secs: 96, st: "perdida", animo: -0.2, resultado: "No concretó", valor: 0, resumen: "Comparaba con un portal público. La tarifa directa era $60 menor, pero quiso pensarlo y cortó.", datos: [["Interés", "Cancún · 5 noches"], ["Comparación", "Portal público $60 más caro"]], pasos: ["Recordatorio automático en 24 horas con la tarifa vigente"] },
  { id: "c10", hora: "09:08", cliente: "Colegio San Rafael", asesor: "Marco T.", motivo: "Viaje de fin de año · 42 alumnos", canal: "Teléfono", secs: 742, st: "seguimiento", animo: 0.6, resultado: "Cotización enviada", valor: 58800, resumen: "Viaje de promoción a Cartagena para 42 alumnos y 4 docentes. Piden plan de pagos mensual para los padres.", datos: [["Grupo", "42 alumnos + 4 docentes"], ["Destino", "Cartagena · 5 noches"], ["Pago", "Cuotas mensuales por familia"]], pasos: ["Reunión con padres el martes", "Bloqueo de cupos aéreos por 7 días"] },
  { id: "c11", hora: "08:52", cliente: "Ana Lucía Vera", asesor: "Camila F.", motivo: "Luna de miel · Maldivas", canal: "WhatsApp", secs: 367, st: "cerrada", animo: 0.9, resultado: "Venta cerrada", valor: 11200, resumen: "Reservaron villa sobre el agua por 6 noches con media pensión. Pidieron cena privada de bienvenida.", datos: [["Viajeros", "2 adultos"], ["Hotel", "Villa sobre el agua · 6 noches"], ["Extra", "Cena privada"]], pasos: ["Anticipo recibido", "Cena confirmada con el hotel"] },
  { id: "c12", hora: "08:40", cliente: "Número no registrado", asesor: "Asistente IA", motivo: "Llamada fuera de cola", canal: "Teléfono", secs: 22, st: "perdida", animo: 0, resultado: "Colgó en espera", valor: 0, resumen: "Colgó antes de ser atendido. El asistente envió un mensaje ofreciendo devolver la llamada.", datos: [["Espera", "22 s"]], pasos: ["Devolver la llamada antes de las 11:00"] },
  { id: "c13", hora: "08:27", cliente: "Patricio Ruiz", asesor: "Andrés V.", motivo: "Crucero por el Caribe · grupo de amigos", canal: "Teléfono", secs: 489, st: "cerrada", animo: 0.6, resultado: "Venta cerrada", valor: 12480, resumen: "Cuatro cabinas exteriores para ocho amigos en la salida de febrero. Cada pareja paga por separado.", datos: [["Viajeros", "8 adultos"], ["Cabinas", "4 exteriores"], ["Pago", "Un enlace por pareja"]], pasos: ["Cuatro enlaces de pago seguro enviados"] },
  { id: "c14", hora: "08:15", cliente: "Elena Borja", asesor: "Daniela P.", motivo: "Cambio de fecha · Lima", canal: "Teléfono", secs: 203, st: "cerrada", animo: 0.3, resultado: "Cambio realizado", valor: 85, resumen: "Adelantó un día su regreso de Lima. Se cobró la diferencia de tarifa.", datos: [["Ruta", "UIO → LIM"], ["Diferencia", "$85"]], pasos: ["Nuevo boleto emitido"] },
];

const ST: Record<CallState, [SemKey, string]> = { vivo: ["act", "En curso"], cerrada: ["ok", "Atendida"], seguimiento: ["warn", "Seguimiento"], perdida: ["bad", "No concretó"] };
const mood = (v: number): [SemKey, string] => (v < -0.2 ? ["bad", "Molesto"] : v > 0.3 ? ["ok", "Satisfecho"] : ["warn", "Neutral"]);
type Filter = "todas" | CallState;

export function CallsBoard({ onOpen }: { onOpen: (id: string) => void }) {
  const [f, setF] = useState<Filter>("todas");
  const [q, setQ] = useState("");
  const k = q.trim().toLowerCase();
  const rows = CALLS.filter((c) => (f === "todas" || c.st === f) && (!k || (c.cliente + c.asesor + c.motivo + (c.ref ?? "")).toLowerCase().includes(k)));
  const closed = CALLS.filter((c) => c.st === "cerrada"),
    done = CALLS.filter((c) => c.st !== "vivo");
  const count = (x: Filter): number => (x === "todas" ? CALLS.length : CALLS.filter((c) => c.st === x).length);
  return (
    <div className="flex flex-col min-h-full">
      <MetricStrip
        items={[
          { l: "Llamadas hoy", n: 1284 },
          { l: "En curso ahora", n: 37 },
          { l: "Espera promedio", v: <span className="nm">00:18</span> },
          { l: "Duración promedio", v: <span className="nm">{mmss(Math.round(done.reduce((a, c) => a + c.secs, 0) / done.length))}</span> },
          { l: "Ventas cerradas por teléfono", n: 186400, f: fmt },
          { l: "Terminan en venta", v: <span className="tn">{Math.round((closed.length / done.length) * 100)}%</span> },
        ]}
      />
      <div className="px-6 py-3 bb sf flex flex-wrap items-center gap-3">
        <SegmentedControl<Filter>
          ariaLabel="Filtrar llamadas"
          value={f}
          onChange={setF}
          options={(["todas", "vivo", "cerrada", "seguimiento", "perdida"] as Filter[]).map((x) => [x, `${x === "todas" ? "Todas" : ST[x][1]} ${count(x)}`] as const)}
        />
        <label className="sb rounded-md flex items-center gap-2 px-3 ml-auto" style={{ height: 34, minWidth: 260 }}>
          <Search size={14} className="mut" />
          <input className="bg-transparent outline-none text-sm flex-1 min-w-0" placeholder="Buscar cliente, asesor o expediente" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar llamadas" />
        </label>
      </div>
      <div className="p-6">
        <div className="sf bd rounded-lg overflow-x-auto scr">
          <table className="w-full text-sm" style={{ minWidth: 860 }}>
            <thead>
              <tr className="text-xs mut text-left bb">
                {["Hora", "Cliente", "Motivo", "Asesor", "Duración", "Ánimo", "Estado", "Valor", ""].map((h, i) => (
                  <th key={i} className={"px-4 py-2.5 font-medium " + (h === "Valor" || h === "Duración" ? "text-right" : "")}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const m = mood(c.animo);
                return (
                  <tr key={c.id} className="bb hv cursor-pointer" onClick={() => onOpen(c.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onOpen(c.id)} aria-label={`Abrir llamada de ${c.cliente}`}>
                    <td className="px-4 py-3 nm mut">{c.hora}</td>
                    <td className="px-4 py-3">
                      <span className="block font-medium">{c.cliente}</span>
                      <span className="block text-xs mut">
                        {c.canal}
                        {c.ref && (
                          <>
                            {" · "}
                            <span className="nm">{c.ref}</span>
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3">{c.motivo}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{c.asesor}</td>
                    <td className="px-4 py-3 nm text-right">{c.st === "vivo" && c.id === LIVE_ID ? "En vivo" : mmss(c.secs)}</td>
                    <td className="px-4 py-3">
                      <Status k={m[0]}>{m[1]}</Status>
                    </td>
                    <td className="px-4 py-3">
                      <Status k={ST[c.st][0]}>{ST[c.st][1]}</Status>
                    </td>
                    <td className="px-4 py-3 nm text-right">{c.valor ? fmt(c.valor) : "—"}</td>
                    <td className="px-4 py-3 text-right mut">
                      <ArrowRight size={14} />
                    </td>
                  </tr>
                );
              })}
              {!rows.length && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center mut">
                    Ninguna llamada coincide con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs mut mt-3">
          Se muestran las <span className="tn">{CALLS.length}</span> llamadas más recientes de <span className="tn">1.284</span>.
        </p>
      </div>
    </div>
  );
}

export function BackToCalls({ onBack }: { onBack: () => void }) {
  return (
    <button className="b2" onClick={onBack}>
      <ArrowLeft size={14} />
      Todas las llamadas
    </button>
  );
}

/** Detalle de una llamada sin guion en vivo: resumen del asistente, datos capturados y siguientes pasos. */
export function CallSummary({ id, onBack }: { id: string; onBack: () => void }) {
  const c = CALLS.find((x) => x.id === id);
  if (!c) return null;
  const m = mood(c.animo);
  return (
    <div className="flex flex-col min-h-full">
      <div className="px-6 md:px-8 py-3 bb sf flex flex-wrap items-center gap-4">
        <BackToCalls onBack={onBack} />
        <div className="flex-1" style={{ minWidth: 260 }}>
          <div className="flex flex-wrap items-center gap-2 text-xs mut">
            {c.ref && <span className="nm ink">{c.ref}</span>}
            <span className="nm">{c.hora}</span>
            <Status k={ST[c.st][0]}>{ST[c.st][1]}</Status>
            <span>· {c.asesor}</span>
          </div>
          <h2 className="ed text-xl">{c.cliente}</h2>
          <p className="text-sm mut">
            {c.canal} · {c.motivo}
          </p>
        </div>
        <span className="inline-flex items-center gap-3 bd rounded-md px-3 py-1.5 text-sm sf">
          <Status k={m[0]}>{m[1]}</Status>
          <span className="nm">{mmss(c.secs)}</span>
        </span>
      </div>
      <div className="cq p-6 md:p-8">
        <div className="cgrid">
          <div className="flex flex-col gap-5">
            <Section title="Resumen de la llamada" sub="Redactado por el asistente al colgar">
              <p className="text-sm" style={{ lineHeight: 1.6 }}>
                {c.resumen}
              </p>
            </Section>
            <Section title="Siguientes pasos" pad={false}>
              <ul className="dv text-sm">
                {c.pasos.map((p) => (
                  <li key={p} className="px-4 py-3 flex items-start gap-2.5">
                    <Check size={14} className="mt-0.5 shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </Section>
          </div>
          <div className="flex flex-col gap-5">
            <Section title="Datos capturados" sub="Guardados en la ficha del cliente" pad={false}>
              <KV rows={[...c.datos, ["Resultado", c.resultado], ["Valor", c.valor ? <span className="nm">{fmt(c.valor)}</span> : "—"]]} />
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}
