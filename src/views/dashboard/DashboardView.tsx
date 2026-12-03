import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { DashboardTabId } from "@/types/agency";
import { TABS } from "@/data/seed";
import { useAgencyStore } from "@/store/useAgencyStore";
import { CallCenterTab } from "./CallCenterTab";
import { CommissionsTab } from "./CommissionsTab";
import { OperationsTab } from "./OperationsTab";
import { PaymentsTab } from "./PaymentsTab";
import { SystemsTab } from "./SystemsTab";

/** Dashboard: un solo ítem del rail con 5 tabs internos. */
export function DashboardView() {
  const tab = useAgencyStore((s) => s.tab);
  const setTab = useAgencyStore((s) => s.setTab);
  const active = useAgencyStore((s) => s.view === "dashboard");
  const bar = useRef<HTMLDivElement>(null),
    btns = useRef<Partial<Record<DashboardTabId, HTMLButtonElement | null>>>({});
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
  const measure = useCallback(() => {
    const b = btns.current[tab],
      r = bar.current;
    if (!b || !r) return;
    setPill({ left: b.offsetLeft, width: b.offsetWidth, ready: true });
  }, [tab]);
  useEffect(() => {
    measure();
  }, [measure, active]);
  useEffect(() => {
    const r = bar.current;
    if (!r || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(r);
    return () => ro.disconnect();
  }, [measure]);
  const onKey = (e: KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === tab);
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setTab(TABS[(i + 1) % TABS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setTab(TABS[(i - 1 + TABS.length) % TABS.length].id);
    }
  };
  const panels: Record<DashboardTabId, ReactNode> = {
    operaciones: <OperationsTab active={active && tab === "operaciones"} />,
    "call-center": <CallCenterTab />,
    pagos: <PaymentsTab />,
    comisiones: <CommissionsTab />,
    sistemas: <SystemsTab />,
  };
  return (
    <div>
      <div className="sticky top-0 z-10 sf bb px-4 md:px-6 py-2 flex items-center gap-3 overflow-x-auto scr">
        <div ref={bar} role="tablist" aria-label="Secciones del dashboard" onKeyDown={onKey} className="relative inline-flex items-center rounded-lg p-1 sb" style={{ gap: 2 }}>
          <span
            aria-hidden="true"
            className="absolute rounded-md"
            style={{ top: 4, bottom: 4, left: pill.left, width: pill.width, background: "#FFFFFF", boxShadow: "0 0 0 1px #D2D2C8", opacity: pill.ready ? 1 : 0, transition: "left .24s cubic-bezier(.22,1,.36,1), width .24s cubic-bezier(.22,1,.36,1)" }}
          />
          {TABS.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                btns.current[t.id] = el;
              }}
              role="tab"
              aria-selected={tab === t.id}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              className={"relative px-3 py-1.5 text-sm whitespace-nowrap rounded-md " + (tab === t.id ? "ink font-semibold" : "mut")}
              style={{ transition: "color .15s cubic-bezier(.22,1,.36,1)", zIndex: 1 }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {TABS.map((t) => (
        <div key={t.id} role="tabpanel" aria-label={t.label} hidden={t.id !== tab} className="vin">
          {panels[t.id]}
        </div>
      ))}
    </div>
  );
}
