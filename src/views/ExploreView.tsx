/* Explorar y Cotizar: buscador dual (por destino o en lenguaje natural), mapa de reserva,
   resultados comparables y paso a Concierge IA o a Explorar en 3D. */
import { Suspense, lazy, useState } from "react";
import type { DestKey } from "@/types/agency";
import { DEST } from "@/data/seed";
import { askClaude } from "@/lib/ai";
import { MESES, durTxt, fmt } from "@/lib/format";
import { useAgency, useAgencyStore } from "@/store/useAgencyStore";
import { AN } from "@/components/ui/AnimatedNumber";
import type { MapPoint } from "@/components/map/TravelMap3D";
import { Cube, MessageSquare, Search, X } from "@/components/ui/icons";
import { Status, Stepper } from "@/components/ui/primitives";
import { AnimatePresence, motion } from "framer-motion";
import { Pill, SPRING_SOFT, Stagger } from "@/components/ui/motion";
import { Seg } from "@/components/ui/SegmentedControl";
import { EXKEYS, EXPLORE, PROFILES, QUICK, STYLES, explorePkg, parseExplore, type ExploreFilters, type ExplorePkg } from "./explore/catalog";
import { ComparePanel } from "./explore/ComparePanel";
import { ResultCard } from "./explore/ResultCard";
import { go3D, useArmar } from "./explore/useArmar";

const TravelMap3D = lazy(() => import("@/components/map/TravelMap3D"));

/** Lado de la etiqueta de cada destino para que no se pisen en el Caribe. */
const LABEL_SIDE: Record<string, MapPoint["side"]> = { cancun: "left", crucero: "top", puntacana: "right", galapagos: "left", madrid: "top", dubai: "left" };
const shortName = (n: string) => n.replace(" y Riviera Maya", "").replace(" y Abu Dabi", "").replace(" y España", "");

type SearchMode = "dest" | "nl";
const MODES: [SearchMode, string][] = [
  ["dest", "Por destino"],
  ["nl", "En tus propias palabras"],
];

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
  const [mode, setMode] = useState<SearchMode>("nl");
  const [text, setText] = useState(QUICK[0]);
  const [F, setF] = useState<ExploreFilters>(() => parseExplore(QUICK[0], { ...PROFILES[0].f, mes: undefined, max: undefined }));
  const [sel, setSel] = useState<DestKey>("crucero");
  const [cmp, setCmp] = useState<string[]>([]);
  const [showCmp, setShowCmp] = useState(false);
  const [aiTxt, setAiTxt] = useState<string | null>(null);
  const [cmpN, setCmpN] = useState(0);
  const [fitN, setFitN] = useState(0);
  const set = (p: Partial<ExploreFilters>) => {
    setF((f) => ({ ...f, ...p }));
    setShowCmp(false);
  };
  const pickProfile = (id: string | null) => {
    const p = PROFILES.find((x) => x.id === id);
    if (!p) return;
    setPid(id);
    dispatch({ type: "UI", ui: { profile: id } });
    setF((f) => ({ ...f, ...p.f, hint: null }));
    setCmp([]);
    setShowCmp(false);
  };
  const run = (t: string) => {
    const n = parseExplore(t, { ...F, mes: undefined, max: undefined });
    setText(t);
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
  const cur = explorePkg(sel, F),
    E = EXPLORE[sel];
  const mapPoints: MapPoint[] = EXKEYS.map((k) => {
    const pp = explorePkg(k, F).pp;
    return { id: k, lngLat: [DEST[k].lng, DEST[k].lat], label: shortName(DEST[k].n), sub: "desde " + fmt(pp), side: LABEL_SIDE[k] || "right", ariaLabel: `${DEST[k].n}, desde ${fmt(pp)} por persona` };
  });
  /** Clic en el mapa: destino, filtros, tarjeta y listado cambian a la vez. */
  const pickOnMap = (k: DestKey) => {
    setSel(k);
    setCmp([]);
    set({ dest: k, tag: null, hint: null });
  };
  const toggle = (id: string) => setCmp((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]));
  const chosen = opts.filter((o) => cmp.includes(o.id));
  const pax = F.ad + F.ni;
  const compare = async () => {
    setShowCmp(true);
    setAiTxt(null);
    setCmpN((n) => n + 1);
    if (aiOn && chosen.length >= 2) {
      const t = await askClaude(
        `Eres asesor de viajes de Marketing VIP (Quito). Compara en máximo 2 frases, en español cálido y concreto, sin listas ni markdown, estas opciones para un viajero que ${prof.why}: ${chosen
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
  const monthOptions = MESES.map((m) => {
    const M = m[0].toUpperCase() + m.slice(1);
    return (
      <option key={m} value={M}>
        {M}
      </option>
    );
  });
  return (
    <div>
      <div className="w-full max-w-none px-6 pt-4 pb-5 sf bb">
        <div className="flex flex-wrap items-start justify-end gap-4">
          <label className="text-xs mut flex items-center gap-2">
            Viajas como
            <select className="inp" style={{ width: "auto", padding: "6px 10px", fontSize: 14 }} value={pid || ""} onChange={(e) => pickProfile(e.target.value || null)}>
              {PROFILES.map((p) => (
                <option key={p.n} value={p.id || ""}>
                  {p.n}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5 w-full max-w-none bd rounded-lg overflow-hidden">
          <div className="flex bb sb">
            {MODES.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={"relative px-4 py-2.5 text-sm " + (mode === k ? "sf font-semibold ink" : "mut hv")}>
                {l}
                {mode === k && <Pill id="x-mode" className="modepill" />}
              </button>
            ))}
          </div>
          <div className="sf p-4 flex flex-col gap-3">
            {mode === "nl" ? (
              <>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(text);
                  }}
                >
                  <div className="relative flex-1">
                    <span className="absolute mut" style={{ left: 11, top: 11 }}>
                      <Search size={16} />
                    </span>
                    <input className="inp" style={{ paddingLeft: 34 }} value={text} onChange={(e) => setText(e.target.value)} aria-label="Describe tu viaje" placeholder="Ej. playa en julio con dos niños, todo incluido" />
                  </div>
                  <button className="b1" type="submit">
                    Buscar
                  </button>
                </form>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK.map((q) => (
                    <button key={q} className="b2" style={{ padding: "4px 10px", fontSize: 12.5 }} onClick={() => run(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-end gap-3">
                <label className="text-xs mut">
                  Destino
                  <select
                    className="inp mt-1"
                    style={{ width: 220 }}
                    value={F.dest || ""}
                    onChange={(e) => {
                      set({ dest: e.target.value || null, tag: null, hint: null });
                      if (e.target.value) setSel(e.target.value);
                    }}
                  >
                    <option value="">Todos los destinos</option>
                    {EXKEYS.map((k) => (
                      <option key={k} value={k}>
                        {DEST[k].n}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs mut">
                  Mes
                  <select className="inp mt-1" style={{ width: 150 }} value={F.mes || ""} onChange={(e) => set({ mes: e.target.value || undefined })}>
                    <option value="">Mejor época</option>
                    {monthOptions}
                  </select>
                </label>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 text-sm" aria-label="Filtros">
              <span className="text-xs mut">Filtros</span>
              {F.dest && (
                <span className="inline-flex items-center gap-1.5 bd rounded-full pl-2.5 pr-1 py-0.5 sb">
                  {DEST[F.dest].n}
                  <button aria-label="Quitar destino" className="mut hv rounded-full p-0.5" onClick={() => set({ dest: null, hint: null })}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {F.tag && !F.dest && (
                <span className="inline-flex items-center gap-1.5 bd rounded-full pl-2.5 pr-1 py-0.5 sb">
                  {"Estilo: "}
                  {F.tag}
                  <button aria-label="Quitar estilo de viaje" className="mut hv rounded-full p-0.5" onClick={() => set({ tag: null })}>
                    <X size={12} />
                  </button>
                </span>
              )}
              <label className="inline-flex items-center gap-1.5 bd rounded-full px-2.5 py-0.5 sf">
                Mes
                <select aria-label="Mes" className="bg-transparent text-sm font-medium" value={F.mes || ""} onChange={(e) => set({ mes: e.target.value || undefined })}>
                  <option value="">Mejor época</option>
                  {monthOptions}
                </select>
              </label>
              <span className="inline-flex items-center gap-1 bd rounded-full px-1 py-0.5 sf">
                <button aria-label="Menos adultos" className="px-1.5 mut hv rounded-full" disabled={F.ad <= 1} onClick={() => set({ ad: F.ad - 1 })}>
                  −
                </button>
                <span className="tn">
                  {F.ad}
                  {" adultos"}
                </span>
                <button aria-label="Más adultos" className="px-1.5 mut hv rounded-full" disabled={F.ad >= 8} onClick={() => set({ ad: F.ad + 1 })}>
                  +
                </button>
              </span>
              <span className="inline-flex items-center gap-1 bd rounded-full px-1 py-0.5 sf">
                <button aria-label="Menos niños" className="px-1.5 mut hv rounded-full" disabled={F.ni <= 0} onClick={() => set({ ni: F.ni - 1 })}>
                  −
                </button>
                <span className="tn">
                  {F.ni}
                  {" niños"}
                </span>
                <button aria-label="Más niños" className="px-1.5 mut hv rounded-full" disabled={F.ni >= 4} onClick={() => set({ ni: F.ni + 1 })}>
                  +
                </button>
              </span>
              <Seg ariaLabel="Estilo" value={F.hint ? null : F.style} onChange={(k) => set({ style: k, hint: null })} options={STYLES} buttonStyle={{ padding: "3px 10px" }} />
              {F.hint && (
                <span className="inline-flex items-center gap-1.5 bd rounded-full pl-2.5 pr-1 py-0.5 sb">
                  En yate
                  <button aria-label="Quitar yate" className="mut hv rounded-full p-0.5" onClick={() => set({ hint: null })}>
                    <X size={12} />
                  </button>
                </span>
              )}
              <label className="inline-flex items-center gap-1.5 bd rounded-full px-2.5 py-0.5 sf">
                Máx. por persona
                <input
                  aria-label="Presupuesto máximo por persona"
                  className="tn bg-transparent font-medium"
                  style={{ width: 64, outline: "none" }}
                  inputMode="numeric"
                  value={F.max || ""}
                  placeholder="sin tope"
                  onChange={(e) => set({ max: +e.target.value.replace(/\D/g, "") || undefined })}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full max-w-none px-6 py-6 flex flex-col gap-6">
        <div data-tour="explorar" className="xsplit sf bd rounded-lg overflow-hidden">
          <div className="xmap">
            <Suspense fallback={null}>
              <TravelMap3D points={mapPoints} activeId={sel} onPick={pickOnMap} fitKey={"all:" + fitN} ariaLabel="Mapa de destinos desde Quito" />
            </Suspense>
            <button className="absolute text-xs px-2 py-1 rounded hv" style={{ left: 10, top: 10, background: "rgba(255,255,255,.92)", border: "1px solid #E5E7EB" }} onClick={() => setFitN((n) => n + 1)}>
              Ver todos los destinos
            </button>
          </div>
          <div key={sel} className="vin flex flex-col p-5 gap-4 xside">
            <div>
              <div className="lbl">
                {"Desde Quito · "}
                {cur.flight.esc ? cur.flight.esc + " escala" : "vuelo directo"}
                {" · "}
                <span className="tn">{durTxt(cur.flight.dur)}</span>
              </div>
              <h2 className="ed text-2xl mt-1">{DEST[sel].n}</h2>
              <p className="text-sm mut mt-1">{E.blurb}</p>
            </div>
            <dl className="grid grid-cols-3 bd rounded-md text-sm" style={{ gap: 1, background: "#E5E7EB" }}>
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
            <div className="flex flex-col gap-2">
              <Stepper label="Adultos" value={F.ad} min={1} max={8} onChange={(v) => set({ ad: v })} />
              <Stepper label="Niños" value={F.ni} min={0} max={4} onChange={(v) => set({ ni: v })} />
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm">Estilo</span>
                <Seg ariaLabel="Estilo del viaje" value={F.hint ? null : F.style} onChange={(k) => set({ style: k, hint: null })} options={STYLES} />
              </div>
            </div>
            <div className="flex items-end justify-between gap-3 bt pt-3">
              <div>
                <div className="text-xs mut">Desde, por persona</div>
                <div className="text-3xl font-semibold" style={{ letterSpacing: "-.02em" }}>
                  <AN v={cur.pp} f={fmt} />
                </div>
                <div className="text-xs mut">
                  <AN v={cur.tot} f={fmt} />
                  {" en total · "}
                  <span className="tn">{pax}</span>
                  {" viajeros · "}
                  {cur.hotel.n}
                </div>
              </div>
              {cur.inSeason ? <Status k="ok">Mejor época</Status> : <Status k="warn">Fuera de temporada alta</Status>}
            </div>
            <div className="flex flex-wrap gap-2 mt-auto">
              <button className="b1" onClick={() => armar(cur, F, pid)}>
                <MessageSquare size={14} />
                Armar con Concierge IA
              </button>
              {E.scene && (
                <button className="b2" onClick={() => go3D(dispatch, go, sel)}>
                  <Cube size={14} />
                  Explorar en 3D
                </button>
              )}
              <button
                className="b2"
                onClick={() => {
                  set({ dest: sel, tag: null });
                  scrollToResults(50);
                }}
              >
                Ver opciones
              </button>
            </div>
          </div>
        </div>
        <section id="xres" aria-label="Resultados">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 className="ed text-xl">
              {F.dest ? `Opciones en ${DEST[F.dest].n}` : "Opciones para tu viaje"} <span className="tn mut text-base font-normal">{opts.length}</span>
            </h2>
            <span className="text-xs mut">Marca 2 o 3 para compararlas</span>
          </div>
          {showCmp && chosen.length >= 2 && <ComparePanel key={"cmp" + cmpN} chosen={chosen} summary={aiTxt || tpl} cheapest={cheapest} mostSave={mostSave} flex={flex} fastest={fastest} fitFor={fitFor} onClose={() => setShowCmp(false)} />}
          <Stagger key={JSON.stringify([F.dest, F.tag, F.style, F.ad, F.ni, F.mes, !!F.hint])} className="grid gap-3 xgrid">
            {opts.map((o) => {
              const on = cmp.includes(o.id);
              return <ResultCard key={o.id} o={o} on={on} compareDisabled={!on && cmp.length >= 3} onToggle={() => toggle(o.id)} onArmar={() => armar(o, F, pid)} on3D={() => go3D(dispatch, go, o.k)} />;
            })}
          </Stagger>
          <p className={"text-xs mut mt-3 " + (barOn ? "pb-24" : "")}>
            Precios de ejemplo por persona con vuelo desde Quito, hotel, traslados y seguro.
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
    </div>
  );
}
