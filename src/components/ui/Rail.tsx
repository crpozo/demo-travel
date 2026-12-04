import { Fragment, useState } from "react";
import type { AppMode, Route } from "@/types/agency";
import { useAgencyStore } from "@/store/useAgencyStore";
import { Pill } from "./motion";
import { Coins, Command, Compass, Cube, Globe, Headphones, Landmark, MapIcon, MessageSquare, Monitor, type IconType } from "./icons";

export interface NavItem {
  /** Clave del ítem: vista del cliente o sección de la agencia. */
  key: string;
  label: string;
  icon: IconType;
  /** Título único que muestra el topbar. */
  title: string;
  route: Route;
}

const cli = (view: "explorar" | "3d" | "concierge" | "kiosco"): Route => ({ mode: "cliente", view, tab: null });
const ag = (tab: Route["tab"]): Route => ({ mode: "agencia", view: "dashboard", tab });

/** Portal Viajero: únicamente las 4 experiencias del cliente. */
export const CLIENT_NAV: NavItem[] = [
  { key: "explorar", label: "Explorar y Cotizar", icon: Compass, title: "Explorar y Cotizar", route: cli("explorar") },
  { key: "3d", label: "Explorar en 3D", icon: Cube, title: "Explorar en 3D", route: cli("3d") },
  { key: "concierge", label: "Concierge IA", icon: MessageSquare, title: "Concierge IA", route: cli("concierge") },
  { key: "kiosco", label: "Kiosco Aeropuerto", icon: Monitor, title: "Kiosco Aeropuerto", route: cli("kiosco") },
];

/** Panel Agencia: back-office con su propia navegación. */
export const AGENCY_NAV: NavItem[] = [
  { key: "operaciones", label: "Operaciones", icon: MapIcon, title: "Operaciones", route: ag("operaciones") },
  { key: "call-center", label: "Call Center", icon: Headphones, title: "Call Center", route: ag("call-center") },
  { key: "pagos", label: "Pagos y SRI", icon: Landmark, title: "Pagos y SRI", route: ag("pagos") },
  { key: "comisiones", label: "Comisiones", icon: Coins, title: "Comisiones", route: ag("comisiones") },
  { key: "sistemas", label: "Conexión de sistemas", icon: Globe, title: "Conexión de sistemas", route: ag("sistemas") },
  { key: "concierge", label: "Concierge (Asesor)", icon: MessageSquare, title: "Concierge (Asesor)", route: { mode: "agencia", view: "concierge", tab: null } },
];

export const NAV: Record<AppMode, NavItem[]> = { cliente: CLIENT_NAV, agencia: AGENCY_NAV };

/** Ítem activo según el estado de navegación. */
export function activeNav(mode: AppMode, view: string, tab: string): NavItem {
  const list = NAV[mode];
  const key = mode === "agencia" && view === "dashboard" ? tab : view;
  return list.find((n) => n.key === key) || list[0];
}

export const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** Rail lateral: cambia de contenido según el modo (Portal Viajero o Panel Agencia). */
export function Rail() {
  const mode = useAgencyStore((s) => s.mode);
  const view = useAgencyStore((s) => s.view);
  const tab = useAgencyStore((s) => s.tab);
  const applyRoute = useAgencyStore((s) => s.applyRoute);
  const setPalette = useAgencyStore((s) => s.setPalette);
  const cur = activeNav(mode, view, tab);
  /** Ítem cuyo tooltip queda oculto tras el clic, hasta que el cursor sale de él. */
  const [quiet, setQuiet] = useState<string | null>(null);
  const hush = (id: string) => ({ "data-tip": quiet === id ? "off" : undefined, onMouseLeave: () => setQuiet((q) => (q === id ? null : q)), onBlur: () => setQuiet((q) => (q === id ? null : q)) });
  return (
    <nav aria-label={mode === "cliente" ? "Portal Viajero" : "Panel Agencia"} className="sf br flex flex-col items-center py-2 gap-1 shrink-0 z-20" style={{ width: 68 }}>
      <div className="mono-mv text-lg flex items-center justify-center mb-2" style={{ height: 40 }} aria-label="Agencia de viajes">
        MV
      </div>
      {NAV[mode].map((v) => {
        const Ic = v.icon,
          on = v.key === cur.key;
        return (
          <Fragment key={mode + v.key}>
            {mode === "agencia" && v.key === "concierge" && <span aria-hidden="true" style={{ width: 28, borderTop: "1px solid #E5E7EB", margin: "6px 0" }} />}
            <button
              onClick={() => {
                setQuiet(v.key);
                applyRoute(v.route);
              }}
              {...hush(v.key)}
              aria-label={v.label}
              aria-current={on ? "page" : undefined}
              className={"rl flex items-center justify-center rounded-md " + (on ? "ink" : "mut hv")}
              style={{ width: 44, height: 44 }}
            >
              {on && <Pill id={"rail-pill-" + mode} className="railpill" />}
              <Ic size={18} style={{ position: "relative" }} />
              <span className="tipx">{v.label}</span>
            </button>
          </Fragment>
        );
      })}
      <div className="mt-auto" />
      {mode === "agencia" && (
        <button
          onClick={() => {
            setQuiet("cmd");
            setPalette(true);
          }}
          {...hush("cmd")}
          aria-label="Paleta de comandos"
          className="rl flex items-center justify-center rounded-md mut hv"
          style={{ width: 44, height: 44 }}
        >
          <Command size={18} />
          <span className="tipx">
            {"Expedientes y comandos · "}
            {isMac ? "⌘" : "Ctrl"}K
          </span>
        </button>
      )}
    </nav>
  );
}
