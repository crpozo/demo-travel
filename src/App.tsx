import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { ViewId } from "@/types/agency";
import { ST } from "@/data/seed";
import { initAI } from "@/lib/ai";
import { VIEW_IDS, hashOf, parseRoute } from "@/store/navigation";
import { useAgencyStore } from "@/store/useAgencyStore";
import { ActivityPanel } from "@/components/ui/ActivityPanel";
import { CommandPalette, type PaletteItem } from "@/components/ui/CommandPalette";
import { AGENCY_NAV, CLIENT_NAV, Rail } from "@/components/ui/Rail";
import { GuidedTour } from "@/components/ui/GuidedTour";
import { SharedFlight } from "@/components/ui/SharedFlight";
import { ToastStack } from "@/components/ui/ToastStack";
import { Topbar } from "@/components/ui/Topbar";
import { FolderOpen, PanelRightClose, PanelRightOpen, Phone } from "@/components/ui/icons";
import { AdvisorConcierge } from "@/views/concierge/desk/AdvisorConcierge";
import { ExploreView } from "@/views/ExploreView";
import { KioskView } from "@/views/KioskView";
import { DashboardView } from "@/views/dashboard/DashboardView";

// La vista 3D se carga aparte: alojará Three.js / React Three Fiber.
const Explore3DView = lazy(() => import("@/views/Explore3DView"));

const Loading = () => <div className="p-8 text-sm mut">Cargando la maqueta…</div>;

type Hosts = Record<ViewId, HTMLDivElement>;
/** Un contenedor DOM estable por vista: la vista vive ahí siempre y solo cambia de sitio. */
const makeHosts = (): Hosts => {
  const h = {} as Hosts;
  VIEW_IDS.forEach((v) => {
    const d = document.createElement("div");
    d.className = "min-h-full";
    h[v] = d;
  });
  return h;
};

/** Engancha el contenedor de la vista activa dentro del marco animado. */
function ViewSlot({ node }: { node: HTMLDivElement }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.appendChild(node);
    return () => {
      if (node.parentNode === el) el.removeChild(node);
    };
  }, [node]);
  return <div ref={ref} className="min-h-full" />;
}

export default function App() {
  const mode = useAgencyStore((s) => s.mode);
  const view = useAgencyStore((s) => s.view);
  const tab = useAgencyStore((s) => s.tab);
  const panel = useAgencyStore((s) => s.panelOpen);
  const pal = useAgencyStore((s) => s.paletteOpen);
  const clients = useAgencyStore((s) => s.data.clients);
  const trips = useAgencyStore((s) => s.data.trips);
  const mainRef = useRef<HTMLElement>(null);
  const [hosts] = useState(makeHosts);

  useEffect(() => {
    initAI(useAgencyStore.getState().setAiOn);
  }, []);
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [tab]);
  useEffect(() => {
    // La URL raíz entra al Portal Viajero: se normaliza a "#cliente/explorar" sin añadir historial.
    const st = useAgencyStore.getState();
    const want = "#" + hashOf({ mode: st.mode, view: st.view, tab: st.view === "dashboard" ? st.tab : null });
    if (window.location.hash !== want) window.history.replaceState(null, "", want);
  }, []);
  useEffect(() => {
    const f = () => useAgencyStore.getState().applyRoute(parseRoute(window.location.hash.slice(1)), true);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      // Expedientes y comandos: solo en el Panel Agencia.
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && useAgencyStore.getState().mode === "agencia") {
        e.preventDefault();
        useAgencyStore.getState().togglePalette();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const items = useMemo<PaletteItem[]>(() => {
    const { go, setTab, openExp, setFocus, togglePanel, applyRoute } = useAgencyStore.getState();
    return [
      ...AGENCY_NAV.map((v) => ({ id: "v-" + v.key, group: "Panel Agencia", label: v.label, hint: "Agencia", icon: v.icon, run: () => applyRoute(v.route) })),
      ...CLIENT_NAV.map((v) => ({ id: "c-" + v.key, group: "Portal Viajero", label: v.label, hint: "Ver como viajero", icon: v.icon, run: () => applyRoute(v.route) })),
      ...clients.map((c) => {
        const t = trips.find((x) => x.clientId === c.id);
        const dest = c.kind === "prospecto" ? "call-center" : c.kind === "corporativo" ? "pagos" : c.kind === "familia" ? "operaciones" : "concierge";
        return {
          id: "e-" + c.id,
          group: "Expedientes",
          label: c.name,
          hint: t ? t.pnr + " · " + ST[t.status][0] : c.city,
          icon: FolderOpen,
          run: () => {
            if (dest === "concierge") setFocus(c.id);
            go(dest === "concierge" ? "agencia/concierge" : dest);
            openExp(c.id);
          },
        };
      }),
      { id: "a-panel", group: "Acciones", label: panel ? "Ocultar actividad de agentes" : "Mostrar actividad de agentes", icon: panel ? PanelRightClose : PanelRightOpen, run: togglePanel },
      {
        id: "a-call",
        group: "Acciones",
        label: "Llamada de Roberto Jácome",
        hint: "Call Center",
        icon: Phone,
        run: () => {
          setTab("call-center");
          openExp("roberto");
        },
      },
    ];
  }, [panel, clients, trips]);

  // Todas las vistas quedan montadas para conservar su estado: cada una se dibuja en su contenedor
  // estable (portal) y `AnimatePresence` solo mueve ese contenedor dentro y fuera de la pantalla.
  const views: Record<ViewId, ReactNode> = {
    explorar: <ExploreView />,
    "3d": (
      <Suspense fallback={<Loading />}>
        <Explore3DView />
      </Suspense>
    ),
    concierge: <AdvisorConcierge />,
    kiosco: <KioskView />,
    dashboard: <DashboardView />,
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="mv h-screen w-full flex overflow-hidden" data-mode={mode}>
      <Rail />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <div className="flex-1 flex min-h-0">
          <main ref={mainRef} className="cq flex-1 overflow-y-auto scr cv min-w-0">
            {VIEW_IDS.map((v) => createPortal(views[v], hosts[v], v))}
            <AnimatePresence mode="wait" initial={false} onExitComplete={() => mainRef.current?.scrollTo(0, 0)}>
              <motion.div key={view} className="min-h-full" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12, ease: "easeIn" } }} transition={{ type: "spring", stiffness: 300, damping: 32 }}>
                <ViewSlot node={hosts[view]} />
              </motion.div>
            </AnimatePresence>
            {/* El Kiosco ocupa exactamente el alto visible: sin pie para que no haya scroll. */}
            {view !== "kiosco" && (
              <footer className="bt px-6 py-4 text-xs mut flex flex-wrap justify-between gap-2">
                <span>{"Quito, Ecuador"}</span>
                <span>{"Demostración con datos de ejemplo: nombres, precios y cifras son ilustrativos."}</span>
              </footer>
            )}
          </main>
          {/* "Actividad de agentes" solo existe en el Panel Agencia. */}
          {mode === "agencia" && (
            <aside aria-label="Actividad de agentes" className={"sf overflow-hidden shrink-0 " + (panel ? "bl" : "")} style={{ width: panel ? 340 : 0, transition: "width .28s cubic-bezier(.22,1,.36,1)" }}>
              <ActivityPanel />
            </aside>
          )}
        </div>
      </div>
      <div id="mv-portal" />
      {pal && mode === "agencia" && <CommandPalette items={items} onClose={() => useAgencyStore.getState().setPalette(false)} />}
      <GuidedTour />
      <SharedFlight />
      <ToastStack />
    </div>
    </MotionConfig>
  );
}
