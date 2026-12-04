/* Tarjeta de cambio del Concierge: selección actual, alternativa y efecto sobre el total.
   «Aplicar cambio» actualiza la propuesta, el desglose y el viaje compartido. */
import { Check } from "@/components/ui/icons";
import { fmt } from "@/lib/format";
import type { Advice, AdviceSide } from "./advisor";

interface Props {
  advice: Advice;
  /** La propuesta a la que pertenece sigue abierta y editable. */
  live: boolean;
  /** La alternativa ya es la selección vigente. */
  applied: boolean;
  /** Respuestas por reglas locales (sin asistente en vivo). */
  simulated: boolean;
  onApply: () => void;
}

function Side({ s, other, on, rec }: { s: AdviceSide; other: AdviceSide | null; on: boolean; rec?: boolean }) {
  const rows: [string, string, boolean][] = [
    ["Categoría", `${s.stars} estrellas`, !!other && other.stars !== s.stars],
    ["Vuelo", s.flight, !!other && other.flight !== s.flight],
    ["Cancelación gratuita", `hasta ${s.cancel} días antes`, !!other && other.cancel !== s.cancel],
    ["Abono para reservar", fmt(s.total * 0.3), !!other && other.total !== s.total],
  ];
  return (
    <div className={"advside rounded-md p-3.5 flex flex-col gap-2 min-w-0 " + (rec ? "rec" + (on ? " on" : "") : "sf")} style={rec ? { borderWidth: 1, borderStyle: "solid" } : { border: "1px solid " + (on ? "#14140F" : "#E5E7EB") }}>
      <div className="flex items-center justify-between gap-2">
        <span className="lbl">{s.tag}</span>
        {on && (
          <span className="inline-flex items-center gap-1 text-xs font-medium">
            <Check size={12} />
            Elegida
          </span>
        )}
      </div>
      <div>
        <div className="font-semibold text-sm">{s.title}</div>
        <div className="text-xs mut">{s.sub}</div>
      </div>
      <div className="tn text-xl font-semibold">{fmt(s.total)}</div>
      <dl className="bt pt-2 flex flex-col gap-1 text-xs">
        {rows.map(([l, v, diff]) => (
          <div key={l} className="flex justify-between gap-3">
            <dt className="mut shrink-0">{l}</dt>
            <dd className={"text-right tn " + (diff ? "font-semibold" : "")}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function AdviceCard({ advice: a, live, applied, simulated, onApply }: Props) {
  const curOn = !applied,
    two = !!a.alt;
  return (
    <div className="advcard sf bd rounded-lg overflow-hidden fi self-stretch shrink-0" role="group" aria-label="Cambio propuesto">
      <div className={"advgrid p-3 sb" + (two ? " two" : "")}>
        <Side s={a.current} other={a.alt} on={curOn} />
        {a.alt && <Side s={a.alt} other={a.current} on={applied} rec />}
      </div>
      <div className="bt px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs mut">Efecto sobre el total</div>
          <div className="text-sm font-semibold tn" style={{ color: a.alt && a.diff < 0 && !a.short ? "#047857" : "#14140F" }}>
            {a.effect}
          </div>
        </div>
        {a.apply &&
          (applied ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: "#047857" }}>
              <Check size={14} />
              Cambio aplicado
            </span>
          ) : (
            <button className="b1" disabled={!live} style={live ? undefined : { opacity: 0.5 }} onClick={onApply}>
              Aplicar cambio
            </button>
          ))}
      </div>
      <div className="bt px-4 py-2 text-xs mut">{simulated ? "Asistencia simulada con reglas sobre el catálogo · cifras y disponibilidad de ejemplo" : "Cifras y disponibilidad de ejemplo"}</div>
    </div>
  );
}
