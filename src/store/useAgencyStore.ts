/* Store único (Zustand): datos de la agencia + navegación por hash + shell (panel, paleta, avisos). */
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type { AgencyAction, AgencyState, AppMode, DashboardTabId, Route, Toast, ToastKind, ViewId } from "@/types/agency";
import { INITIAL } from "@/data/seed";
import { uid } from "@/lib/format";
import { AGENCY_HOME, CLIENT_HOME, hashOf, parseRoute } from "@/store/navigation";
import { reducer } from "@/store/reducer";
import { hydrate, saveRequest } from "@/store/persist";

const TOAST_MS = 3500;
const wide = (min: number): boolean => typeof window === "undefined" || window.innerWidth > min;
const initialRoute = (): Route => {
  try {
    return parseRoute(window.location.hash.slice(1));
  } catch {
    return CLIENT_HOME;
  }
};

/** Acciones del Portal Viajero que la agencia debe ver: cotización (también desde 3D),
    solicitud o pago de reserva y lead o compra en el kiosco. */
const NOTIFY = new Set<AgencyAction["type"]>(["QUOTE_UPSERT", "BOOKING_REQUEST", "HITL_PREPARE", "QUOTE_CONFIRM", "LEAD_CAPTURE", "KIOSK_SALE"]);

export interface AgencyStore {
  /** Datos de negocio: clientes, viajes, movimientos bancarios, actividad de agentes. */
  data: AgencyState;
  /** Portal Viajero o Panel Agencia. */
  mode: AppMode;
  /** Acciones nuevas del Portal Viajero que la agencia aún no ha visto (badge "+n"). */
  unseen: number;
  /** Última ruta visitada en cada modo, para volver a ella al cambiar de modo. */
  last: Record<AppMode, Route>;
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
  /** Navega a una vista ("explorar", "3d", "concierge", "kiosco") o a una sección de la agencia ("pagos"…).
      "concierge" se queda en el modo actual. */
  go: (id: string) => void;
  setMode: (m: AppMode) => void;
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
  data: hydrate(INITIAL),
  mode: r0.mode,
  unseen: 0,
  last: { cliente: r0.mode === "cliente" ? r0 : CLIENT_HOME, agencia: r0.mode === "agencia" ? r0 : AGENCY_HOME },
  view: r0.view,
  tab: r0.tab || "operaciones",
  panelOpen: r0.mode === "agencia" && wide(1280),
  paletteOpen: false,
  toasts: [],
  aiOn: false,
  tour: null,

  dispatch: (a) => {
    const before = get().data;
    set((s) => {
      const data = reducer(s.data, a);
      return { data, unseen: s.mode === "cliente" && NOTIFY.has(a.type) && data !== s.data ? s.unseen + 1 : s.unseen };
    });
    const after = get().data;
    // La solicitud y cualquier cambio posterior de ese viaje quedan guardados.
    if (a.type === "BOOKING_REQUEST" && after !== before) saveRequest(after, a.req.pnr);
  },

  applyRoute: (r, fromHash = false) => {
    const prev = get();
    const route: Route = { ...r, tab: r.view === "dashboard" ? r.tab || prev.tab : null };
    const next: Partial<AgencyStore> = { mode: r.mode, view: r.view, last: { ...prev.last, [r.mode]: route } };
    if (prev.mode !== r.mode) {
      // El panel "Actividad de agentes" solo existe en el Panel Agencia; entrar limpia el badge.
      next.panelOpen = r.mode === "agencia" && wide(1100);
      if (r.mode === "agencia") next.unseen = 0;
      if (r.mode === "cliente") next.paletteOpen = false;
    }
    if (r.tab) next.tab = r.tab;
    set(next);
    if (!fromHash) {
      try {
        window.location.hash = hashOf(route);
      } catch {
        /* sin acceso a location: la navegación por estado sigue funcionando */
      }
    }
  },
  go: (id) => get().applyRoute(parseRoute(id, get().mode)),
  setMode: (m) => {
    if (m !== get().mode) get().applyRoute(get().last[m]);
  },
  setTab: (t) => get().applyRoute({ mode: "agencia", view: "dashboard", tab: t }),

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
