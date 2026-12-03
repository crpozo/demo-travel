import { DEST } from "@/data/seed";
import { durTxt, fmt } from "@/lib/format";
import { Cube, MessageSquare } from "@/components/ui/icons";
import { Status, type CSSVars } from "@/components/ui/primitives";
import { EXPLORE, type ExplorePkg } from "./catalog";

interface Props {
  o: ExplorePkg;
  /** Posición en la grilla (escalona la entrada). */
  i: number;
  /** Marcada para comparar. */
  on: boolean;
  /** Ya hay 3 marcadas y esta no es una de ellas. */
  compareDisabled: boolean;
  onToggle: () => void;
  onArmar: () => void;
  on3D: () => void;
}

/** Tarjeta de una opción de viaje en los resultados. */
export function ResultCard({ o, i, on, compareDisabled, onToggle, onArmar, on3D }: Props) {
  const save = o.par.ota - o.par.mv;
  return (
    <article style={{ "--i": i, boxShadow: on ? "inset 0 0 0 1px #14140F" : "none" } as CSSVars} className="sf bd rounded-lg p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs mut">
            {DEST[o.k].n}
            {" · "}
            {o.r.mes}
          </div>
          <h3 className="font-semibold text-base mt-0.5" style={{ letterSpacing: "-.015em" }}>
            {o.hotel.n}
          </h3>
          <div className="text-xs mut">{o.hotel.perk}</div>
        </div>
        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer whitespace-nowrap">
          <input type="checkbox" checked={on} disabled={compareDisabled} onChange={onToggle} style={{ accentColor: "#14140F" }} />
          Comparar
        </label>
      </div>
      <ul className="text-xs flex flex-col gap-1">
        <li className="flex justify-between gap-2">
          <span className="mut">Vuelo</span>
          <span>
            {o.flight.air}
            {" · "}
            {o.flight.esc ? o.flight.esc + " escala" : "directo"}
            {" · "}
            <span className="tn">{durTxt(o.flight.dur)}</span>
          </span>
        </li>
        <li className="flex justify-between gap-2">
          <span className="mut">Estancia</span>
          <span>
            <span className="tn">{o.r.noches}</span>
            {" noches · traslados y seguro"}
          </span>
        </li>
        <li className="flex justify-between gap-2">
          <span className="mut">Cancelación gratuita</span>
          <span>
            {"hasta "}
            <span className="tn">{o.par.cancel}</span>
            {" días antes"}
          </span>
        </li>
      </ul>
      <div className="flex items-end justify-between gap-2 bt pt-3 mt-auto">
        <div>
          <div className="text-xl font-semibold tn" style={{ letterSpacing: "-.02em" }}>
            {fmt(o.pp)}
          </div>
          <div className="text-xs mut">
            {"por persona · "}
            <span className="tn">{fmt(o.tot)}</span>
            {" total"}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {save > 0 && (
            <Status k="ok">
              {"Ahorras "}
              <span className="tn">{fmt(save)}</span>
            </Status>
          )}
          {o.over && <Status k="warn">Sobre tu tope</Status>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="b1 flex-1 justify-center" onClick={onArmar}>
          <MessageSquare size={14} />
          Armar con Concierge IA
        </button>
        {EXPLORE[o.k].scene && (
          <button className="b2" onClick={on3D}>
            <Cube size={14} />
            Explorar en 3D
          </button>
        )}
      </div>
    </article>
  );
}
