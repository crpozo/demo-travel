/* Paneles de detalle bajo la maqueta 3D: cubiertas y cabinas, recorrido por días y zonas del resort. */
import { Check, Pause, Play } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { PEXELS_CATALOG } from "@/services/pexels";
import { fmt } from "@/lib/format";
import { explorePkg, type ExploreFilters } from "@/views/explore/catalog";
import { DEST } from "@/data/seed";
import { CABINS, CABIN_DECK, DECKS, GAL_STOPS, ZONES, cabinsOnDeck, type Addons, type CabinKey, type Deck, type DeckId, type Zone, type ZoneId } from "./data";
import { PICK } from "@/lib/brand";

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
  // Con la cubierta de cabinas elegida, sus categorías disponibles se destacan.
  const here = cabinsOnDeck(deck).map((c) => c[0]);
  const lit = here.length > 0;
  const curPp = explorePkg("crucero", filters, (CABINS.find((c) => c[0] === cabin) ?? CABINS[0])[2]).pp;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="sf bd rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 bb text-sm font-semibold">Cubiertas</div>
        <ul className="dv">
          {DECKS.map((dk) => (
            <li key={dk.id}>
              <button onClick={() => pickDeck(dk)} className={"w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 " + (deck === dk.id ? "sb pks" : "hv")}>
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
      <div className="sf rounded-lg overflow-hidden" data-tour="cabina" data-lit={lit ? "1" : "0"} style={{ border: "1px solid " + (lit ? PICK : "#E5E7EB"), transition: "border-color .25s" }}>
        <div className="px-4 py-2.5 bb flex items-center justify-between gap-3">
          <span className="text-sm font-semibold">Categoría de cabina</span>
          <span className="text-xs mut">{lit ? `${here.length} disponibles en la cubierta ${CABIN_DECK}` : `En la cubierta ${CABIN_DECK}`}</span>
        </div>
        <ul className="dv">
          {CABINS.map(([k, l, h]) => {
            const p = explorePkg("crucero", filters, h);
            return (
              <li key={k}>
                <button onClick={() => pickCabin(k)} className={"w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 " + (cabin === k ? "sb pks" : "hv")} aria-pressed={cabin === k}>
                  <span className="min-w-0">
                    <span className="text-sm font-medium flex items-center gap-2">
                      {lit && here.includes(k) && <span aria-hidden="true" className="rounded-full" style={{ width: 7, height: 7, background: PICK }} />}
                      {l}
                    </span>
                    <span className="block text-xs mut truncate">{DEST.crucero.hot[h][3]}</span>
                  </span>
                  <span className="text-right whitespace-nowrap">
                    <span className="tn text-sm block">
                      {fmt(p.pp)} <span className="text-xs mut">p/p</span>
                    </span>
                    <span className="tn text-xs mut block">{cabin === k ? "Tu selección" : (p.pp > curPp ? "+" : "−") + fmt(Math.abs(p.pp - curPp)) + " p/p"}</span>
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

interface GalapagosPanelProps {
  day: number;
  playing: boolean;
  /** Reproduce o pausa el recorrido. */
  onToggle: () => void;
  jump: (i: number) => void;
}

/** Línea de tiempo del recorrido y detalle del día bajo la maqueta. */
export function GalapagosPanel({ day, playing, onToggle, jump }: GalapagosPanelProps) {
  const st = GAL_STOPS[day];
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
              <button onClick={() => jump(i)} aria-current={day === i ? "step" : undefined} className={"w-full rounded-md px-2 py-1.5 text-left " + (day === i ? "inkbg pk" : i < day ? "sb" : "hv bd")} style={{ transition: "background-color .3s cubic-bezier(.22,1,.36,1)" }}>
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
      <div key={day} className="vin galday">
        {st.foto && <Photo photo={PEXELS_CATALOG[st.foto]} className="galday-photo" zoom={false} />}
        <div className="px-4 py-4 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h3 className="text-base font-semibold" style={{ letterSpacing: "-.02em" }}>
              {"Día "}
              <span className="tn">{day + 1}</span>
              {" · "}
              {st.t}
            </h3>
            <span className="text-xs mut">
              {st.isla}
              {" · esfuerzo "}
              {st.nivel.toLowerCase()}
            </span>
          </div>
          <ol className="mt-3 flex flex-col" aria-label="Programa del día">
            {st.plan.map(([h, a, d], i) => (
              <li key={h} className="galstep">
                <span className="nm text-xs mut pt-0.5">{h}</span>
                <span className="galstep-rail" aria-hidden="true" data-last={i === st.plan.length - 1 ? "1" : "0"} />
                <span className="pb-3 min-w-0">
                  <span className="block text-sm font-medium">{a}</span>
                  <span className="block text-sm mut">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="px-4 py-4 galday-side flex flex-col gap-3">
          <div>
            <div className="lbl">Avistamientos probables</div>
            <ul className="text-sm mt-1 flex flex-col gap-0.5">
              {st.av.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="lbl">Incluido ese día</div>
            <ul className="text-sm mt-1 flex flex-col gap-0.5">
              {st.incl.map((a) => (
                <li key={a} className="flex gap-1.5">
                  <Check size={14} className="mut" style={{ marginTop: 3 }} />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Tarjetas de zona del resort bajo la maqueta. */
export function ResortPanel({ zone, pickZone }: { zone: ZoneId; pickZone: (z: Zone) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {ZONES.map((z) => (
        <button key={z.id} onClick={() => pickZone(z)} aria-pressed={zone === z.id} className={"sf bd rounded-lg p-4 text-left " + (zone === z.id ? "" : "hv")} style={zone === z.id ? { boxShadow: "inset 0 0 0 1.5px #14140F" } : undefined}>
          <div className="text-sm font-semibold">{z.n}</div>
          <div className="text-xs mut mt-0.5">{z.sub}</div>
          <div className="text-sm mt-2">
            <span className="tn">+{fmt(z.delta)}</span> <span className="text-xs mut">por noche</span>
          </div>
        </button>
      ))}
    </div>
  );
}
