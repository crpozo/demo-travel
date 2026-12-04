/* Explorar y Cotizar: buscador dual (por destino o en lenguaje natural), mapa de reserva,
   resultados comparables y paso a Concierge IA o a Explorar en 3D. */
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import type { DestKey } from "@/types/agency";
import { DEST } from "@/data/seed";
import { askClaude } from "@/lib/ai";
import { MESES, durTxt, fmt, reducedMotion, uid } from "@/lib/format";
import { useAgency, useAgencyStore } from "@/store/useAgencyStore";
import { AN } from "@/components/ui/AnimatedNumber";
import type { MapPoint } from "@/components/map/TravelMap3D";
import { ArrowRight, Cube, MessageSquare, Search, X } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { catalogPhoto } from "@/services/pexels";
import { Status } from "@/components/ui/primitives";
import { AnimatePresence, motion } from "framer-motion";
import { SPRING_SOFT, Stagger } from "@/components/ui/motion";
import { Seg } from "@/components/ui/SegmentedControl";
import { EXKEYS, EXPLORE, PROFILES, QUICK, STYLES, explorePkg, minPkg, parseExplore, type ExploreFilters, type ExplorePkg } from "./explore/catalog";
import { ComparePanel } from "./explore/ComparePanel";
import { Hero } from "./explore/Hero";
import { ResultCard } from "./explore/ResultCard";
import { TripDetail } from "./explore/TripDetail";
import { go3D, useArmar } from "./explore/useArmar";
import { cruiseTour } from "./explore/cruiseRoute";
import { RouteLegend, RouteTour, TOUR_IDLE, type TourState } from "./explore/RouteTour";

import { MapBoundary, MapLoading } from "@/components/map/MapFallback";
const TravelMap3D = lazy(() => import("@/components/map/TravelMap3D"));

/** Lado de la etiqueta de cada destino para que no se pisen en el Caribe. */
const LABEL_SIDE: Record<string, MapPoint["side"]> = { cancun: "left", crucero: "top", puntacana: "right", galapagos: "left", madrid: "top", dubai: "left" };
const shortName = (n: string) => n.replace(" y Riviera Maya", "").replace(" y Abu Dabi", "").replace(" y España", "");

const scrollToResults = (delay: number) =>
  setTimeout(() => {
    const el = document.getElementById("xres");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, delay);

export function ExploreView() {
  const aiOn = useAgencyStore((s) => s.aiOn);
  const { state: s, dispatch, go } = useAgency();
  const armar = useArmar();
  const [pid, setPid] = useState<string | null>(s.ui.profile !== undefined ? s.ui.profile : "sofia");
  const prof = PROFILES.find((p) => p.id === pid) ?? PROFILES[0];
  const [stage, setStage] = useState<"inicio" | "resultados">("inicio");
  const [text, setText] = useState(QUICK[0]);
  const [F, setF] = useState<ExploreFilters>(() => parseExplore(QUICK[0], { ...PROFILES[0].f, mes: undefined, max: undefined }));
  const [sel, setSel] = useState<DestKey>("crucero");
  /** Vuelo y cabina u hotel elegidos en el detalle del viaje (valen para ese destino). */
  const [chosenOpt, setPick] = useState<{ k: DestKey; h?: number; f?: number } | null>(null);
  const [cmp, setCmp] = useState<string[]>([]);
  const [showCmp, setShowCmp] = useState(false);
  const [aiTxt, setAiTxt] = useState<string | null>(null);
  const [cmpN, setCmpN] = useState(0);
  const [fitN, setFitN] = useState(0);
  /** Recorrido opcional de la ruta en el mapa (solo el crucero lo tiene). */
  const [tour, setTour] = useState<TourState>(TOUR_IDLE);
  const [tourSel, setTourSel] = useState(sel);
  if (tourSel !== sel) {
    setTourSel(sel);
    setTour(TOUR_IDLE);
  }
  // El mapa se descarga mientras el viajero lee la portada: al buscar ya está listo.
  useEffect(() => {
    void import("@/components/map/TravelMap3D");
  }, []);
  const set = (p: Partial<ExploreFilters>) => {
    setF((f) => ({ ...f, ...p }));
    setShowCmp(false);
    if ("style" in p || "dest" in p) setPick(null);
  };
  const pickProfile = (id: string | null) => {
    const p = PROFILES.find((x) => x.id === id);
    if (!p) return;
    setPid(id);
    setPick(null);
    dispatch({ type: "UI", ui: { profile: id } });
    setF((f) => ({ ...f, ...p.f, hint: null }));
    setCmp([]);
    setShowCmp(false);
  };
  const toTop = () => document.querySelector("main")?.scrollTo(0, 0);
  /** Destino elegido directamente (portada, selector o mapa). */
  const openDest = (k: DestKey) => {
    setSel(k);
    setCmp([]);
    set({ dest: k, tag: null, hint: null });
    if (stage === "inicio") {
      setText(DEST[k].n);
      setStage("resultados");
      toTop();
    }
  };
  /** «Ver todos los destinos» de la portada: resultados sin destino fijado. */
  const openAll = () => {
    setCmp([]);
    set({ dest: null, tag: null, hint: null });
    setText("");
    setStage("resultados");
    toTop();
  };
  const submit = (t: string) => {
    run(t.trim() || QUICK[0]);
    if (stage === "inicio") {
      setStage("resultados");
      toTop();
    }
  };
  const run = (t: string) => {
    const n = parseExplore(t, { ...F, mes: undefined, max: undefined });
    setText(t);
    setPick(null);
    setF(n);
    if (n.dest) setSel(n.dest);
    setCmp([]);
    setShowCmp(false);
  };
  const tag = F.tag;
  const keys = F.dest ? [F.dest] : tag ? EXKEYS.filter((k) => DEST[k].tags.includes(tag)) : EXKEYS;
  const dest = F.dest;
  let opts = dest ? DEST[dest].hot.map((_, h) => explorePkg(dest, F, h)) : (keys.length ? keys : EXKEYS).map((k) => explorePkg(k, F));
  const hintHit = (o: ExplorePkg) => (F.hint && F.hint.test(o.hotel.n + " " + o.hotel.perk) ? 0 : 1);
  opts = opts.sort((a, b) => hintHit(a) - hintHit(b) || Number(a.over) - Number(b.over) || a.pp - b.pp);
  /* Cruceros primero: es lo que más vende la agencia. Sin destino fijado, las cabinas del crucero
     y el yate de Galápagos abren los resultados en su propio bloque. */
  const cruises = dest ? [] : [...DEST.crucero.hot.map((_, h) => explorePkg("crucero", F, h)), explorePkg("galapagos", F, 2)];
  if (!dest) opts = opts.filter((o) => !cruises.some((c) => c.id === o.id));
  const all = [...cruises, ...opts];
  const pk = chosenOpt && chosenOpt.k === sel ? chosenOpt : null;
  const cur = explorePkg(sel, F, pk?.h, pk?.f),
    E = EXPLORE[sel];
  const choose = (p: { h?: number; f?: number }) => setPick({ ...(pk ?? {}), k: sel, ...p });
  const seeDetail = (o: ExplorePkg) => {
    setSel(o.k);
    setPick({ k: o.k, h: o.h });
    setTimeout(() => document.getElementById("xdet")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  /** Opción más económica del destino: es el «desde» real, distinto de la opción que se está viendo. */
  const low = minPkg(sel, F);
  /** La ficha del crucero muestra el barco; las demás, la opción en consideración. */
  const sidePhoto = sel === "crucero" ? catalogPhoto("crucero") : catalogPhoto(sel, cur.hotel.n);
  const photoBox = useRef<HTMLDivElement>(null);
  /** «Explorar en 3D» desde la ficha: la foto viaja al marco del visor y la opción llega seleccionada. */
  const open3D = () => {
    const r = photoBox.current?.getBoundingClientRect();
    go3D(dispatch, go, sel, F, {
      ...(sel === "crucero" ? { cabin: { h: cur.h, n: uid() } } : {}),
      handoff: r && r.width > 40 ? { id: uid(), kind: "foto", rect: [r.left, r.top, r.width, r.height], src: sidePhoto.src, alt: sidePhoto.alt } : null,
    });
  };
  const mapPoints: MapPoint[] = EXKEYS.map((k) => {
    const pp = minPkg(k, F).pp;
    return { id: k, lngLat: [DEST[k].lng, DEST[k].lat], label: shortName(DEST[k].n), sub: "desde " + fmt(pp), side: LABEL_SIDE[k] || "right", ariaLabel: `${DEST[k].n}, desde ${fmt(pp)} por persona` };
  });
  // Recorrido guiado: el paso 1 vuelve a la portada con el ejemplo y el paso 2 abre el crucero y recorre su ruta.
  const guide = useAgencyStore((st) => st.tour);
  const [seenGuide, setSeenGuide] = useState<number | null>(null);
  if (guide !== seenGuide) {
    setSeenGuide(guide);
    if (guide === 0) {
      setStage("inicio");
      setText(QUICK[0]);
    } else if (guide === 1) {
      setText(QUICK[0]);
      setF(parseExplore(QUICK[0], { ...F, mes: undefined, max: undefined }));
      setSel("crucero");
      setCmp([]);
      setShowCmp(false);
      setStage("resultados");
      setTour((x) => ({ step: 0, playing: true, arrived: null, n: x.n + 1 }));
    }
  }
  const tourDef = useMemo(() => (sel === "crucero" ? cruiseTour(cur.h) : null), [sel, cur.h]);
  const tourLast = tourDef ? tourDef.legs.length : 0;
  // Con el recorrido en marcha, cada llegada programa la salida hacia la parada siguiente.
  useEffect(() => {
    if (!tour.playing || tour.step === null || tour.arrived !== tour.step || tour.step >= tourLast) return;
    const t = window.setTimeout(() => setTour((x) => (x.playing && x.step !== null ? { ...x, step: x.step + 1 } : x)), reducedMotion() ? 1400 : 700);
    return () => window.clearTimeout(t);
  }, [tour.playing, tour.step, tour.arrived, tourLast]);
  const tourToggle = () =>
    setTour((x) => {
      if (x.playing) return { ...x, playing: false };
      if (x.step === null || x.step >= tourLast) return { step: 0, playing: true, arrived: null, n: x.n + 1 };
      return { ...x, playing: true };
    });
  const tourJump = (i: number) => setTour((x) => ({ step: i, playing: false, arrived: i, n: x.n + 1 }));
  const tourOverview = () => setTour((x) => ({ step: null, playing: false, arrived: null, n: x.n + 1 }));
  const tourArrive = (i: number) => setTour((x) => ({ ...x, arrived: i, playing: x.playing && i < tourLast }));
  const tourInterrupt = () => setTour((x) => (x.playing ? { ...x, playing: false } : x));
  /** Clic en el mapa: destino, filtros, tarjeta y listado cambian a la vez. */
  const pickOnMap = openDest;
  /** La foto de portada sigue al destino que se reconoce en el texto. */
  const heroDest = parseExplore(text, F).dest || "crucero";
  const toggle = (id: string) => setCmp((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]));
  const chosen = all.filter((o) => cmp.includes(o.id));
  const pax = F.ad + F.ni;
  const compare = async () => {
    setShowCmp(true);
    setAiTxt(null);
    setCmpN((n) => n + 1);
    if (aiOn && chosen.length >= 2) {
      const t = await askClaude(
        `Eres asesor de una agencia de viajes de Quito. Compara en máximo 2 frases, en español cálido y concreto, sin listas ni markdown, estas opciones para un viajero que ${prof.why}: ${chosen
          .map((o) => `${DEST[o.k].n} con ${o.hotel.n} (${o.hotel.perk}), ${fmt(o.pp)} por persona, cancelación gratis hasta ${o.par.cancel} días antes, ${o.flight.esc ? o.flight.esc + " escala" : "vuelo directo"}`)
          .join("; ")}. Di cuál recomiendas y por qué.`,
      );
      if (t) setAiTxt(t.trim());
    }
  };
  /** Opción que gana sola en un criterio (null si hay empate o menos de 2). */
  const best = (f: (o: ExplorePkg) => number): ExplorePkg | null => {
    if (chosen.length < 2) return null;
    const v = chosen.map(f),
      m = Math.max(...v);
    return v.filter((x) => x === m).length === 1 ? chosen[v.indexOf(m)] : null;
  };
  const cheapest = best((o) => -o.pp),
    mostSave = best((o) => o.par.ota - o.par.mv),
    flex = best((o) => o.par.cancel),
    fastest = best((o) => -o.flight.dur);
  const cheapestAny = chosen.length ? chosen.reduce((a, b) => (b.pp < a.pp ? b : a)) : null;
  const fitFor = (o: ExplorePkg) => (pid === "cordero" ? /niños|familia|parque|cocina/i.test(o.hotel.perk + o.hotel.n) : pid === "sofia" ? /boutique|villa|suite|yate/i.test(o.hotel.perk + o.hotel.n) : /todo incluido/i.test(o.hotel.perk + o.hotel.n));
  const pick = chosen.find(fitFor) || cheapestAny;
  /* Recomendación guiada: se muestra cuando la IA no está disponible o no responde. */
  const first = prof.n.split(" ")[0];
  const tpl =
    pick && cheapestAny
      ? `Para ${first === "Invitado" ? "ti" : first}, que ${prof.why}, encaja mejor ${DEST[pick.k].n} con ${pick.hotel.n}: ${pick.hotel.perk.toLowerCase()}${
          pick === cheapestAny ? " y además es la opción más económica" : `, por ${fmt(pick.pp - cheapestAny.pp)} más por persona que la más económica (${DEST[cheapestAny.k].n})`
        }. ${
          flex && flex !== pick
            ? `Si buscas flexibilidad, ${DEST[flex.k].n} permite cancelar gratis hasta ${flex.par.cancel} días antes.`
            : flex === pick
              ? `También tiene la cancelación gratuita más amplia (${pick.par.cancel} días).`
              : `Todas permiten cancelar gratis hasta ${pick.par.cancel} días antes.`
        }`
      : null;
  const barOn = cmp.length > 0 && !showCmp;
  const card = (o: ExplorePkg) => {
    const on = cmp.includes(o.id);
    return <ResultCard key={o.id} o={o} on={on} compareDisabled={!on && cmp.length >= 3} onToggle={() => toggle(o.id)} onDetail={() => seeDetail(o)} onArmar={() => armar(o, F, pid)} on3D={() => go3D(dispatch, go, o.k, F, o.k === "crucero" ? { cabin: { h: o.h, n: uid() } } : {})} />;
  };
  const monthOptions = MESES.map((m) => {
    const M = m[0].toUpperCase() + m.slice(1);
    return (
      <option key={m} value={M}>
        {M}
      </option>
    );
  });
  const home = (
    <motion.div key="inicio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3, ease: "easeOut" } }} transition={{ duration: 0.26, ease: "easeOut" }} style={{ zIndex: 1 }}>
      <Hero text={text} onText={setText} dest={heroDest} F={F} onSubmit={submit} onDest={openDest} onAll={openAll} />
    </motion.div>
  );
  // La portada se funde sobre los resultados (y al revés): nunca queda el lienzo vacío entre ambas.
  if (stage === "inicio")
    return (
      <div className="relative">
        <AnimatePresence mode="popLayout" initial={false}>{home}</AnimatePresence>
      </div>
    );
  return (
    <div className="relative">
    <AnimatePresence mode="popLayout" initial={false}>
    <motion.div key="resultados" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.22 } }} transition={{ duration: 0.26, ease: "easeOut" }}>
      <div className="w-full max-w-none px-6 py-3 sf bb flex flex-col gap-2.5">
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit(text);
          }}
        >
          <button type="button" className="b2" style={{ padding: 9 }} aria-label="Volver al inicio" title="Volver al inicio" onClick={() => setStage("inicio")}>
            <ArrowRight size={15} style={{ transform: "rotate(180deg)" }} />
          </button>
          <div className="relative flex-1" style={{ minWidth: 160 }}>
            <span className="absolute mut" style={{ left: 11, top: 11 }}>
              <Search size={16} />
            </span>
            <input className="inp" style={{ paddingLeft: 34 }} value={text} onChange={(e) => setText(e.target.value)} aria-label="Describe tu viaje" placeholder="Ej. playa en julio con dos niños, todo incluido" />
          </div>
          <select className="inp" style={{ flex: "0 1 210px", minWidth: 140, width: "auto" }} aria-label="Destino" value={F.dest || ""} onChange={(e) => (e.target.value ? openDest(e.target.value) : set({ dest: null, hint: null }))}>
            <option value="">Todos los destinos</option>
            {EXKEYS.map((k) => (
              <option key={k} value={k}>
                {DEST[k].n}
              </option>
            ))}
          </select>
          <button className="b1" type="submit" style={{ padding: "10px 16px" }}>
            Buscar
          </button>
        </form>
        <div className="xfilters text-sm" role="group" aria-label="Fechas, viajeros, estilo y presupuesto">
          <label className="xpill">
            <span className="mut">Mes</span>
            <select aria-label="Mes" className="bg-transparent text-sm font-medium" value={F.mes || ""} onChange={(e) => set({ mes: e.target.value || undefined })}>
              <option value="">Mejor época</option>
              {monthOptions}
            </select>
          </label>
          <span className="xpill" style={{ padding: "2px 4px" }}>
            <button aria-label="Menos adultos" className="px-1.5 mut hv rounded-full" disabled={F.ad <= 1} onClick={() => set({ ad: F.ad - 1 })}>
              −
            </button>
            <span className="tn" aria-live="polite">
              {F.ad}
              {F.ad === 1 ? " adulto" : " adultos"}
            </span>
            <button aria-label="Más adultos" className="px-1.5 mut hv rounded-full" disabled={F.ad >= 8} onClick={() => set({ ad: F.ad + 1 })}>
              +
            </button>
          </span>
          <span className="xpill" style={{ padding: "2px 4px" }}>
            <button aria-label="Menos niños" className="px-1.5 mut hv rounded-full" disabled={F.ni <= 0} onClick={() => set({ ni: F.ni - 1 })}>
              −
            </button>
            <span className="tn" aria-live="polite">
              {F.ni}
              {F.ni === 1 ? " niño" : " niños"}
            </span>
            <button aria-label="Más niños" className="px-1.5 mut hv rounded-full" disabled={F.ni >= 4} onClick={() => set({ ni: F.ni + 1 })}>
              +
            </button>
          </span>
          <Seg ariaLabel="Estilo" value={F.hint ? null : F.style} onChange={(k) => set({ style: k, hint: null })} options={STYLES} buttonStyle={{ padding: "3px 10px" }} />
          <label className="xpill">
            <span className="mut">Máx. por persona</span>
            <span className="tn mut">$</span>
            <input
              aria-label="Presupuesto máximo por persona"
              className="tn bg-transparent font-medium"
              style={{ width: 62, outline: "none" }}
              inputMode="numeric"
              value={F.max || ""}
              placeholder="sin tope"
              onChange={(e) => set({ max: +e.target.value.replace(/\D/g, "") || undefined })}
            />
          </label>
          {F.tag && !F.dest && (
            <span className="xpill sb" style={{ paddingRight: 4 }}>
              {"Estilo: "}
              {F.tag}
              <button aria-label="Quitar estilo de viaje" className="mut hv rounded-full p-0.5" onClick={() => set({ tag: null })}>
                <X size={12} />
              </button>
            </span>
          )}
          {F.hint && (
            <span className="xpill sb" style={{ paddingRight: 4 }}>
              En yate
              <button aria-label="Quitar yate" className="mut hv rounded-full p-0.5" onClick={() => set({ hint: null })}>
                <X size={12} />
              </button>
            </span>
          )}
          <label className="xpill" style={{ marginLeft: "auto" }}>
            <span className="mut">Viajas como</span>
            <select aria-label="Viajas como" className="bg-transparent text-sm font-medium" value={pid || ""} onChange={(e) => pickProfile(e.target.value || null)}>
              {PROFILES.map((p) => (
                <option key={p.n} value={p.id || ""}>
                  {p.n}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="w-full max-w-none px-6 py-5 flex flex-col gap-6">
        <div data-tour="explorar" className="xsplit sf bd rounded-lg overflow-hidden">
          <div className="xmapcol flex flex-col min-w-0">
            <div className="xmap flex-1">
              <MapBoundary>
                <Suspense fallback={<MapLoading />}>
                  <TravelMap3D points={mapPoints} activeId={sel} onPick={pickOnMap} fitKey={"all:" + fitN} tour={tourDef} tourStep={tour.step} tourPlaying={tour.playing} tourKey={tour.n} onTourArrive={tourArrive} onTourInterrupt={tourInterrupt} onTourStop={tourJump} ariaLabel="Mapa de destinos desde Quito" />
                </Suspense>
              </MapBoundary>
              <button
                className="absolute text-xs px-2 py-1 rounded hv"
                style={{ left: 10, top: 10, background: "rgba(255,255,255,.92)", border: "1px solid #E5E7EB" }}
                onClick={() => {
                  tourInterrupt();
                  setFitN((n) => n + 1);
                }}
              >
                Ver todos los destinos
              </button>
              {tourDef && <RouteLegend />}
            </div>
            {tourDef && <RouteTour tour={tourDef} state={tour} onToggle={tourToggle} onJump={tourJump} onOverview={tourOverview} />}
          </div>
          <div className="xside flex flex-col min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={sel} className="flex flex-col flex-1" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
                <div ref={photoBox}>
                <Photo photo={sidePhoto} className="aspect-[16/7]" zoom={false}>
                  <span className="absolute left-3 bottom-3 nm text-xs rounded px-2 py-1" style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(20,20,15,.14)" }}>
                    {"UIO → " + DEST[sel].c}
                    {" · "}
                    {cur.flight.esc ? cur.flight.esc + " escala" : "directo"}
                    {" · "}
                    {durTxt(cur.flight.dur)}
                  </span>
                </Photo>
                </div>
                <div className="flex flex-col gap-3.5 p-5 flex-1">
                  <div>
                    <h2 className="ed text-2xl">{DEST[sel].n}</h2>
                    <p className="text-sm mut mt-1">{E.blurb}</p>
                  </div>
                  <dl className="xfacts grid grid-cols-3 bd rounded-md text-sm" style={{ gap: 1, background: "#E5E7EB" }}>
                    {[
                      ["Mejor época", E.season],
                      ["Clima promedio", E.clima],
                      ["Duración sugerida", E.dias],
                    ].map(([l, v]) => (
                      <div key={l} className="sf px-3 py-2">
                        <dt className="text-xs mut">{l}</dt>
                        <dd className="font-medium mt-0.5">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex flex-wrap items-end justify-between gap-3 mt-auto">
                    <div>
                      <div className="text-xs mut">
                        {cur.hotel.n}
                        {" · por persona"}
                      </div>
                      <div className="text-3xl font-semibold" style={{ letterSpacing: "-.02em" }}>
                        <AN v={cur.pp} f={fmt} />
                      </div>
                      <div className="text-xs mut">
                        <AN v={cur.tot} f={fmt} />
                        {" en total · "}
                        <span className="tn">{pax}</span>
                        {pax === 1 ? " viajero" : " viajeros"}
                      </div>
                      {low.id !== cur.id && (
                        <div className="text-xs mut mt-0.5">
                          {"Desde "}
                          <span className="tn ink font-medium">{fmt(low.pp)}</span>
                          {" por persona en "}
                          {low.hotel.n.replace(/^.*·\s*/, "")}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {cur.inSeason ? <Status k="ok">Mejor época</Status> : <Status k="warn">Fuera de temporada alta</Status>}
                      {cur.over && <Status k="warn">Sobre tu tope</Status>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {E.scene && (
                      <button className="b2 bk justify-center" style={{ flex: "1 1 170px" }} onClick={open3D}>
                        <Cube size={14} />
                        Explorar en 3D
                      </button>
                    )}
                    <button className="b1 justify-center" style={{ flex: "1 1 170px" }} onClick={() => armar(cur, F, pid)}>
                      <MessageSquare size={14} />
                      Armar con Concierge IA
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <TripDetail o={cur} onFlight={(f) => choose({ f })} onStay={(h) => choose({ h })} onArmar={() => armar(cur, F, pid)} on3D={open3D} />
        <section id="xres" aria-label="Resultados">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 className="ed text-xl">
              {F.dest ? `Opciones en ${DEST[F.dest].n}` : "Cruceros"} <span className="tn mut text-base font-normal">{F.dest ? opts.length : cruises.length}</span>
            </h2>
            <span className="text-xs mut">Marca 2 o 3 para compararlas</span>
          </div>
          {showCmp && chosen.length >= 2 && <ComparePanel key={"cmp" + cmpN} chosen={chosen} summary={aiTxt || tpl} cheapest={cheapest} mostSave={mostSave} flex={flex} fastest={fastest} fitFor={fitFor} onClose={() => setShowCmp(false)} />}
          {cruises.length > 0 && (
            <>
              <Stagger key={"cr" + JSON.stringify([F.ad, F.ni, F.mes])} className="grid gap-3 xgrid">
                {cruises.map(card)}
              </Stagger>
              <h2 className="ed text-xl mt-7 mb-3">
                Hoteles y destinos <span className="tn mut text-base font-normal">{opts.length}</span>
              </h2>
            </>
          )}
          <Stagger key={JSON.stringify([F.dest, F.tag, F.style, F.ad, F.ni, F.mes, !!F.hint])} className="grid gap-3 xgrid">
            {opts.map(card)}
          </Stagger>
          <p className={"text-xs mut mt-3 " + (barOn ? "pb-24" : "")}>
            {F.dest === "crucero" ? "Precios de ejemplo por persona con vuelo desde Quito, crucero y cabina, traslados y seguro." : all.some((o) => o.k === "crucero") ? "Precios de ejemplo por persona con vuelo desde Quito, hotel o crucero, traslados y seguro." : "Precios de ejemplo por persona con vuelo desde Quito, hotel, traslados y seguro."}
          </p>
        </section>
      </div>
      {/* Barra flotante: aparece al marcar opciones y se retira al abrir la comparativa para no taparla. */}
      <AnimatePresence>
        {barOn && (
          <motion.div key="cmpbar" className="sticky bottom-0 z-10" style={{ padding: "0 24px 16px", pointerEvents: "none" }} initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0, transition: { duration: 0.18, ease: "easeIn" } }} transition={SPRING_SOFT}>
            <div className="inkbg rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3" style={{ maxWidth: 760, margin: "0 auto", pointerEvents: "auto", boxShadow: "0 14px 34px -16px rgba(20,20,15,.5)" }}>
              <span className="text-sm">
                <span className="tn">{cmp.length}</span>
                {" de 3 seleccionadas"}
                {cmp.length < 2 ? " · marca una más" : ""}
              </span>
              <div className="flex gap-2">
                <button
                  className="b2"
                  style={{ background: "transparent", color: "#FFFFFF", borderColor: "rgba(255,255,255,.35)" }}
                  onClick={() => {
                    setCmp([]);
                    setShowCmp(false);
                  }}
                >
                  Limpiar
                </button>
                <button
                  className="b2"
                  style={{ color: "#14140F" }}
                  disabled={cmp.length < 2}
                  onClick={() => {
                    void compare();
                    scrollToResults(30);
                  }}
                >
                  Comparar con IA
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
    </AnimatePresence>
    </div>
  );
}
