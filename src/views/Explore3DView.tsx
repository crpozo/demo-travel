/* Explorar en 3D: tres maquetas WebGL (Three.js / React Three Fiber, geometría procedural)
   con configuración y precio en vivo. El escenario y cada escena se cargan bajo demanda. */
import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import type { LineItem } from "@/types/agency";
import { SEM } from "@/data/seed";
import { li, sum } from "@/lib/agency";
import { fmt } from "@/lib/format";
import { useAgency, useAgencyStore } from "@/store/useAgencyStore";
import { AN } from "@/components/ui/AnimatedNumber";
import { Check, MessageSquare } from "@/components/ui/icons";
import { Stepper } from "@/components/ui/primitives";
import { Seg } from "@/components/ui/SegmentedControl";
import { EXPLODED_ISO, EXPLODED_POSE, PRESETS, ZONE_POSE, cabinPose, deckPose, galStopPose, type CamPose } from "@/scenes3d/poses";
import { SCENES, explorePkg, type ExploreFilters, type SceneKey } from "@/views/explore/catalog";
import { useArmar } from "@/views/explore/useArmar";
import { ADDON_DECKS, AMBS, CABINS, DECKS, GAL_CABINS, GAL_STOPS, VIEWS3, ZONES, isSceneKey, type Addons, type Amb, type CabinKey, type Deck, type DeckId, type GalCabinKey, type RoomViewKey, type Zone, type ZoneId } from "./explore3d/data";
import { CruisePanel, GalapagosPanel, ResortPanel } from "./explore3d/panels";

const TravelCanvas3D = lazy(() => import("@/scenes3d/TravelCanvas3D"));
const CruiseScene3D = lazy(() => import("@/scenes3d/CruiseScene3D"));
const GalapagosScene3D = lazy(() => import("@/scenes3d/GalapagosScene3D"));
const ResortScene3D = lazy(() => import("@/scenes3d/ResortScene3D"));

const SCENE_KEYS = Object.keys(SCENES) as SceneKey[];
const LAST_DAY = GAL_STOPS.length - 1;

/** Elemento que cumple la condición; las claves son uniones cerradas, así que siempre existe. */
const pick = <T,>(arr: readonly T[], pred: (x: T) => boolean): T => arr.find(pred) ?? arr[0];

export default function Explore3DView() {
  const { state: s, dispatch, go } = useAgency();
  const active = useAgencyStore((st) => st.view === "3d");
  const armar = useArmar();
  const scene: SceneKey = isSceneKey(s.ui.scene) ? s.ui.scene : "crucero";
  const [amb, setAmb] = useState<Amb>("dia");
  /** Encuadre pedido a la cámara; `n` cambia en cada petición para relanzar la transición. */
  const [shot, setShot] = useState<{ pose: CamPose; n: number }>({ pose: PRESETS[scene].inicio, n: 0 });
  const [auto, setAuto] = useState(false);
  const paxSeed = s.ui.pax;
  const [F, setF] = useState(() => (paxSeed ? { ad: paxSeed.ad, ni: paxSeed.ni } : { ad: 2, ni: 0 }));
  // Viajeros que llegan desde Explorar: se aplican una vez por cada salto a 3D.
  const [seenPax, setSeenPax] = useState(paxSeed);
  if (paxSeed !== seenPax) {
    setSeenPax(paxSeed);
    if (paxSeed) setF({ ad: paxSeed.ad, ni: paxSeed.ni });
  }
  const [exploded, setExploded] = useState(false);
  const [deck, setDeck] = useState<DeckId>(9);
  const [cabin, setCabin] = useState<CabinKey>("balcon");
  const [addons, setAddons] = useState<Addons>({});
  const [day, setDay] = useState(0);
  const [arrived, setArrived] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [galCab, setGalCab] = useState<GalCabinKey>("doble");
  const [zone, setZone] = useState<ZoneId>("villas");
  const [view, setView] = useState<RoomViewKey>("mar");

  const focus = (pose: CamPose) => {
    setAuto(false);
    setShot((c) => ({ pose, n: c.n + 1 }));
  };
  useEffect(() => {
    setShot((c) => ({ pose: PRESETS[scene].inicio, n: c.n + 1 }));
    setAuto(false);
    setPlaying(false);
  }, [scene]);

  /* ---- precios y configuración ----
     Solo dependen de la configuración del viaje: el ambiente (Día / Atardecer / Noche), la cámara
     y el recorrido del yate no entran en el cálculo, así que la tarifa no cambia al alternarlos. */
  const priced = useMemo(() => {
    const destKey = scene === "crucero" ? "crucero" : scene === "galapagos" ? "galapagos" : "cancun";
    const baseF: ExploreFilters = { ...F, style: "boutique", hint: null };
    const cabinOpt = pick(CABINS, (c) => c[0] === cabin),
      galOpt = pick(GAL_CABINS, (c) => c[0] === galCab),
      zoneOpt = pick(ZONES, (x) => x.id === zone),
      viewOpt = pick(VIEWS3, (x) => x[0] === view);
    const hIdx = scene === "crucero" ? cabinOpt[2] : scene === "galapagos" ? 2 : 1;
    const o = explorePkg(destKey, baseF, hIdx),
      pax = F.ad + F.ni,
      rooms = o.r.rooms,
      noches = o.r.noches;
    const extras: LineItem[] = [];
    if (scene === "crucero")
      DECKS.forEach((dk) => {
        if (dk.addon && addons[dk.addon.id]) {
          const sell = dk.addon.per === "persona" ? dk.addon.price * pax : dk.addon.price;
          extras.push(li("extra", dk.addon.n + " · " + dk.n, "Royal Caribbean", Math.round(sell * 0.75), sell));
        }
      });
    if (scene === "galapagos") {
      if (galOpt[2]) extras.push(li("extra", galOpt[1], "Yate Anahí", Math.round(galOpt[2] * pax * 0.78), galOpt[2] * pax));
    }
    if (scene === "resort") {
      const sell = (zoneOpt.delta + viewOpt[2]) * noches * rooms;
      if (sell) extras.push(li("extra", `${zoneOpt.n} · ${viewOpt[1].toLowerCase()} · ${noches} noches`, o.hotel.n, Math.round(sell * 0.8), sell));
    }
    const lineBy = (k: string): number => o.items.find((l) => l.kind === k)?.sellPrice ?? 0,
      extraSum = sum(extras, (l) => l.sellPrice),
      total = o.tot + extraSum;
    const config: [string, string][] =
      scene === "crucero"
        ? [["Barco", "Royal Caribbean · 8 noches desde Miami"], ["Cabina", cabinOpt[1] + " · cubierta 9"], ["Ruta", "Miami → Cozumel → Gran Caimán → Nassau"], ...extras.map((e): [string, string] => ["Añadido", e.desc])]
        : scene === "galapagos"
          ? [
              ["Yate", "Yate Anahí · 5 noches"],
              ["Cabina", galOpt[1]],
              ["Recorrido", GAL_STOPS.map((x) => x.isla).join(" → ")],
            ]
          : [
              ["Resort", o.hotel.n + " · Cancún"],
              ["Ubicación", zoneOpt.n],
              ["Vista", viewOpt[1]],
              ["Estancia", `${noches} noches · ${rooms} habitación${rooms > 1 ? "es" : ""}`],
            ];
    const fare: [string, number][] = [
      ["Vuelos desde Quito", lineBy("vuelo")],
      [scene === "crucero" ? "Crucero y cabina" : scene === "galapagos" ? "Yate y pensión completa" : "Hotel", lineBy("hotel")],
      ...(extras.length ? [["Mejoras elegidas", extraSum] as [string, number]] : []),
      ["Traslados", lineBy("traslados")],
      ["Seguro de viaje", lineBy("seguro")],
    ];
    return { destKey, baseF, cabinOpt, galOpt, o, pax, noches, rooms, extras, total, config, fare };
  }, [scene, F, cabin, addons, galCab, zone, view]);
  const { baseF, o, pax, noches, extras, total, config, fare } = priced;
  const reserve = () => armar({ ...o, items: o.items.concat(extras), tot: total }, { ...baseF, style: scene === "resort" ? "todo" : "boutique" }, s.ui.profile !== undefined ? s.ui.profile : "sofia", extras);

  /* ---- Galápagos: recorrido día a día ---- */
  // Con el recorrido en marcha, cada llegada programa la salida hacia la parada siguiente.
  useEffect(() => {
    if (!playing || arrived !== day) return;
    if (day >= LAST_DAY) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setDay(day + 1), 750);
    return () => window.clearTimeout(t);
  }, [playing, arrived, day]);
  const jump = (i: number) => {
    setPlaying(false);
    setDay(i);
    focus(galStopPose(i));
  };
  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (day >= LAST_DAY) {
      setDay(0);
      focus(galStopPose(0));
    }
    setAuto(false);
    setPlaying(true);
  };

  /* ---- selección en la maqueta ---- */
  const pickDeck = (dk: Deck) => {
    const open = exploded || dk.id === 9;
    setDeck(dk.id);
    if (dk.id === 9) setExploded(true);
    focus(deckPose(dk.id, open));
    const ad = dk.addon;
    if (ad) setAddons((a) => ({ ...a, [ad.id]: true }));
  };
  const pickCabin = (k: CabinKey) => {
    setCabin(k);
    setDeck(9);
    setExploded(true);
    focus(cabinPose(k));
  };
  const pickZone = (z: Zone) => {
    setZone(z.id);
    focus(ZONE_POSE[z.id]);
  };

  return (
    <div>
      <div className="px-6 md:px-8 py-3 sf bb flex flex-wrap items-center justify-between gap-3">
        <Seg tabs ariaLabel="Experiencia 3D" value={scene} onChange={(k) => dispatch({ type: "UI", ui: { scene: k, sceneDest: SCENES[k].dest } })} options={SCENE_KEYS.map((k) => [k, SCENES[k].n] as const)} buttonStyle={{ padding: "7px 14px" }} />
      </div>
      <div className="p-6 md:p-8 x3d">
        <div className="flex flex-col gap-4 min-w-0">
          <div data-tour="3d" className="sf bd rounded-lg overflow-hidden">
            <div className="px-3 py-2 bb flex flex-wrap items-center gap-2">
              <div className="seg" role="group" aria-label={"Cámara"}>
                <button onClick={() => focus(scene === "crucero" && exploded ? EXPLODED_ISO : PRESETS[scene].iso)}>Isométrica</button>
                <button onClick={() => focus(PRESETS[scene].top)}>Superior</button>
                <button aria-pressed={auto} onClick={() => setAuto((a) => !a)}>
                  Auto-rotar
                </button>
                <button
                  onClick={() => {
                    focus(PRESETS[scene].inicio);
                    setExploded(false);
                  }}
                >
                  Reiniciar
                </button>
              </div>
              <Seg className="ml-auto" ariaLabel="Ambiente" value={amb} onChange={setAmb} options={AMBS} />
            </div>
            <div className={"s3d amb-" + amb} aria-label={`Maqueta 3D de ${SCENES[scene].n}. Arrastra para girar.`} role="application">
              <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center text-sm mut">Preparando la maqueta 3D…</div>}>
                <TravelCanvas3D amb={amb} pose={shot.pose} poseKey={shot.n} autoRotate={auto} active={active} sea={scene === "crucero" ? "caribe" : "turquesa"}>
                  {scene === "crucero" ? (
                    <CruiseScene3D deck={deck} cabin={cabin} addons={addons} exploded={exploded} pickDeck={pickDeck} />
                  ) : scene === "galapagos" ? (
                    <GalapagosScene3D day={day} jump={jump} onArrive={setArrived} />
                  ) : (
                    <ResortScene3D zone={zone} pickZone={pickZone} />
                  )}
                </TravelCanvas3D>
              </Suspense>
              <div className="absolute text-xs px-2 py-1 rounded hint3d" style={{ left: 12, bottom: 12, pointerEvents: "none" }}>
                Arrastra para girar · toca una zona
              </div>
              {scene === "crucero" && (
                <button
                  className="b2 absolute"
                  style={{ right: 12, bottom: 12 }}
                  aria-pressed={exploded}
                  onClick={() => {
                    setExploded((x) => !x);
                    focus(exploded ? PRESETS.crucero.inicio : EXPLODED_POSE);
                  }}
                >
                  {exploded ? "Juntar cubiertas" : "Separar cubiertas"}
                </button>
              )}
            </div>
          </div>
          {scene === "crucero" && <CruisePanel deck={deck} cabin={cabin} addons={addons} filters={baseF} pickDeck={pickDeck} pickCabin={pickCabin} />}
          {scene === "galapagos" && <GalapagosPanel day={day} playing={playing} onToggle={togglePlay} jump={jump} />}
          {scene === "resort" && <ResortPanel zone={zone} pickZone={pickZone} />}
        </div>
        <aside className="sf bd rounded-lg flex flex-col">
          <div className="px-5 pt-5 pb-3 bb">
            <div className="lbl">Tu configuración</div>
            <div className="ed text-2xl mt-1">{SCENES[scene].n}</div>
          </div>
          <dl className="px-5 py-3 flex flex-col gap-2 text-sm bb">
            {config.map(([k, v], i) => (
              <div key={k + i} className="flex justify-between gap-3">
                <dt className="mut shrink-0">{k}</dt>
                <dd className="font-medium text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="px-5 py-3 flex flex-col gap-2 bb">
            <Stepper label="Adultos" value={F.ad} min={1} max={6} onChange={(v) => setF((f) => ({ ...f, ad: v }))} />
            <Stepper label={"Niños"} value={F.ni} min={0} max={4} onChange={(v) => setF((f) => ({ ...f, ni: v }))} />
            {scene === "galapagos" && (
              <Seg className="mt-1" ariaLabel="Cabina del yate" value={galCab} onChange={setGalCab} options={GAL_CABINS.map(([k, l]) => [k, l.replace("Cabina ", "")] as const)} />
            )}
            {scene === "resort" && (
              <Seg className="mt-1" ariaLabel="Tipo de vista" value={view} onChange={setView} options={VIEWS3.map(([k, l]) => [k, l] as const)} />
            )}
            {scene === "crucero" &&
              ADDON_DECKS.map((dk) => (
                <label key={dk.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2">
                    <input type="checkbox" checked={!!addons[dk.addon.id]} onChange={(e) => setAddons((a) => ({ ...a, [dk.addon.id]: e.target.checked }))} style={{ accentColor: "#14140F" }} />
                    {dk.addon.n}
                  </span>
                  <span className="tn mut text-xs">+{fmt(dk.addon.per === "persona" ? dk.addon.price * pax : dk.addon.price)}</span>
                </label>
              ))}
          </div>
          <div className="px-5 py-3 flex flex-col gap-1.5 text-sm bb">
            <div className="lbl mb-1">Desglose de tarifa</div>
            {fare.map(([l, v]) => (
              <div key={l} className="flex justify-between gap-3">
                <span className="mut">{l}</span>
                <span className="tn">{fmt(v)}</span>
              </div>
            ))}
            <div className="flex justify-between gap-3 bt pt-2 mt-1">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-semibold">
                <AN v={total} f={fmt} />
              </span>
            </div>
            <div className="flex justify-between gap-3 text-xs mut">
              <span>
                <span className="tn">{pax}</span>
                {" viajeros · "}
                <span className="tn">{noches}</span>
                {" noches"}
              </span>
              <span>
                <AN v={Math.round(total / pax)} f={fmt} />
                {" por persona"}
              </span>
            </div>
          </div>
          <div className="px-5 py-3 text-sm flex flex-col gap-1.5">
            <div className="flex gap-2">
              <Check size={15} color={SEM.ok} style={{ marginTop: 2 }} />
              <span>
                {"Cancelación gratuita hasta "}
                <span className="tn">{o.par.cancel}</span>
                {" días antes de la salida."}
              </span>
            </div>
            <div className="flex gap-2">
              <Check size={15} color={SEM.ok} style={{ marginTop: 2 }} />
              <span>
                {"Reservas con "}
                <span className="tn">{fmt(total * 0.3)}</span>; el saldo se paga hasta 30 días antes.
              </span>
            </div>
          </div>
          <div className="px-5 pb-5 mt-auto flex flex-col gap-2">
            <button className="b1 justify-center py-2.5" onClick={reserve}>
              <MessageSquare size={14} />
              Reservar esta configuración
            </button>
            <button className="b2 justify-center" onClick={() => go("explorar")}>
              Volver a Explorar y Cotizar
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
