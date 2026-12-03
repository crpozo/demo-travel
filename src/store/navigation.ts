/* Rutas por hash con dos experiencias separadas sobre el mismo store:
   - Portal Viajero: #cliente/explorar · #cliente/3d · #cliente/concierge · #cliente/kiosco
   - Panel Agencia:  #agencia/operaciones · #agencia/call-center · #agencia/pagos · #agencia/comisiones
                     #agencia/sistemas · #agencia/concierge (Concierge del asesor) */
import type { AppMode, DashboardTabId, Route, ViewId } from "@/types/agency";

export const VIEW_IDS: ViewId[] = ["explorar", "3d", "concierge", "kiosco", "dashboard"];
export const TAB_IDS: DashboardTabId[] = ["operaciones", "call-center", "pagos", "comisiones", "sistemas"];
/** Vistas del Portal Viajero. */
export const CLIENT_VIEWS: ViewId[] = ["explorar", "3d", "concierge", "kiosco"];

export const CLIENT_HOME: Route = { mode: "cliente", view: "explorar", tab: null };
export const AGENCY_HOME: Route = { mode: "agencia", view: "dashboard", tab: "operaciones" };

/** Enlaces antiguos del prototipo que siguen funcionando. */
const ALIAS: Record<string, string> = { mapa: "operaciones", web: "explorar", topologia: "sistemas", "explorar-3d": "3d", asesor: "concierge" };

const isTab = (h: string): h is DashboardTabId => (TAB_IDS as string[]).includes(h);
const isClientView = (h: string): h is ViewId => (CLIENT_VIEWS as string[]).includes(h);

/** Interpreta un hash. Acepta el formato nuevo (`cliente/…`, `agencia/…`) y los antiguos
    (`#explorar`, `#dashboard/pagos`, `#pagos`…). `mode` sirve para `concierge` sin prefijo. */
export function parseRoute(raw: string, mode?: AppMode): Route {
  let h = (raw || "").replace(/^#/, "").replace(/\/+$/, "");
  let m: AppMode | null = null;
  const pre = /^(cliente|agencia)(?:\/(.*))?$/.exec(h);
  if (pre) {
    m = pre[1] as AppMode;
    h = pre[2] || "";
  }
  if (h.startsWith("dashboard/")) h = h.slice("dashboard/".length);
  if (h === "dashboard") h = "operaciones";
  h = ALIAS[h] || h;
  if (isTab(h)) return { mode: "agencia", view: "dashboard", tab: h };
  if (h === "concierge") return { mode: m || mode || "cliente", view: "concierge", tab: null };
  if (isClientView(h)) return { mode: "cliente", view: h, tab: null };
  return m === "agencia" ? AGENCY_HOME : CLIENT_HOME;
}

export const hashOf = (r: Route): string => r.mode + "/" + (r.view === "dashboard" ? r.tab || "operaciones" : r.view);
