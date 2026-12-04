import { AnimatePresence, motion } from "framer-motion";
import type { AppMode } from "@/types/agency";
import { useAgencyStore } from "@/store/useAgencyStore";
import { PanelRightClose, PanelRightOpen, Route, Search } from "./icons";
import { Pill } from "./motion";
import { activeNav, isMac } from "./Rail";

const MODES: [AppMode, string][] = [
  ["cliente", "Portal Viajero"],
  ["agencia", "Panel Agencia"],
];

/** Switch global de experiencia. El badge cuenta lo que el viajero hizo y la agencia aún no vio. */
function ModeSwitch() {
  const mode = useAgencyStore((s) => s.mode);
  const unseen = useAgencyStore((s) => s.unseen);
  const setMode = useAgencyStore((s) => s.setMode);
  return (
    <div className="seg lp" role="group" aria-label="Experiencia">
      {MODES.map(([m, l]) => {
        const on = mode === m;
        return (
          <button key={m} aria-pressed={on} onClick={() => setMode(m)} style={{ padding: "4px 11px", fontSize: 12.5 }} className="inline-flex items-center gap-1.5">
            {on && <Pill id="mode-pill" />}
            <span className="relative">{l}</span>
            <AnimatePresence>
              {m === "agencia" && !on && unseen > 0 && (
                <motion.span
                  key="badge"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative tn rounded-full text-[11px] font-semibold leading-none"
                  style={{ background: "#3B82F6", color: "#FFFFFF", padding: "3px 6px" }}
                  aria-label={`${unseen} acciones nuevas del Portal Viajero`}
                >
                  +{unseen}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        );
      })}
    </div>
  );
}

/** Barra superior: el único título de la vista, el switch de experiencia y, solo en el Panel
    Agencia, agentes activos, expedientes (Ctrl K) y el panel de actividad. */
export function Topbar() {
  const mode = useAgencyStore((s) => s.mode);
  const view = useAgencyStore((s) => s.view);
  const tab = useAgencyStore((s) => s.tab);
  const panel = useAgencyStore((s) => s.panelOpen);
  const togglePanel = useAgencyStore((s) => s.togglePanel);
  const setPalette = useAgencyStore((s) => s.setPalette);
  const tour = useAgencyStore((s) => s.tour);
  const setTour = useAgencyStore((s) => s.setTour);
  const cur = activeNav(mode, view, tab);
  const agency = mode === "agencia";
  return (
    <header className="sf bb flex items-center gap-3 px-4 shrink-0" style={{ height: 48 }}>
      <h1 className="text-sm font-semibold truncate" style={{ letterSpacing: "-.01em" }}>
        {cur.title}
      </h1>
      <span className="hidden lg:inline text-xs mut truncate">{"Marketing VIP · demo con datos de ejemplo"}</span>
      <div className="ml-auto flex items-center gap-2">
        {agency && (
          <span className="hidden md:inline-flex items-center text-xs mut bd rounded px-2 py-1 whitespace-nowrap">
            <span className="tn ink font-semibold mr-1">7</span>
            agentes activos
          </span>
        )}
        <button className="b2" onClick={() => setTour(tour === null ? 0 : null)} style={{ padding: "5px 8px", fontSize: 12 }} aria-pressed={tour !== null} aria-label="Recorrido guiado">
          <Route size={14} className="mut" />
          <span className="hidden xl:inline">Recorrido guiado</span>
        </button>
        {agency && (
          <button className="b2" onClick={() => setPalette(true)} style={{ padding: "4px 8px" }} aria-label="Buscar expedientes">
            <Search size={14} className="mut" />
            <span className="kbd">{isMac ? "⌘" : "Ctrl"} K</span>
          </button>
        )}
        {agency && (
          <button className="b2" onClick={togglePanel} style={{ padding: 6 }} aria-label={panel ? "Ocultar actividad de agentes" : "Mostrar actividad de agentes"} title="Actividad de agentes" aria-pressed={panel}>
            {panel ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
          </button>
        )}
        <ModeSwitch />
      </div>
    </header>
  );
}
