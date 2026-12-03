import { Suspense, lazy, useEffect, useMemo, useRef, type ReactNode } from "react";
import type { ViewId } from "@/types/agency";
import { ST, TABS } from "@/data/seed";
import { initAI } from "@/lib/ai";
import { parseRoute } from "@/store/navigation";
import { useAgencyStore } from "@/store/useAgencyStore";
import { ActivityPanel } from "@/components/ui/ActivityPanel";
import { CommandPalette, type PaletteItem } from "@/components/ui/CommandPalette";
import { Rail, VIEWS } from "@/components/ui/Rail";
import { ToastStack } from "@/components/ui/ToastStack";
import { Topbar } from "@/components/ui/Topbar";
import { FolderOpen, LayoutGrid, PanelRightClose, PanelRightOpen, Phone } from "@/components/ui/icons";
import { ConciergeView } from "@/views/ConciergeView";
import { ExploreView } from "@/views/ExploreView";
import { KioskView } from "@/views/KioskView";
import { DashboardView } from "@/views/dashboard/DashboardView";

// La vista 3D se carga aparte: alojará Three.js / React Three Fiber.
const Explore3DView = lazy(() => import("@/views/Explore3DView"));

const Loading = () => <div className="p-8 text-sm mut">Cargando la maqueta…</div>;

export default function App() {
  const view = useAgencyStore((s) => s.view);
  const tab = useAgencyStore((s) => s.tab);
  const panel = useAgencyStore((s) => s.panelOpen);
  const pal = useAgencyStore((s) => s.paletteOpen);
  const clients = useAgencyStore((s) => s.data.clients);
  const trips = useAgencyStore((s) => s.data.trips);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    initAI(useAgencyStore.getState().setAiOn);
  }, []);
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [view, tab]);
  useEffect(() => {
    const f = () => useAgencyStore.getState().applyRoute(parseRoute(window.location.hash.slice(1)), true);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        useAgencyStore.getState().togglePalette();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const items = useMemo<PaletteItem[]>(() => {
    const { go, setTab, openExp, setFocus, togglePanel } = useAgencyStore.getState();
    return [
      ...VIEWS.map((v) => ({ id: "v-" + v.id, group: "Vistas", label: v.label, hint: v.id === "dashboard" ? "Administración" : "Viajero", icon: v.icon, run: () => go(v.id) })),
      ...TABS.map((t) => ({ id: "t-" + t.id, group: "Dashboard", label: t.label, hint: "Dashboard", icon: LayoutGrid, run: () => setTab(t.id) })),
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
            go(dest);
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

  // Todas las vistas quedan montadas (ocultas) para conservar su estado al navegar.
  const views: Record<ViewId, ReactNode> = {
    explorar: <ExploreView />,
    "3d": (
      <Suspense fallback={<Loading />}>
        <Explore3DView />
      </Suspense>
    ),
    concierge: <ConciergeView />,
    kiosco: <KioskView />,
    dashboard: <DashboardView />,
  };

  return (
    <div className="mv h-screen w-full flex overflow-hidden">
      <Rail />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <div className="flex-1 flex min-h-0">
          <main ref={mainRef} className="cq flex-1 overflow-y-auto scr cv min-w-0">
            {VIEWS.map((v) => (
              <div key={v.id} hidden={v.id !== view} className="vin min-h-full">
                {views[v.id]}
              </div>
            ))}
            <footer className="bt px-8 py-4 text-xs mut flex flex-wrap justify-between gap-2">
              <span>{"Marketing VIP · Quito, Ecuador"}</span>
              <span>{"Demostración con datos de ejemplo: nombres, precios y cifras son ilustrativos."}</span>
            </footer>
          </main>
          <aside aria-label="Panel lateral" className={"sf overflow-hidden shrink-0 " + (panel ? "bl" : "")} style={{ width: panel ? 340 : 0, transition: "width .28s cubic-bezier(.22,1,.36,1)" }}>
            <ActivityPanel />
          </aside>
        </div>
      </div>
      <div id="mv-portal" />
      {pal && <CommandPalette items={items} onClose={() => useAgencyStore.getState().setPalette(false)} />}
      <ToastStack />
    </div>
  );
}
