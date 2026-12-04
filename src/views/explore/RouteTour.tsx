/* Barra del recorrido de la ruta bajo el mapa: reproducir o pausar, saltar a una parada
   y volver a la vista general. El tramo aéreo y el marítimo se distinguen como en el mapa. */
import { Fragment } from "react";
import type { MapTour } from "@/components/map/TravelMap3D";
import { Pause, Play } from "@/components/ui/icons";

export interface TourState {
  /** Parada hasta la que se revela la ruta; `null` = vista general. */
  step: number | null;
  playing: boolean;
  /** Última parada a la que llegó la línea. */
  arrived: number | null;
  /** Cambia en cada salto para que el mapa lo repita aunque la parada sea la misma. */
  n: number;
}

export const TOUR_IDLE: TourState = {
  step: null,
  playing: false,
  arrived: null,
  n: 0,
};

interface Props {
  tour: MapTour;
  state: TourState;
  onToggle: () => void;
  onJump: (i: number) => void;
  onOverview: () => void;
}

export function RouteTour({ tour, state, onToggle, onJump, onOverview }: Props) {
  const { step, playing } = state;
  const last = tour.legs.length;
  const label = playing ? "Pausar" : step === null || step >= last ? "Recorrer la ruta" : "Continuar";
  return (
    <div className="xtour" data-tour="ruta" role="group" aria-label="Recorrido de la ruta">
      <button className="b1" onClick={onToggle} aria-pressed={playing}>
        {playing ? <Pause size={14} /> : <Play size={14} />}
        {label}
      </button>
      <ol className="xtour-stops" aria-label="Paradas de la ruta">
        {tour.stops.map((st, i) => (
          <Fragment key={st.id}>
            {i > 0 && <li aria-hidden="true" className="xtour-leg" data-kind={tour.legs[i - 1].kind} data-done={step === null || i <= step ? "1" : "0"} />}
            <li>
              <button className="xtour-stop" aria-current={step === i ? "step" : undefined} data-done={step === null || i <= step ? "1" : "0"} onClick={() => onJump(i)}>
                {st.label}
              </button>
            </li>
          </Fragment>
        ))}
      </ol>
      <button className="b2" onClick={onOverview} disabled={step === null && !playing} style={step === null && !playing ? { opacity: 0.5 } : undefined}>
        Vista general
      </button>
    </div>
  );
}

/** Leyenda sobre el mapa: cómo se dibuja cada tramo. */
export function RouteLegend() {
  return (
    <div className="xtour-legend" aria-label="Leyenda de la ruta">
      <span className="xtour-key">
        <i data-kind="aire" />
        Vuelo desde Quito
      </span>
      <span className="xtour-key">
        <i />
        Navegación desde Miami
      </span>
    </div>
  );
}
