/* Recorrido guiado: la historia completa en 6 pasos y unos 90 segundos (viajero → agencia).
   Cada paso lleva a la vista, prepara el escenario de ejemplo si hace falta y señala un control real.
   Avanza solo, se puede pausar o cerrar, y la demo sigue siendo interactiva mientras tanto. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { AppMode, ViewId } from "@/types/agency";
import { tTotal, tripOf } from "@/lib/agency";
import { reducedMotion } from "@/lib/format";
import { useAgencyStore } from "@/store/useAgencyStore";
import { explorePkg, type ExploreFilters } from "@/views/explore/catalog";
import { useArmar } from "@/views/explore/useArmar";
import { ArrowRight, Check, Pause, Play, X } from "./icons";
import { SPRING_SOFT } from "./motion";

interface Step {
  mode: AppMode;
  view: ViewId;
  /** Controles reales a señalar, del más específico al más general. */
  targets: string[];
  who: string;
  title: string;
  text: string;
}

export const TOUR_STEPS: Step[] = [
  { mode: "cliente", view: "explorar", targets: ['[data-tour="explorar"]'], who: "Viajero", title: "Describe su viaje desde Quito", text: "Escribe «Crucero por el Caribe en febrero para 2 desde Quito» y toca «Explorar opciones»: sin formularios." },
  { mode: "cliente", view: "explorar", targets: ['[data-tour="ruta"]', '[data-tour="explorar"]'], who: "Viajero", title: "Ve la ruta con sus escalas", text: "«Recorrer la ruta» muestra el vuelo a Miami y la navegación por Cozumel, Gran Caimán y Nassau." },
  { mode: "cliente", view: "3d", targets: ['[data-tour="cabina"]', '[data-tour="3d"]'], who: "Viajero", title: "Elige cabina en la maqueta 3D", text: "Toca «Cubierta 9» y una categoría: el total y las condiciones cambian al instante." },
  { mode: "cliente", view: "concierge", targets: ['[data-tour="ayuda"]', '[data-tour="concierge"]'], who: "Viajero", title: "Ajusta la propuesta con el Concierge", text: "Pide «Baja el total, pero conserva la vista al mar» y usa «Aplicar cambio» en la tarjeta." },
  { mode: "cliente", view: "concierge", targets: ['[data-tour="solicitar"]', ".reqcard", '[data-tour="concierge"]'], who: "Viajero", title: "Solicita la reserva", text: "«Solicitar reserva» genera un folio de demostración; la agencia revisa precio y disponibilidad." },
  { mode: "agencia", view: "dashboard", targets: ['[data-tour="solicitud-detalle"]', '[data-tour="solicitudes"]'], who: "Agencia", title: "La asesora abre el mismo expediente", text: "La solicitud aparece en Operaciones con el mismo folio y total. «Abrir expediente» muestra el detalle." },
];

/** Segundos por paso: 6 pasos ≈ 90 segundos. */
const STEP_S = 15;
/** Alto que ocupa la barra flotante sobre el borde inferior. */
const BAR_CLEARANCE = 132;
/** Escenario de ejemplo repetible del recorrido. */
const SCENARIO: ExploreFilters = { ad: 2, ni: 0, style: "boutique", mes: "Febrero", dest: "crucero", hint: null, tag: null };

const visible = (el: HTMLElement | null): el is HTMLElement => !!el && el.getClientRects().length > 0;
const target = (st: Step): HTMLElement | null => {
  for (const sel of st.targets) {
    const el = [...document.querySelectorAll<HTMLElement>(sel)].find(visible);
    if (el) return el;
  }
  return null;
};

export function GuidedTour() {
  const step = useAgencyStore((s) => s.tour);
  const setTour = useAgencyStore((s) => s.setTour);
  const armar = useArmar();
  const ring = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  /** La barra sube cuando el control señalado queda en la franja inferior y no se puede desplazar. */
  const [dock, setDock] = useState<"bottom" | "top">("bottom");
  const on = step !== null;
  const cur = on ? TOUR_STEPS[step] : null;
  const last = step === TOUR_STEPS.length - 1;

  // Al abrir el recorrido arranca en marcha (en pausa si el sistema pide menos movimiento).
  const [wasOn, setWasOn] = useState(false);
  if (on !== wasOn) {
    setWasOn(on);
    if (on) setPlaying(!reducedMotion());
  }

  // Lleva a la vista del paso, prepara el escenario si falta y centra el control señalado.
  useEffect(() => {
    if (step === null) return;
    const def = TOUR_STEPS[step];
    const st = useAgencyStore.getState();
    const seed = st.data.ui.seed;
    const hasProposal = !!seed && seed.destKey === "crucero" && !!tripOf(st.data, seed.pnr);
    if (def.view === "3d") st.dispatch({ type: "UI", ui: { scene: "crucero", sceneDest: "crucero" } });
    if (def.view === "dashboard") {
      // Si el viajero no llegó a solicitar, el recorrido envía la solicitud del escenario (una sola por viaje).
      const t = seed ? tripOf(st.data, seed.pnr) : undefined;
      if (seed && t && !st.data.requests.some((r) => r.pnr === seed.pnr)) {
        const o = explorePkg("crucero", { ...SCENARIO, ad: seed.ad, ni: seed.ni }, seed.h);
        st.dispatch({
          type: "BOOKING_REQUEST",
          items: t.lineItems,
          req: { folio: "SR-" + seed.pnr.replace(/^\D+/, ""), pnr: seed.pnr, clientId: seed.clientId, at: new Date().toISOString(), destKey: seed.destKey, mes: seed.mes, ad: seed.ad, ni: seed.ni, noches: seed.noches, stay: o.hotel.n, flight: `${o.flight.air} · ${o.flight.hora}`, extras: seed.extras.map((e) => e.desc), max: null, total: tTotal(t), decision: "Solicitó la reserva durante el recorrido guiado", status: "pendiente" },
        });
      }
      st.setTab("operaciones");
    } else if (def.view === "concierge" && !hasProposal) {
      // Sin propuesta abierta: se arma la del escenario (la misma cotización que hace Explorar).
      st.applyRoute({ mode: "cliente", view: "concierge", tab: null });
      armar(explorePkg("crucero", SCENARIO, st.data.ui.cabin?.h ?? 2), SCENARIO, "sofia");
    } else st.applyRoute({ mode: def.mode, view: def.view, tab: null });
    // Las vistas pesadas (mapa, 3D) montan tarde: se espera al control preferido antes de centrarlo.
    let t = 0,
      tries = 0;
    const center = () => {
      const tg = target(def),
        first = document.querySelector<HTMLElement>(def.targets[0]);
      if ((!tg || (!visible(first) && def.targets.length > 1)) && ++tries < 8) {
        t = window.setTimeout(center, 300);
        return;
      }
      const r = tg?.getBoundingClientRect();
      if (!tg || !r) return;
      // Centra el control (también dentro de paneles con scroll propio) para que la barra no lo tape.
      if (r.top < 60 || r.bottom > window.innerHeight - BAR_CLEARANCE) tg.scrollIntoView({ block: r.height > window.innerHeight - 220 ? "start" : "center", behavior: reducedMotion() ? "auto" : "smooth" });
    };
    t = window.setTimeout(center, 520);
    return () => window.clearTimeout(t);
    // `armar` cambia con cada estado; el efecto solo debe correr al cambiar de paso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Avance automático: unos 15 segundos por paso mientras no esté en pausa.
  useEffect(() => {
    if (step === null || !playing) return;
    const t = window.setTimeout(() => {
      if (step >= TOUR_STEPS.length - 1) setPlaying(false);
      else setTour(step + 1);
    }, STEP_S * 1000);
    return () => window.clearTimeout(t);
  }, [step, playing, setTour]);

  // El marco sigue al control señalado (scroll, cambios de tamaño, transición de vista).
  useEffect(() => {
    if (step === null) return;
    const def = TOUR_STEPS[step];
    let raf = 0;
    const t0 = performance.now();
    const tick = () => {
      const el = ring.current,
        tg = target(def),
        main = document.querySelector("main");
      if (el) {
        const r = tg?.getBoundingClientRect(),
          m = main?.getBoundingClientRect();
        if (r && m && r.width > 0) {
          const top = Math.max(r.top, m.top + 6),
            bottom = Math.min(r.bottom, m.bottom - 6),
            left = Math.max(r.left, m.left + 6),
            right = Math.min(r.right, m.right - 6);
          const ok = bottom - top > 24 && right - left > 40;
          el.style.opacity = ok ? "1" : "0";
          // Con la vista ya asentada: si el control sigue bajo la barra, la barra pasa arriba.
          if (ok && performance.now() - t0 > 1100) {
            const h = (bar.current?.offsetHeight ?? 96) + 24;
            const low = bottom > window.innerHeight - h,
              roomUp = top > 56 + h;
            setDock((d) => (low && roomUp ? "top" : !low ? "bottom" : d));
          }
          if (ok) {
            el.style.top = top + "px";
            el.style.left = left + "px";
            el.style.width = right - left + "px";
            el.style.height = bottom - top + "px";
          }
        } else el.style.opacity = "0";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  // Al abrir, el foco pasa a la barra para manejar el recorrido con el teclado sin recorrer la página.
  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => bar.current?.querySelector<HTMLButtonElement>("[data-tour-main]")?.focus({ preventScroll: true }), 80);
    return () => window.clearTimeout(t);
  }, [on]);

  useEffect(() => {
    if (!on) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTour(null);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [on, setTour]);

  return (
    <>
      {on && <div ref={ring} className="tourring" aria-hidden="true" style={{ opacity: 0 }} />}
      <AnimatePresence>
        {cur && step !== null && (
          <div className="fixed flex justify-center px-3" style={{ left: 0, right: 0, ...(dock === "top" ? { top: 56 } : { bottom: 12 }), zIndex: 45, pointerEvents: "none" }}>
            <motion.div
              ref={bar}
              role="region"
              aria-label="Recorrido guiado"
              className="tourbar sf rounded-lg overflow-hidden"
              style={{ width: "min(860px, 100%)", border: "1px solid #14140F", boxShadow: "0 14px 36px -16px rgba(20,20,15,.45)", pointerEvents: "auto" }}
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0, transition: { duration: 0.18, ease: "easeIn" } }}
              transition={SPRING_SOFT}
            >
              <div className="tourprog" aria-hidden="true">
                <span key={step} data-on={playing && !last ? "1" : "0"} style={{ animationDuration: STEP_S + "s", animationPlayState: playing ? "running" : "paused" }} />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-4 py-3">
                <ol className="flex items-center gap-1.5 shrink-0" aria-label="Pasos">
                  {TOUR_STEPS.map((s, i) => (
                    <li key={i}>
                      <button
                        onClick={() => setTour(i)}
                        aria-label={`Paso ${i + 1}: ${s.title}`}
                        aria-current={i === step ? "step" : undefined}
                        className="tourdot flex items-center justify-center rounded-full text-xs font-bold tn"
                        style={{ border: "1px solid " + (i <= step ? "#14140F" : "#E5E7EB"), background: i === step ? "#14140F" : "#FFFFFF", color: i === step ? "#FFFFFF" : i < step ? "#14140F" : "#6E6E64", transition: "background-color .2s, color .2s, border-color .2s" }}
                      >
                        {i < step ? <Check size={12} /> : i + 1}
                      </button>
                    </li>
                  ))}
                </ol>
                <div className="flex-1 min-w-0" style={{ minWidth: 220 }} aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }} transition={SPRING_SOFT}>
                      <div className="text-sm font-semibold" style={{ letterSpacing: "-.01em" }}>
                        <span className="lbl mr-2">{cur.who}</span>
                        {cur.title}
                      </div>
                      <p className="text-sm mut mt-0.5" style={{ lineHeight: 1.4 }}>
                        {cur.text}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  <button className="b2" onClick={() => setPlaying((p) => !p)} aria-pressed={!playing} aria-label={playing ? "Pausar el recorrido" : "Continuar el recorrido"}>
                    {playing ? <Pause size={14} /> : <Play size={14} />}
                    {playing ? "Pausar" : "Continuar"}
                  </button>
                  <button className="b1" data-tour-main onClick={() => setTour(last ? null : step + 1)}>
                    {last ? "Terminar" : "Siguiente"}
                    {last ? <Check size={14} /> : <ArrowRight size={14} />}
                  </button>
                  <button className="b2" onClick={() => setTour(null)} aria-label="Cerrar el recorrido" style={{ padding: "8px 9px" }}>
                    <X size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
