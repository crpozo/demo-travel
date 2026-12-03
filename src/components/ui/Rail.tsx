import { Fragment } from "react";
import type { ViewId } from "@/types/agency";
import { useAgencyStore } from "@/store/useAgencyStore";
import { Command, Compass, Cube, LayoutGrid, MessageSquare, Monitor, type IconType } from "./icons";

/** Los 5 ítems del rail (arquitectura Cliente-First). `title` es el único título que muestra el topbar. */
export const VIEWS: { id: ViewId; label: string; icon: IconType; title: string }[] = [
  { id: "explorar", label: "Explorar y Cotizar", icon: Compass, title: "Explorar y Cotizar" },
  { id: "3d", label: "Explorar en 3D", icon: Cube, title: "Explorar en 3D" },
  { id: "concierge", label: "Concierge IA", icon: MessageSquare, title: "Concierge IA" },
  { id: "kiosco", label: "Kiosco UIO", icon: Monitor, title: "Kiosco UIO" },
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid, title: "Dashboard" },
];

export const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** Rail lateral de navegación: 4 vistas de cliente + Dashboard. */
export function Rail() {
  const view = useAgencyStore((s) => s.view);
  const go = useAgencyStore((s) => s.go);
  const setPalette = useAgencyStore((s) => s.setPalette);
  return (
    <nav aria-label="Vistas" className="sf br flex flex-col items-center py-2 gap-1 shrink-0 z-20" style={{ width: 68 }}>
      <div className="mono-mv text-lg flex items-center justify-center mb-2" style={{ height: 40 }} aria-label="Marketing VIP">
        MV
      </div>
      {VIEWS.map((v) => {
        const Ic = v.icon,
          on = v.id === view;
        return (
          <Fragment key={v.id}>
            {v.id === "dashboard" && <span aria-hidden="true" style={{ width: 28, borderTop: "1px solid #D2D2C8", margin: "6px 0" }} />}
            <button onClick={() => go(v.id)} aria-label={v.label} aria-current={on ? "page" : undefined} className={"rl flex items-center justify-center rounded-md " + (on ? "sb ink" : "mut hv")} style={{ width: 44, height: 44 }}>
              <Ic size={18} />
              <span className="tipx">{v.label}</span>
            </button>
          </Fragment>
        );
      })}
      <div className="mt-auto" />
      <button onClick={() => setPalette(true)} aria-label="Paleta de comandos" className="rl flex items-center justify-center rounded-md mut hv" style={{ width: 44, height: 44 }}>
        <Command size={18} />
        <span className="tipx">
          {"Comandos \u00B7 "}
          {isMac ? "⌘" : "Ctrl"}K
        </span>
      </button>
    </nav>
  );
}
