/* Escena "Crucero Caribe": casco, cubiertas separables y ruta por el Caribe. */
import type { CSSProperties } from "react";
import { fmt } from "@/lib/format";
import { explorePkg, type ExploreFilters } from "@/views/explore/catalog";
import { CABINS, DECKS, PORTS, SHIP_D, type Addons, type CabinKey, type Cam, type ClickGuard, type Deck, type DeckId } from "./data";
import { Billboard, Layer } from "./primitives";

interface CruiseSceneProps {
  cam: Cam;
  deck: DeckId;
  cabin: CabinKey;
  addons: Addons;
  exploded: boolean;
  click: ClickGuard;
  pickDeck: (dk: Deck) => void;
}

export function CruiseScene({ cam, deck, cabin, addons, exploded, click, pickDeck }: CruiseSceneProps) {
  const deckZ: Record<DeckId, number> = { 0: 0, 6: exploded ? 120 : 26, 9: exploded ? 230 : 50, 12: exploded ? 340 : 74 };
  const deckStyle = (id: DeckId): CSSProperties => ({ transform: `translateZ(${deckZ[id]}px)` });
  const deckOutline = (id: DeckId) => <path d={SHIP_D} style={{ fill: "var(--deck)", stroke: deck === id ? "#3B82F6" : "var(--deckLine)" }} strokeWidth={deck === id ? 2.5 : 1.2} />;
  return (
    <>
      <Layer w={920} h={560} z={-24} className="sea">
        <svg width="920" height="560" aria-hidden="true">
          <rect width="920" height="560" style={{ fill: "var(--sea)" }} rx="18" />
          {[80, 160, 240, 320, 400, 480].map((y) => (
            <line key={y} x1="20" y1={y} x2="900" y2={y} style={{ stroke: "var(--seaLine)" }} strokeDasharray="2 10" />
          ))}
          <path d="M150,90 Q60,260 90,440 Q280,520 470,470 Q700,360 770,120 Q460,40 150,90" fill="none" style={{ stroke: deck === 0 ? "#3B82F6" : "var(--txt)" }} strokeWidth="2" strokeDasharray="7 6" opacity=".7" />
          {PORTS.map(([n, x, y]) => (
            <g key={n}>
              <circle cx={x} cy={y} r="6" style={{ fill: "var(--deck)", stroke: "var(--txt)" }} strokeWidth="1.5" />
              <text x={x + 10} y={y + 4} fontSize="14" fontWeight="600" style={{ fill: "var(--txt)" }}>
                {n}
              </text>
            </g>
          ))}
        </svg>
      </Layer>
      <Layer w={560} h={180} z={-12}>
        <div style={{ position: "absolute", inset: "30px 20px", borderRadius: 90, background: "var(--shadow)", filter: "blur(14px)" }} />
      </Layer>
      <Layer w={566} h={180} z={0} onClick={click(() => pickDeck(DECKS[3]))} label="Casco y ruta">
        <svg width="566" height="180" aria-hidden="true">
          <path d={SHIP_D} style={{ fill: "var(--hull)", stroke: deck === 0 ? "#3B82F6" : "var(--deckLine)" }} strokeWidth="2" />
          <text x="40" y="100" fontSize="13" style={{ fill: "var(--txt)" }}>
            Casco
          </text>
        </svg>
      </Layer>
      <Layer w={566} h={180} style={deckStyle(6)} onClick={click(() => pickDeck(DECKS[2]))} label="Cubierta 6, restaurantes y teatro">
        <svg width="566" height="180" aria-hidden="true">
          {deckOutline(6)}
          <rect x="380" y="52" width="120" height="76" rx="6" style={{ fill: "var(--hull)", stroke: "var(--deckLine)" }} />
          <text x="398" y="95" fontSize="13" fontWeight="600" style={{ fill: "var(--txt)" }}>
            Teatro
          </text>
          <rect x="40" y="52" width="140" height="76" rx="6" style={{ fill: "var(--hull)", stroke: "var(--deckLine)" }} />
          <text x="52" y="95" fontSize="12.5" fontWeight="600" style={{ fill: "var(--txt)" }}>
            Restaurante principal
          </text>
          <rect x="200" y="52" width="160" height="76" rx="6" style={{ fill: addons.cena ? "rgba(59,130,246,.25)" : "var(--hull)", stroke: "var(--deckLine)" }} />
          <text x="212" y="88" fontSize="12.5" fontWeight="600" style={{ fill: "var(--txt)" }}>
            Restaurantes de
          </text>
          <text x="212" y="104" fontSize="12.5" fontWeight="600" style={{ fill: "var(--txt)" }}>
            especialidad
          </text>
          <text x="40" y="24" fontSize="12" style={{ fill: "var(--txt)" }}>
            Cubierta 6
          </text>
        </svg>
      </Layer>
      <Layer w={566} h={180} style={deckStyle(9)} onClick={click(() => pickDeck(DECKS[1]))} label="Cubierta 9, cabinas y suites">
        <svg width="566" height="180" aria-hidden="true">
          {deckOutline(9)}
          {Array.from({ length: 13 }, (_, i) => {
            const x = 40 + i * 28;
            const cat: CabinKey = i < 6 ? "vista" : "balcon";
            return [0, 1].map((r) => <rect key={i + "-" + r} x={x} y={r ? 120 : 38} width="24" height="22" rx="2" style={{ fill: cabin === cat ? "rgba(59,130,246,.35)" : "var(--win)", stroke: "var(--deckLine)" }} />);
          })}
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={"in" + i} x={68 + i * 28} y="72" width="24" height="36" rx="2" style={{ fill: cabin === "interior" ? "rgba(59,130,246,.35)" : "var(--hull)", stroke: "var(--deckLine)" }} />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <line key={"bl" + i} x1={208 + i * 28} y1="34" x2={228 + i * 28} y2="34" style={{ stroke: "var(--txt)" }} strokeWidth="1.5" />
          ))}
          <text x="40" y="24" fontSize="12" style={{ fill: "var(--txt)" }}>
            Cubierta 9
          </text>
        </svg>
      </Layer>
      <Layer w={566} h={180} style={deckStyle(12)} onClick={click(() => pickDeck(DECKS[0]))} label="Cubierta 12, sol y piscina">
        <svg width="566" height="180" aria-hidden="true">
          {deckOutline(12)}
          <rect x="200" y="60" width="150" height="60" rx="14" style={{ fill: "var(--seaLine)", stroke: "var(--deckLine)" }} />
          <text x="244" y="95" fontSize="13" fontWeight="600" style={{ fill: "var(--txt)" }}>
            Piscina
          </text>
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={50 + i * 16} y="54" width="10" height="26" rx="2" style={{ fill: "var(--hull)", stroke: "var(--deckLine)" }} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={"b" + i} x={50 + i * 16} y="100" width="10" height="26" rx="2" style={{ fill: "var(--hull)", stroke: "var(--deckLine)" }} />
          ))}
          <rect x="380" y="62" width="70" height="56" rx="6" style={{ fill: addons.cabana ? "rgba(59,130,246,.28)" : "var(--hull)", stroke: "var(--deckLine)" }} />
          <text x="388" y="94" fontSize="12" fontWeight="600" style={{ fill: "var(--txt)" }}>
            Cabañas
          </text>
          <text x="40" y="24" fontSize="12" style={{ fill: "var(--txt)" }}>
            Cubierta 12
          </text>
        </svg>
      </Layer>
      {exploded &&
        DECKS.filter((d) => d.id).map((dk) => (
          <Billboard key={dk.id} x={300} y={-40} z={deckZ[dk.id] + 6} cam={cam}>
            <div className="tag3d" style={{ transform: "translate(-50%,-100%)" }}>
              {dk.n}
              {" · "}
              {dk.sub}
            </div>
          </Billboard>
        ))}
    </>
  );
}

interface CruisePanelProps {
  deck: DeckId;
  cabin: CabinKey;
  addons: Addons;
  /** Filtros con los que se cotiza cada categoría de cabina. */
  filters: ExploreFilters;
  pickDeck: (dk: Deck) => void;
  pickCabin: (k: CabinKey) => void;
}

/** Listas de cubiertas y categorías de cabina bajo la maqueta. */
export function CruisePanel({ deck, cabin, addons, filters, pickDeck, pickCabin }: CruisePanelProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="sf bd rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 bb text-sm font-semibold">Cubiertas</div>
        <ul className="dv">
          {DECKS.map((dk) => (
            <li key={dk.id}>
              <button onClick={() => pickDeck(dk)} className={"w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 " + (deck === dk.id ? "sb" : "hv")}>
                <span>
                  <span className="text-sm font-medium">{dk.n}</span>
                  <span className="block text-xs mut">{dk.sub}</span>
                </span>
                {dk.addon && <span className="text-xs mut whitespace-nowrap">{addons[dk.addon.id] ? "Añadido" : "+" + fmt(dk.addon.price) + (dk.addon.per === "persona" ? " p/p" : "")}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="sf bd rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 bb text-sm font-semibold">Categoría de cabina</div>
        <ul className="dv">
          {CABINS.map(([k, l, h]) => {
            const p = explorePkg("crucero", filters, h);
            return (
              <li key={k}>
                <button onClick={() => pickCabin(k)} className={"w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 " + (cabin === k ? "sb" : "hv")} aria-pressed={cabin === k}>
                  <span className="text-sm font-medium">{l}</span>
                  <span className="tn text-sm">
                    {fmt(p.pp)} <span className="text-xs mut">p/p</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
