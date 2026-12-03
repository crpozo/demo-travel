/* Escena "Galápagos en yate": islas en relieve, recorrido día a día y yate animado. */
import type { Ref } from "react";
import { Pause, Play } from "@/components/ui/icons";
import { GAL_STOPS, ISLANDS, legPt, type Cam, type ClickGuard } from "./data";
import { Billboard, Layer } from "./primitives";

/** Capa de relieve: las islas escaladas hacia su centro, a la altura z. */
function relief(lvl: "" | 2 | 3, sc2: number, z: number) {
  return (
    <Layer key={lvl} w={900} h={560} z={z} style={{ pointerEvents: "none" }}>
      <svg width="900" height="560" aria-hidden="true">
        {ISLANDS.map((isl) => (
          <path key={isl.n} d={isl.d} transform={`translate(${isl.c[0] * (1 - sc2)} ${isl.c[1] * (1 - sc2)}) scale(${sc2})`} style={{ fill: `var(--land${lvl || ""})`, stroke: "var(--deckLine)" }} strokeWidth={1 / sc2} />
        ))}
      </svg>
    </Layer>
  );
}

const legD = (i: number): string => {
  const a = GAL_STOPS[i],
    p = legPt(i, 0.5).c,
    b = GAL_STOPS[i + 1];
  return `M${a.x},${a.y} Q${p.x},${p.y} ${b.x},${b.y}`;
};
const LEGS_D = GAL_STOPS.slice(0, -1)
  .map((_, i) => legD(i))
  .join(" ");

interface GalapagosSceneProps {
  cam: Cam;
  /** Día actual del recorrido (0 a 4). */
  day: number;
  click: ClickGuard;
  jump: (i: number) => void;
  /** Nodo del yate; la vista lo posiciona de forma imperativa. */
  yachtRef: Ref<HTMLDivElement>;
}

export function GalapagosScene({ cam, day, click, jump, yachtRef }: GalapagosSceneProps) {
  return (
    <>
      <Layer w={940} h={600} z={-2}>
        <svg width="940" height="600" aria-hidden="true">
          <rect width="940" height="600" rx="18" style={{ fill: "var(--sea)" }} />
          {[100, 200, 300, 400, 500].map((y) => (
            <line key={y} x1="20" y1={y} x2="920" y2={y} style={{ stroke: "var(--seaLine)" }} strokeDasharray="2 10" />
          ))}
        </svg>
      </Layer>
      {relief("", 1, 0)}
      {relief(2, 0.74, 10)}
      {relief(3, 0.46, 20)}
      <Layer w={900} h={560} z={3} style={{ pointerEvents: "none" }}>
        <svg width="900" height="560" aria-hidden="true">
          <path d={LEGS_D} fill="none" style={{ stroke: "var(--txt)" }} strokeWidth="2" strokeDasharray="6 6" opacity=".55" />
          {GAL_STOPS.slice(0, day).map((_, i) => (
            <path key={i} d={legD(i)} fill="none" stroke="#3B82F6" strokeWidth="3" />
          ))}
          {ISLANDS.map((isl) => (
            <text key={isl.n} x={isl.c[0]} y={isl.c[1] + 4} textAnchor="middle" fontSize="13" fontWeight="600" style={{ fill: "var(--txt)" }} opacity=".75">
              {isl.n}
            </text>
          ))}
        </svg>
      </Layer>
      {GAL_STOPS.map(
        (st, i) =>
          i < 4 && (
            <Billboard key={i} x={st.x - 450} y={st.y - 280} z={28} cam={cam}>
              <button onClick={click(() => jump(i))} className="pin3d" aria-label={`Día ${i + 1}: ${st.isla}`} data-on={day === i || (i === 0 && day === 4) ? "1" : "0"}>
                <span className="tn">{i === 0 ? "1·5" : i + 1}</span>
              </button>
              <span className="stem3d" />
            </Billboard>
          ),
      )}
      <div ref={yachtRef} className="pl" style={{ left: -450, top: -280, width: 0, height: 0, transition: "none" }} aria-hidden="true">
        <div className="yacht3d">
          <svg width="30" height="18" viewBox="0 0 30 18">
            <path d="M2 11h26l-4 6H6z" fill="#14140F" />
            <path d="M8 11V6h10l4 5" fill="#FFFFFF" stroke="#14140F" strokeWidth="1.4" />
            <path d="M12 6V1" stroke="#14140F" strokeWidth="1.4" />
          </svg>
        </div>
      </div>
    </>
  );
}

interface GalapagosPanelProps {
  day: number;
  playing: boolean;
  /** Reproduce o pausa el recorrido. */
  onToggle: () => void;
  jump: (i: number) => void;
}

/** Línea de tiempo del recorrido y detalle del día bajo la maqueta. */
export function GalapagosPanel({ day, playing, onToggle, jump }: GalapagosPanelProps) {
  return (
    <div className="sf bd rounded-lg overflow-hidden">
      <div className="px-4 py-3 bb flex flex-wrap items-center gap-3">
        <button className="b1" onClick={onToggle}>
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? "Pausar" : "Reproducir recorrido"}
        </button>
        <ol className="flex-1 grid grid-cols-5 gap-1" aria-label={"Días del recorrido"}>
          {GAL_STOPS.map((st, i) => (
            <li key={i}>
              <button onClick={() => jump(i)} aria-current={day === i ? "step" : undefined} className={"w-full rounded-md px-2 py-1.5 text-left " + (day === i ? "inkbg" : i < day ? "sb" : "hv bd")} style={{ transition: "background-color .3s cubic-bezier(.22,1,.36,1)" }}>
                <span className="block text-xs" style={{ opacity: 0.75 }}>
                  {"Día "}
                  <span className="tn">{i + 1}</span>
                </span>
                <span className="block text-sm font-medium truncate">{st.isla}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div key={day} className="vin px-4 py-3 grid gap-3 md:grid-cols-3">
        <div className="md:col-span-2">
          <div className="text-sm font-semibold">
            {"Día "}
            <span className="tn">{day + 1}</span>
            {" · "}
            {GAL_STOPS[day].t}
          </div>
          <p className="text-sm mut mt-0.5">{GAL_STOPS[day].d}</p>
        </div>
        <div>
          <div className="text-xs mut">Avistamientos</div>
          <ul className="text-sm mt-0.5">
            {GAL_STOPS[day].av.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
