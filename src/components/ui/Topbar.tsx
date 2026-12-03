import { TABS } from "@/data/seed";
import { useAgencyStore } from "@/store/useAgencyStore";
import { PanelRightClose, PanelRightOpen, Route, Search } from "./icons";
import { VIEWS, isMac } from "./Rail";

/** Barra superior: el único título de la vista, agentes activos, búsqueda y el panel de actividad. */
export function Topbar() {
  const view = useAgencyStore((s) => s.view);
  const tab = useAgencyStore((s) => s.tab);
  const panel = useAgencyStore((s) => s.panelOpen);
  const togglePanel = useAgencyStore((s) => s.togglePanel);
  const setPalette = useAgencyStore((s) => s.setPalette);
  const tour = useAgencyStore((s) => s.tour);
  const setTour = useAgencyStore((s) => s.setTour);
  const cur = VIEWS.find((v) => v.id === view) || VIEWS[0];
  const title = view === "dashboard" ? "Dashboard \u00B7 " + (TABS.find((t) => t.id === tab) || TABS[0]).label : cur.title;
  return (
    <header className="sf bb flex items-center gap-3 px-4 shrink-0" style={{ height: 48 }}>
      <h1 className="text-sm font-semibold truncate" style={{ letterSpacing: "-.01em" }}>
        {title}
      </h1>
      <span className="hidden md:inline text-xs mut truncate">{"Marketing VIP \u00B7 demo con datos de ejemplo"}</span>
      <div className="ml-auto flex items-center gap-2">
        <span className="hidden sm:inline-flex items-center text-xs mut bd rounded px-2 py-1 whitespace-nowrap">
          <span className="tn ink font-semibold mr-1">7</span>
          agentes activos
        </span>
        <button className="b2" onClick={() => setTour(tour === null ? 0 : null)} style={{ padding: "4px 8px", fontSize: 12 }} aria-pressed={tour !== null}>
          <Route size={14} className="mut" />
          <span className="hidden sm:inline">Recorrido guiado</span>
        </button>
        <button className="b2" onClick={() => setPalette(true)} style={{ padding: "4px 8px" }} aria-label="Abrir paleta de comandos">
          <Search size={14} className="mut" />
          <span className="hidden md:inline mut text-xs">Buscar</span>
          <span className="kbd">{isMac ? "⌘" : "Ctrl"} K</span>
        </button>
        <button className="b2" onClick={togglePanel} style={{ padding: 6 }} aria-label={panel ? "Ocultar actividad de agentes" : "Mostrar actividad de agentes"} title="Actividad de agentes" aria-pressed={panel}>
          {panel ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
        </button>
      </div>
    </header>
  );
}
