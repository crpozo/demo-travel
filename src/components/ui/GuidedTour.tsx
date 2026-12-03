/* Recorrido guiado: una sola historia en 4 pasos (viajero → agencia). Navega a cada vista,
   resalta el área clave y explica el valor en una frase. La demo sigue siendo interactiva. */
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ViewId } from "@/types/agency";
import { reducedMotion } from "@/lib/format";
import { useAgencyStore } from "@/store/useAgencyStore";
import { ArrowRight, Check } from "./icons";
import { SPRING_SOFT } from "./motion";

interface Step {
  view: ViewId;
  who: string;
  title: string;
  text: string;
}

const STEPS: Step[] = [
  { view: "explorar", who: "Viajero", title: "Explora en el mapa y compara con IA", text: "Elige destino en el mapa y la IA compara las opciones por él: llega a la agencia con la decisión casi tomada." },
  { view: "3d", who: "Viajero", title: "Recorre su viaje en 3D y elige cabina", text: "Camina el crucero o Galápagos antes de pagar: menos dudas y menos llamadas para cerrar la venta." },
  { view: "concierge", who: "Viajero", title: "Reserva con el Concierge IA", text: "Reserva conversando y recibe su Pase de Abordar y la tarjeta «Tu día de viaje», siempre con aprobación del equipo." },
  { view: "dashboard", who: "Agencia", title: "La agencia lo ve al instante", text: "El viaje, el cobro y la factura SRI aparecen solos en el panel de la agencia, sin volver a digitar nada." },
];

/** Alto que ocupa la barra flotante sobre el borde inferior. */
const BAR_CLEARANCE = 110;

const target =(v: ViewId): HTMLElement | null => document.querySelector<HTMLElement>(`[data-tour="${v}"]`);

export function GuidedTour() {
  const step = useAgencyStore((s) => s.tour);
  const setTour = useAgencyStore((s) => s.setTour);
  const ring = useRef<HTMLDivElement>(null);
  const on = step !== null;
  const cur = on ? STEPS[step] : null;

  // Lleva a la vista del paso y centra el área resaltada cuando termina la transición.
  useEffect(() => {
    if (step === null) return;
    const { view } = STEPS[step];
    const st = useAgencyStore.getState();
    if (view === "dashboard") st.setTab("operaciones");
    else st.applyRoute({ mode: "cliente", view, tab: null });
    const t = window.setTimeout(() => {
      const main = document.querySelector("main"),
        r = target(view)?.getBoundingClientRect();
      if (!main || !r) return;
      const m = main.getBoundingClientRect();
      // Deja el área arriba, con aire, para que la barra del recorrido no la tape.
      if (r.top < m.top + 12 || r.bottom > m.bottom - BAR_CLEARANCE) main.scrollTo({ top: main.scrollTop + r.top - m.top - 16, behavior: reducedMotion() ? "auto" : "smooth" });
    }, 480);
    return () => window.clearTimeout(t);
  }, [step]);

  // El marco sigue al área resaltada (scroll, cambios de tamaño, transición de vista).
  useEffect(() => {
    if (step === null) return;
    const { view } = STEPS[step];
    let raf = 0;
    const tick = () => {
      const el = ring.current,
        tg = target(view),
        main = document.querySelector("main");
      if (el) {
        const r = tg?.getBoundingClientRect(),
          m = main?.getBoundingClientRect();
        if (r && m && r.width > 0) {
          const top = Math.max(r.top, m.top + 6),
            bottom = Math.min(r.bottom, m.bottom - 6),
            left = Math.max(r.left, m.left + 6),
            right = Math.min(r.right, m.right - 6);
          const ok = bottom - top > 40 && right - left > 40;
          el.style.opacity = ok ? "1" : "0";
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

  useEffect(() => {
    if (!on) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTour(null);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [on, setTour]);

  const last = step === STEPS.length - 1;
  return (
    <>
      {on && <div ref={ring} className="tourring" aria-hidden="true" style={{ opacity: 0 }} />}
      <AnimatePresence>
        {cur && step !== null && (
          <div className="fixed flex justify-center px-4" style={{ left: 0, right: 0, bottom: 16, zIndex: 45, pointerEvents: "none" }}>
            <motion.div
              role="region"
              aria-label="Recorrido guiado"
              className="sf rounded-lg flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3"
              style={{ width: "min(780px, 100%)", border: "1px solid #14140F", boxShadow: "0 14px 36px -16px rgba(20,20,15,.45)", pointerEvents: "auto" }}
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0, transition: { duration: 0.18, ease: "easeIn" } }}
              transition={SPRING_SOFT}
            >
              <ol className="flex items-center gap-1.5 shrink-0" aria-label="Pasos">
                {STEPS.map((s, i) => (
                  <li key={s.view}>
                    <button
                      onClick={() => setTour(i)}
                      aria-label={`Paso ${i + 1}: ${s.title}`}
                      aria-current={i === step ? "step" : undefined}
                      className="flex items-center justify-center rounded-full text-xs font-bold tn"
                      style={{ width: 24, height: 24, border: "1px solid " + (i <= step ? "#14140F" : "#E5E7EB"), background: i === step ? "#14140F" : "#FFFFFF", color: i === step ? "#FFFFFF" : i < step ? "#14140F" : "#6E6E64", transition: "background-color .2s, color .2s, border-color .2s" }}
                    >
                      {i < step ? <Check size={12} /> : i + 1}
                    </button>
                  </li>
                ))}
              </ol>
              <div className="flex-1 min-w-0" style={{ minWidth: 240 }} aria-live="polite">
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
                <button className="b2" onClick={() => setTour(null)}>
                  Saltar
                </button>
                <button className="b1" onClick={() => setTour(last ? null : step + 1)}>
                  {last ? "Terminar" : "Siguiente"}
                  {last ? <Check size={14} /> : <ArrowRight size={14} />}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
