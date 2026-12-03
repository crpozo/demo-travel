import type { ReactNode } from "react";
import type { DashboardTabId } from "@/types/agency";
import { TABS } from "@/data/seed";
import { useAgencyStore } from "@/store/useAgencyStore";
import { CallCenterTab } from "./CallCenterTab";
import { CommissionsTab } from "./CommissionsTab";
import { OperationsTab } from "./OperationsTab";
import { PaymentsTab } from "./PaymentsTab";
import { SystemsTab } from "./SystemsTab";

/** Secciones del Panel Agencia. La navegación vive en el rail del modo Agencia. */
export function DashboardView() {
  const tab = useAgencyStore((s) => s.tab);
  const active = useAgencyStore((s) => s.view === "dashboard");
  const panels: Record<DashboardTabId, ReactNode> = {
    operaciones: <OperationsTab active={active && tab === "operaciones"} />,
    "call-center": <CallCenterTab />,
    pagos: <PaymentsTab />,
    comisiones: <CommissionsTab />,
    sistemas: <SystemsTab />,
  };
  return (
    <div>
      {TABS.map((t) => (
        <div key={t.id} role="region" aria-label={t.label} hidden={t.id !== tab} className="vin">
          {panels[t.id]}
        </div>
      ))}
    </div>
  );
}
