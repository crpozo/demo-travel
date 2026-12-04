/* Explorar en 3D: tres maquetas WebGL (Three.js / React Three Fiber, geometría procedural)
   con configuración y precio en vivo. El escenario y cada escena se cargan bajo demanda. */
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { LineItem } from "@/types/agency";
import { SEM } from "@/data/seed";
import { li, sum } from "@/lib/agency";
import { fmt, reducedMotion } from "@/lib/format";
import { useAgency, useAgencyStore } from "@/store/useAgencyStore";
import { AN } from "@/components/ui/AnimatedNumber";
import { Check, MessageSquare } from "@/components/ui/icons";
import { Stepper } from "@/components/ui/primitives";
import { Seg } from "@/components/ui/SegmentedControl";
import { CRUISE_ENTRY_FROM, EXPLODED_ISO, EXPLODED_POSE, PRESETS, ZONE_POSE, cabinPose, deckPose, deckY, galStopPose, type CamPose } from "@/scenes3d/poses";
import { PEXELS_CATALOG } from "@/services/pexels";
import { Photo } from "@/components/ui/Photo";
import { SCENES, explorePkg, type ExploreFilters, type SceneKey } from "@/views/explore/catalog";
import { cruiseRouteText } from "@/views/explore/cruiseRoute";
import { useArmar } from "@/views/explore/useArmar";
import { ADDON_DECKS, AMBS, CABINS, DECKS, GAL_CABINS, GAL_STOPS, VIEWS3, ZONES, isSceneKey, type Addons, type Amb, type CabinKey, type Deck, type DeckId, type GalCabinKey, type RoomViewKey, type Zone, type ZoneId } from "./explore3d/data";
import { CruisePanel, GalapagosPanel, ResortPanel } from "./explore3d/panels";
import { NoScene3D, Scene3DBoundary, canWebGL } from "./explore3d/Fallback";

const TravelCanvas3D = lazy(() => import("@/scenes3d/TravelCanvas3D"));
const CruiseScene3D = lazy(() => import("@/scenes3d/CruiseScene3D"));
const GalapagosScene3D = lazy(() => import("@/scenes3d/GalapagosScene3D"));
const ResortScene3D = lazy(() => import("@/scenes3d/ResortScene3D"));

const SCENE_KEYS = Object.keys(SCENES) as SceneKey[];
const LAST_DAY = GAL_STOPS.length - 1;

/** Elemento que cumple la condición; las claves son uniones cerradas, así que siempre existe. */
const pick = <T,>(arr: readonly T[], pred: (x: T) => boolean): T => arr.find(pred) ?? arr[0];

/** Foto ilustrativa de cada categoría de cabina; la interior no tiene una adecuada en el catálogo. */
const CABIN_PHOTO: Record<CabinKey, keyof typeof PEXELS_CATALOG | null> = { interior: null, vista: "cubiertaMar", balcon: "cabinaBalcon" };

/** Separa las etiquetas de la maqueta que se pisan en pantalla: la de menor prioridad sube y alarga su línea. */
function declutter(stage: HTMLElement) {
  const items = Array.from(stage.querySelectorAll<HTMLElement>(".pin3d")).flatMap((p) => {
    const wrap = p.parentElement;
    if (!wrap) return [];
    const lift = parseFloat(wrap.style.getPropertyValue("--lift")) || 0,
      r = p.getBoundingClientRect();
    if (!r.width) return [];
    return [{ wrap, lift, x0: r.left, x1: r.right, top: r.top + lift, bottom: r.bottom + lift, on: p.dataset.on === "1" }];
  });
  // Primero la etiqueta elegida y las que están más abajo: esas no se mueven.
  items.sort((a, b) => Number(b.on) - Number(a.on) || b.bottom - a.bottom);
  const placed: { x0: number; x1: number; top: number; bottom: number }[] = [];
  for (const it of items) {
    let lift = 0;
    for (let n = 0; n < 8; n++) {
      const hit = placed.find((q) => it.x0 < q.x1 + 6 && it.x1 > q.x0 - 6 && it.top - lift < q.bottom + 4 && it.bottom - lift > q.top - 4);
      if (!hit) break;
      lift = it.bottom - hit.top + 6;
    }
    lift = Math.min(lift, 160);
    if (Math.abs(lift - it.lift) > 1.5) it.wrap.style.setProperty("--lift", lift.toFixed(0) + "px");
    placed.push({ x0: it.x0, x1: it.x1, top: it.top - lift, bottom: it.bottom - lift });
  }
}

export default function Explore3DView() {
  const { state: s, dispatch, go } = useAgency();
  const active = useAgencyStore((st) => st.view === "3d");
  const armar = useArmar();
  const scene: SceneKey = isSceneKey(s.ui.scene) ? s.ui.scene : "crucero";
  const [amb, setAmb] = useState<Amb>("dia");
  /** Encuadre pedido a la cámara; `n` cambia en cada petición para relanzar la transición. */
  const [shot, setShot] = useState<{ pose: CamPose; n: number; snap?: boolean }>({ pose: PRESETS[scene].inicio, n: 0 });
  const [auto, setAuto] = useState(false);
  const paxSeed = s.ui.pax;
  const [F, setF] = useState(() => (paxSeed ? { ad: paxSeed.ad, ni: paxSeed.ni } : { ad: 2, ni: 0 }));
  // Viajeros que llegan desde Explorar: se aplican una vez por cada salto a 3D.
  const [seenPax, setSeenPax] = useState(paxSeed);
  if (paxSeed !== seenPax) {
    setSeenPax(paxSeed);
    if (paxSeed) setF({ ad: paxSeed.ad, ni: paxSeed.ni });
  }
  // Cabina aplicada en Concierge IA: al volver a la maqueta se encuentra seleccionada.
  const cabinSeed = s.ui.cabin;
  const [seenCabin, setSeenCabin] = useState<typeof cabinSeed>(undefined);
  const [exploded, setExploded] = useState(false);
  /** Cubierta en inspección con el barco armado: solo suben las cubiertas que la tapan. */
  const [reveal, setReveal] = useState<DeckId | null>(null);
  const [deck, setDeck] = useState<DeckId>(9);
  const [cabin, setCabin] = useState<CabinKey>(() => CABINS.find((x) => x[2] === cabinSeed?.h)?.[0] ?? "balcon");
  if (cabinSeed !== seenCabin) {
    setSeenCabin(cabinSeed);
    const k = CABINS.find((x) => x[2] === cabinSeed?.h)?.[0];
    if (k && k !== cabin) setCabin(k);
  }
  /** Último cambio de cabina, para mostrar qué cambia respecto de la selección anterior. */
  const [change, setChange] = useState<{ from: CabinKey; to: CabinKey } | null>(null);
  const [addons, setAddons] = useState<Addons>({});
  const [webgl, setWebgl] = useState(canWebGL);
  // La maqueta solo se dibuja mientras está a la vista (vista activa, en pantalla y pestaña visible).
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = stage;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let seen = true;
    const sync = () => setOnScreen(seen && !document.hidden);
    const io = new IntersectionObserver((es) => {
      seen = es[es.length - 1].isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [stage]);
  // Las etiquetas de la maqueta nunca se pisan: se revisan mientras la vista está en pantalla.
  useEffect(() => {
    if (!stage || !active || !onScreen) return;
    const t = window.setInterval(() => declutter(stage), 220);
    return () => window.clearInterval(t);
  }, [stage, active, onScreen]);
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

  /* ---- entrada desde la ficha de Explorar ----
     La foto de la ficha llega volando al marco (SharedFlight) y se queda de fondo hasta que la maqueta
     dibuja; entonces se revela con una sola entrada de cámara y los marcadores aparecen al terminar. */
  const hand = s.ui.handoff && s.ui.handoff.kind === "foto" ? s.ui.handoff : null;
  const handId = hand ? hand.id : null,
    landed = !!hand && !!hand.landed;
  const [intro, setIntro] = useState<{ id: number; src: string; out: boolean } | null>(null);
  const [ready, setReady] = useState<string | number>(0);
  /** Marcadores ocultos mientras dura la entrada. */
  const [quiet, setQuiet] = useState(false);
  const [slow, setSlow] = useState(false);
  const revealing = useRef(false);
  const [revealN, setRevealN] = useState(0);
  // El crucero entra armado: de una vista lejana al encuadre de tres cuartos.
  const entryPose = (): { from: CamPose; to: CamPose } => (scene === "crucero" ? { from: CRUISE_ENTRY_FROM, to: PRESETS.crucero.inicio } : { from: PRESETS[scene].iso, to: PRESETS[scene].inicio });
  useEffect(() => {
    if (handId === null) {
      // El traspaso terminó o se canceló: la maqueta queda como siempre.
      setIntro(null);
      setSlow(false);
      if (!revealing.current) setQuiet(false);
      return;
    }
    const h = useAgencyStore.getState().data.ui.handoff;
    if (!h || !webgl) {
      dispatch({ type: "UI", ui: { handoff: null } });
      return;
    }
    setIntro({ id: h.id, src: h.src || "", out: false });
    setQuiet(true);
    setSlow(false);
    setAuto(false);
    revealing.current = false;
    if (scene === "crucero") {
      setDeck(9);
      setExploded(false);
      setReveal(null);
    }
    setShot((c) => ({ pose: entryPose().from, n: c.n + 1, snap: true }));
    // Solo al llegar un traspaso nuevo; `scene` ya viene fijado por la misma acción.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handId]);
  // Si la maqueta deja de estar disponible a mitad de la entrada, se muestra la alternativa sin foto.
  useEffect(() => {
    if (!webgl && handId !== null) dispatch({ type: "UI", ui: { handoff: null } });
  }, [webgl, handId, dispatch]);
  // Aviso discreto si la maqueta tarda con la foto ya en su marco.
  useEffect(() => {
    if (!landed || !intro || intro.out) return;
    const t = window.setTimeout(() => setSlow(true), 450);
    return () => window.clearTimeout(t);
  }, [landed, intro]);
  // Foto en su marco + maqueta dibujada: se revela y la cámara hace su única entrada.
  const canReveal = !!intro && !intro.out && landed && ready === intro.id;
  useEffect(() => {
    if (!canReveal) return;
    revealing.current = true;
    setIntro((i) => (i ? { ...i, out: true } : i));
    setSlow(false);
    setShot((c) => ({ pose: entryPose().to, n: c.n + 1 }));
    setRevealN((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canReveal]);
  // Con la foto ya fundida, el traspaso termina.
  const outId = intro && intro.out ? intro.id : null;
  useEffect(() => {
    if (outId === null) return;
    const t = window.setTimeout(() => dispatch({ type: "UI", ui: { handoff: null } }), reducedMotion() ? 0 : 460);
    return () => window.clearTimeout(t);
  }, [outId, dispatch]);
  // Red de seguridad: los marcadores aparecen aunque la cámara no llegue a avisar.
  useEffect(() => {
    if (!revealN) return;
    const t = window.setTimeout(() => {
      revealing.current = false;
      setQuiet(false);
    }, 2600);
    return () => window.clearTimeout(t);
  }, [revealN]);
  const settled = () => {
    if (!revealing.current) return;
    revealing.current = false;
    setQuiet(false);
  };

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
        ? [["Barco", "Royal Caribbean · 8 noches desde Miami"], ["Cabina", cabinOpt[1] + " · cubierta 9"], ["Ruta", cruiseRouteText(cabinOpt[2])], ...extras.map((e): [string, string] => ["Añadido", e.desc])]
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
    // Cambio de cabina: se cotiza la selección anterior con la misma lógica y los mismos viajeros.
    let delta: { from: string; to: string; diff: number; rows: [string, string, string][] } | null = null;
    if (scene === "crucero" && change && change.to === cabin) {
      const fromOpt = pick(CABINS, (c) => c[0] === change.from),
        was = explorePkg(destKey, baseF, fromOpt[2]),
        wasTotal = was.tot + extraSum;
      const rows: [string, string, string][] = [];
      if (was.par.cancel !== o.par.cancel) rows.push(["Cancelación gratuita", `${was.par.cancel} días antes`, `${o.par.cancel} días antes`]);
      rows.push(["Abono para reservar", fmt(wasTotal * 0.3), fmt(total * 0.3)]);
      if (was.hotel.perk !== o.hotel.perk) rows.push(["Incluye", was.hotel.perk, o.hotel.perk]);
      delta = { from: fromOpt[1], to: cabinOpt[1], diff: total - wasTotal, rows };
    }
    // Categorías de cabina con su precio por persona, para comparar con la elegida.
    const cats = scene === "crucero" ? CABINS.map(([k, n, h]) => ({ k, n: n.replace("Suite con balcón", "Balcón"), pp: explorePkg(destKey, baseF, h).pp })) : [];
    return { destKey, baseF, cabinOpt, galOpt, o, pax, noches, rooms, extras, total, config, fare, delta, cats };
  }, [scene, F, cabin, change, addons, galCab, zone, view]);
  const { baseF, o, pax, noches, extras, total, config, fare, delta, cats, cabinOpt } = priced;
  const cabinPhotoKey = CABIN_PHOTO[cabin];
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
    // Con el barco armado solo suben las cubiertas que tapan a la elegida; «Separar cubiertas» sigue siendo manual.
    const rv = exploded || dk.id === 0 ? null : dk.id;
    setDeck(dk.id);
    setReveal(rv);
    focus(deckPose(dk.id, exploded, rv));
    const ad = dk.addon;
    if (ad) setAddons((a) => ({ ...a, [ad.id]: true }));
  };
  const pickCabin = (k: CabinKey) => {
    if (k !== cabin) setChange({ from: cabin, to: k });
    setCabin(k);
    setDeck(9);
    setReveal(exploded ? null : 9);
    focus(cabinPose(k, deckY(9, exploded, 9)));
  };
  const pickZone = (z: Zone) => {
    setZone(z.id);
    focus(ZONE_POSE[z.id]);
  };

  const noScene = <NoScene3D cruise={scene === "crucero" ? { deck, cabin, filters: baseF, pickDeck, pickCabin } : undefined} />;
  const canvas = (
    <div ref={setStage} data-shared="foto" className={"s3d amb-" + amb + (quiet ? " quiet" : "")} aria-label={`Maqueta 3D de ${SCENES[scene].n}. Arrastra para girar.`} role="application">
      <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center text-sm mut">Preparando la maqueta 3D…</div>}>
        <TravelCanvas3D amb={amb} pose={shot.pose} poseKey={shot.n} snap={!!shot.snap} autoRotate={auto} active={active && onScreen} sea={scene === "crucero" ? "caribe" : "turquesa"} readyKey={intro ? intro.id : 0} onReady={setReady} onSettle={settled}>
          {scene === "crucero" ? <CruiseScene3D deck={deck} cabin={cabin} addons={addons} exploded={exploded} reveal={reveal} pickDeck={pickDeck} pickCabin={pickCabin} /> : scene === "galapagos" ? <GalapagosScene3D day={day} jump={jump} onArrive={setArrived} follow={playing} /> : <ResortScene3D zone={zone} pickZone={pickZone} />}
        </TravelCanvas3D>
      </Suspense>
      <div className="absolute text-xs px-2 py-1 rounded hint3d" style={{ left: 12, bottom: 12, pointerEvents: "none" }}>
        Arrastra para girar · toca una zona
      </div>
      {intro && (landed || intro.out) && intro.src && <img className="s3d-cover" data-out={intro.out ? "1" : "0"} src={intro.src} alt="" aria-hidden="true" />}
      {intro && !intro.out && landed && slow && (
        <div className="absolute text-xs px-2 py-1 rounded hint3d" role="status" style={{ left: 12, bottom: 12, zIndex: 26, pointerEvents: "none" }}>
          Preparando la maqueta 3D…
        </div>
      )}
      {scene === "crucero" && (
        <button
          className="b2 absolute"
          style={{ right: 12, bottom: 12 }}
          aria-pressed={exploded}
          onClick={() => {
            setExploded((x) => !x);
            setReveal(null);
            focus(exploded ? PRESETS.crucero.inicio : EXPLODED_POSE);
          }}
        >
          {exploded ? "Juntar cubiertas" : "Separar cubiertas"}
        </button>
      )}
    </div>
  );

  return (
    <div>
      <div className="px-6 md:px-8 py-3 sf bb flex flex-wrap items-center justify-between gap-3">
        <Seg tabs ariaLabel="Experiencia 3D" value={scene} onChange={(k) => dispatch({ type: "UI", ui: { scene: k, sceneDest: SCENES[k].dest } })} options={SCENE_KEYS.map((k) => [k, SCENES[k].n] as const)} buttonStyle={{ padding: "7px 14px" }} />
      </div>
      <div className="p-6 md:p-8 x3d">
        <div className="flex flex-col gap-4 min-w-0">
          <div data-tour="3d" className="sf bd rounded-lg overflow-hidden">
            <div className="px-3 py-2 bb flex flex-wrap items-center gap-2" style={webgl ? undefined : { display: "none" }}>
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
                    setReveal(null);
                  }}
                >
                  Reiniciar
                </button>
              </div>
              <Seg className="ml-auto" ariaLabel="Ambiente" value={amb} onChange={setAmb} options={AMBS} />
            </div>
            <Scene3DBoundary fallback={noScene} onFail={() => setWebgl(false)}>{webgl ? canvas : noScene}</Scene3DBoundary>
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
            {scene === "crucero" && <Seg className="mt-1" ariaLabel="Categoría de cabina" value={cabin} onChange={pickCabin} options={CABINS.map(([k, l]) => [k, l.replace("Suite con balcón", "Balcón")] as const)} />}
            {scene === "crucero" && (
              <div className="flex gap-3 mt-1" data-cabin-summary={cabin}>
                {cabinPhotoKey && (
                  <figure className="shrink-0" style={{ width: 96, margin: 0 }}>
                    <Photo photo={PEXELS_CATALOG[cabinPhotoKey]} className="aspect-[4/3] rounded-md" zoom={false} />
                    <figcaption className="mut mt-1" style={{ fontSize: 11 }}>
                      Imagen ilustrativa
                    </figcaption>
                  </figure>
                )}
                <div className="min-w-0 flex-1 text-sm">
                  <div className="font-semibold">{cabinOpt[1]}</div>
                  <div className="text-xs mut">{o.hotel.perk}</div>
                  <div className="mt-1">
                    <span className="tn font-semibold">{fmt(o.pp)}</span>
                    <span className="text-xs mut"> por persona</span>
                  </div>
                  <ul className="mt-1 flex flex-col text-xs mut" aria-label="Diferencia con las otras categorías">
                    {cats
                      .filter((c) => c.k !== cabin)
                      .map((c) => (
                        <li key={c.k} className="flex justify-between gap-2">
                          <span>{c.n}</span>
                          <span className="tn">{(c.pp > o.pp ? "+" : "−") + fmt(Math.abs(c.pp - o.pp)) + " p/p"}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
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
          <AnimatePresence initial={false}>
            {delta && (
              <motion.div key={delta.from + delta.to} role="status" aria-live="polite" className="bb" style={{ overflow: "hidden" }} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
                <div className="px-5 py-3 sb flex flex-col gap-2 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="lbl">Cambio de cabina</span>
                    <button className="text-xs mut hv rounded px-1.5 py-0.5" onClick={() => setChange(null)}>
                      Ocultar
                    </button>
                  </div>
                  <div className="font-medium">
                    {delta.from}
                    {" → "}
                    {delta.to}
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-xl font-semibold tn" style={{ color: delta.diff < 0 ? SEM.ok : "#14140F" }}>
                      {(delta.diff < 0 ? "−" : "+") + fmt(Math.abs(delta.diff))}
                    </span>
                    <span className="text-xs mut text-right">
                      {"Nuevo total "}
                      <span className="tn ink font-semibold">{fmt(total)}</span>
                    </span>
                  </div>
                  <dl className="flex flex-col gap-1.5 bt pt-2">
                    {delta.rows.map(([l, a, b]) => (
                      <div key={l}>
                        <dt className="text-xs mut">{l}</dt>
                        <dd className="text-sm">
                          <span className="mut" style={{ textDecoration: "line-through" }}>
                            {a}
                          </span>
                          {" → "}
                          <span className="font-medium">{b}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
              Continuar al Concierge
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
