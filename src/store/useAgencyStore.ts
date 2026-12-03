/* Store único (Zustand): datos de la agencia + navegación por hash + shell (panel, paleta, avisos). */
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type { AgencyAction, AgencyState, DashboardTabId, Route, Toast, ToastKind, ViewId } from "@/types/agency";
import { INITIAL } from "@/data/seed";
import { uid } from "@/lib/format";
import { hashOf, parseRoute } from "@/store/navigation";
import { reducer } from "@/store/reducer";

const TOAST_MS = 3500;
const wide = (min: number): boolean => typeof window === "undefined" || window.innerWidth > min;
const initialRoute = (): Route => {
  try {
    return parseRoute(window.location.hash.slice(1));
  } catch {
    return { view: "explorar", tab: null };
  }
};

export interface AgencyStore {
  /** Datos de negocio: clientes, viajes, movimientos bancarios, actividad de agentes. */
  data: AgencyState;
  view: ViewId;
  tab: DashboardTabId;
  /** Panel lateral "Actividad de agentes". Cerrado por defecto en vistas de cliente. */
  panelOpen: boolean;
  paletteOpen: boolean;
  toasts: Toast[];
  aiOn: boolean;
  /** Paso del recorrido guiado (0–3) o `null` si está cerrado. */
  tour: number | null;

  dispatch: (a: AgencyAction) => void;
  /** Navega a una vista ("explorar", "3d", "concierge", "kiosco", "dashboard") o a un tab del dashboard ("pagos"…). */
  go: (id: string) => void;
  setTab: (t: DashboardTabId) => void;
  applyRoute: (r: Route, fromHash?: boolean) => void;
  toast: (text: string, k?: ToastKind) => void;
  dismissToast: (id: number) => void;
  setFocus: (clientId: string) => void;
  setExp: (clientId: string | null) => void;
  /** Abre el expediente de un cliente en el panel lateral. */
  openExp: (clientId: string) => void;
  setPanel: (open: boolean) => void;
  togglePanel: () => void;
  setPalette: (open: boolean) => void;
  togglePalette: () => void;
  setAiOn: (on: boolean) => void;
  setTour: (step: number | null) => void;
}

const r0 = initialRoute();

export const useAgencyStore = create<AgencyStore>()((set, get) => ({
  data: INITIAL,
  view: r0.view,
  tab: r0.tab || "operaciones",
  panelOpen: r0.view === "dashboard" && wide(1280),
  paletteOpen: false,
  toasts: [],
  aiOn: false,
  tour: null,

  dispatch: (a) => set((s) => ({ data: reducer(s.data, a) })),

  applyRoute: (r, fromHash = false) => {
    const prev = get();
    const next: Partial<AgencyStore> = { view: r.view };
    if (prev.view !== r.view) {
      if (r.view === "dashboard") next.panelOpen = wide(1100);
      else if (prev.view === "dashboard") next.panelOpen = false;
    }
    if (r.tab) next.tab = r.tab;
    set(next);
    if (!fromHash) {
      try {
        window.location.hash = hashOf(r.view, r.tab || prev.tab);
      } catch {
        /* sin acceso a location: la navegación por estado sigue funcionando */
      }
    }
  },
  go: (id) => get().applyRoute(id === "dashboard" ? { view: "dashboard", tab: null } : parseRoute(id)),
  setTab: (t) => get().applyRoute({ view: "dashboard", tab: t }),

  toast: (text, k = "ok") => {
    const id = uid();
    set((s) => ({ toasts: [...s.toasts, { id, text, k }].slice(-3) }));
    setTimeout(() => get().dismissToast(id), TOAST_MS);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  setFocus: (clientId) => get().dispatch({ type: "UI", ui: { focus: clientId } }),
  setExp: (clientId) => get().dispatch({ type: "UI", ui: { exp: clientId } }),
  openExp: (clientId) => {
    get().dispatch({ type: "UI", ui: { exp: clientId } });
    set({ panelOpen: true });
  },
  setPanel: (open) => set({ panelOpen: open }),
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  setPalette: (open) => set({ paletteOpen: open }),
  togglePalette: () => set((s) => ({ paletteOpen: !s.paletteOpen })),
  setAiOn: (on) => set({ aiOn: on }),
  setTour: (step) => set({ tour: step }),
}));

/** Acceso de las vistas al estado de negocio y a las acciones comunes (misma forma que usaba el prototipo). */
export function useAgency() {
  const state = useAgencyStore((s) => s.data);
  const actions = useAgencyStore(useShallow((s) => ({ dispatch: s.dispatch, go: s.go, toast: s.toast, setFocus: s.setFocus, setExp: s.setExp, openExp: s.openExp })));
  return { state, ...actions };
}

export type AgencyApi = ReturnType<typeof useAgency>;
