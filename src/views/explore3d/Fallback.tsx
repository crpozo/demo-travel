/* Alternativa cuando la maqueta 3D no puede mostrarse (sin WebGL o si falla la carga):
   las cubiertas y las cabinas se consultan y eligen en un plano simple, con los mismos precios. */
import { Component, type ReactNode } from "react";
import { fmt } from "@/lib/format";
import { explorePkg, type ExploreFilters } from "@/views/explore/catalog";
import { CABINS, DECKS, cabinsOnDeck, type CabinKey, type Deck, type DeckId } from "./data";

/** El navegador puede crear un contexto WebGL. */
export function canWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

interface BoundaryProps {
  fallback: ReactNode;
  /** Avisa a la vista para que oculte los controles de cámara. */
  onFail?: () => void;
  children: ReactNode;
}

/** Si la escena falla al cargar o al dibujarse, muestra la alternativa en lugar de romper la vista. */
export class Scene3DBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail?.();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface Props {
  /** Datos del crucero; sin ellos solo se muestra el aviso. */
  cruise?: {
    deck: DeckId;
    cabin: CabinKey;
    filters: ExploreFilters;
    pickDeck: (dk: Deck) => void;
    pickCabin: (k: CabinKey) => void;
  };
}

export function NoScene3D({ cruise }: Props) {
  return (
    <div className="s3d-off" role="region" aria-label="Alternativa a la maqueta 3D">
      <div>
        <div className="text-sm font-semibold">La maqueta 3D no está disponible en este dispositivo</div>
        <p className="text-sm mut mt-1">{cruise ? "Consulta las cubiertas y elige tu cabina en este plano. El precio se calcula igual." : "Puedes configurar el viaje con las opciones de esta página. El precio se calcula igual."}</p>
      </div>
      {cruise && (
        <div className="s3d-plan">
          <ol className="flex flex-col gap-1.5" aria-label="Cubiertas del barco">
            {DECKS.map((dk, i) => {
              const on = cruise.deck === dk.id;
              return (
                <li key={dk.id} style={{ paddingInline: dk.id === 0 ? 0 : 8 + i * 14 }}>
                  <button
                    className={"w-full rounded-md px-3 py-2 text-left flex items-center justify-between gap-3 " + (on ? "inkbg" : "sf hv")}
                    style={{
                      border: "1px solid " + (on ? "#14140F" : "#E5E7EB"),
                    }}
                    aria-pressed={on}
                    onClick={() => cruise.pickDeck(dk)}
                  >
                    <span className="text-sm font-medium">{dk.n}</span>
                    <span className="text-xs truncate" style={{ opacity: 0.75 }}>
                      {dk.sub}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div>
            <div className="lbl mb-1.5">{cabinsOnDeck(cruise.deck).length ? "Cabinas en esta cubierta" : "Cabinas (cubierta 9)"}</div>
            <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="Categoría de cabina">
              {CABINS.map(([k, l, h]) => {
                const on = cruise.cabin === k;
                return (
                  <button
                    key={k}
                    role="radio"
                    aria-checked={on}
                    className={"rounded-md px-3 py-2 text-left flex items-center justify-between gap-3 " + (on ? "sb" : "sf hv")}
                    style={{
                      border: "1px solid " + (on ? "#14140F" : "#E5E7EB"),
                    }}
                    onClick={() => cruise.pickCabin(k)}
                  >
                    <span className="text-sm font-medium">{l}</span>
                    <span className="tn text-sm">
                      {fmt(explorePkg("crucero", cruise.filters, h).pp)} <span className="text-xs mut">p/p</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
