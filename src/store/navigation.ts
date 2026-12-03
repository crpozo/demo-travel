import type { DashboardTabId, Route, ViewId } from "@/types/agency";

export const VIEW_IDS: ViewId[] = ["explorar", "3d", "concierge", "kiosco", "dashboard"];
export const TAB_IDS: DashboardTabId[] = ["operaciones", "call-center", "pagos", "comisiones", "sistemas"];
/** Vistas de cara al viajero: el panel "Actividad de agentes" arranca cerrado en ellas. */
export const CLIENT_VIEWS: ViewId[] = ["explorar", "3d", "concierge", "kiosco"];

/** Enlaces antiguos del prototipo que siguen funcionando. */
const ALIAS: Record<string, string> = { mapa: "operaciones", web: "explorar", topologia: "sistemas", "explorar-3d": "3d" };

const isView = (h: string): h is ViewId => (VIEW_IDS as string[]).includes(h);
const isTab = (h: string): h is DashboardTabId => (TAB_IDS as string[]).includes(h);

/** Acepta "#explorar", "#3d", "#concierge", "#kiosco", "#dashboard", "#dashboard/pagos" o el id de un tab. */
export function parseRoute(raw: string): Route {
  let h = (raw || "").replace(/^#/, "");
  if (h.startsWith("dashboard/")) h = h.slice("dashboard/".length);
  h = ALIAS[h] || h;
  if (isTab(h)) return { view: "dashboard", tab: h };
  if (isView(h)) return { view: h, tab: null };
  return { view: "explorar", tab: null };
}

export const hashOf = (view: ViewId, tab: DashboardTabId): string => (view === "dashboard" ? (tab === "operaciones" ? "dashboard" : "dashboard/" + tab) : view);
