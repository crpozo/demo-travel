import type { ReactNode } from "react";
import { DEST } from "@/data/seed";
import { durTxt, fmt } from "@/lib/format";
import { X } from "@/components/ui/icons";
import { Status } from "@/components/ui/primitives";
import type { ExplorePkg } from "./catalog";

interface Props {
  /** Opciones marcadas para comparar (2 o 3). */
  chosen: ExplorePkg[];
  /** Recomendación redactada (IA o texto guiado). */
  summary: ReactNode;
  cheapest: ExplorePkg | null;
  mostSave: ExplorePkg | null;
  flex: ExplorePkg | null;
  fastest: ExplorePkg | null;
  fitFor: (o: ExplorePkg) => boolean;
  onClose: () => void;
}

/** Panel "Comparación con IA": recomendación y tabla lado a lado. */
export function ComparePanel({ chosen, summary, cheapest, mostSave, flex, fastest, fitFor, onClose }: Props) {
  const rows: [string, (o: ExplorePkg) => ReactNode][] = [
    [
      "Precio por persona",
      (o) => (
        <>
          <span className="tn font-semibold">{fmt(o.pp)}</span>
          {o === cheapest && (
            <div>
              <Status k="ok">Mejor precio</Status>
            </div>
          )}
        </>
      ),
    ],
    ["Total del viaje", (o) => <span className="tn">{fmt(o.tot)}</span>],
    [
      "Ahorro vs. portales públicos",
      (o) => {
        const v = o.par.ota - o.par.mv;
        return (
          <>
            {v > 0 ? <span className="tn">{fmt(v)}</span> : <span className="mut">Mismo precio</span>}
            {o === mostSave && v > 0 && (
              <div>
                <Status k="ok">Más ahorro</Status>
              </div>
            )}
          </>
        );
      },
    ],
    [
      "Cancelación gratuita",
      (o) => (
        <>
          <span>
            {"Hasta "}
            <span className="tn">{o.par.cancel}</span>
            {" días antes"}
          </span>
          {o === flex && (
            <div>
              <Status k="ok">Más flexible</Status>
            </div>
          )}
        </>
      ),
    ],
    [
      "Vuelo desde Quito",
      (o) => (
        <>
          <span>
            {o.flight.esc ? o.flight.esc + " escala" : "Directo"}
            {" · "}
            <span className="tn">{durTxt(o.flight.dur)}</span>
          </span>
          {o === fastest && (
            <div>
              <Status k="ok">Más rápido</Status>
            </div>
          )}
        </>
      ),
    ],
    [
      "Ubicación y amenidades",
      (o) => (
        <span>
          {o.hotel.perk}
          {" · "}
          <span className="tn">{o.hotel.st}</span>
          {" estrellas"}
        </span>
      ),
    ],
    ["Época", (o) => (o.inSeason ? <Status k="ok">Mejor época</Status> : <Status k="warn">Fuera de temporada alta</Status>)],
    ["Para tu perfil", (o) => (fitFor(o) ? <Status k="act">Encaja con tu estilo</Status> : <span className="mut">—</span>)],
  ];
  return (
    <div className="vin shim sf bd rounded-lg mb-4 overflow-hidden" aria-live="polite">
      <div className="px-4 py-3 bb flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">Comparación con IA</span>
        <button className="mut hv rounded p-1" aria-label="Cerrar comparación" onClick={onClose}>
          <X size={14} />
        </button>
      </div>
      <p className="px-4 py-3 text-sm bb sb">{summary}</p>
      <div className="overflow-x-auto scr">
        <table className="tbl" style={{ minWidth: 560 }}>
          <thead>
            <tr>
              <th />
              {chosen.map((o) => (
                <th key={o.id} style={{ color: "#14140F", fontWeight: 600, fontSize: 13 }}>
                  {DEST[o.k].n}
                  <div className="mut font-normal" style={{ fontSize: 12 }}>
                    {o.hotel.n}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([l, f]) => (
              <tr key={l}>
                <td className="mut" style={{ whiteSpace: "nowrap" }}>
                  {l}
                </td>
                {chosen.map((o) => (
                  <td key={o.id}>{f(o)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
