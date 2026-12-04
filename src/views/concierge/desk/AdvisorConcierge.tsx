/* Concierge. En el Panel Agencia: mostrador de búsqueda al instante y, en otra pestaña, la conversación con el cliente. */
import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useAgencyStore } from "@/store/useAgencyStore";
import { ConciergeView } from "@/views/ConciergeView";
import { DeskSearch } from "./DeskSearch";

type Tab = "buscar" | "chat";

export function AdvisorConcierge() {
  const adv = useAgencyStore((st) => st.mode) === "agencia";
  const [pick, setTab] = useState<Tab>("buscar");
  // En el Portal Viajero solo existe la conversación; el mostrador es del asesor.
  const tab: Tab = adv ? pick : "chat";
  return (
    <div className="flex flex-col min-h-full">
      <div className={adv ? "px-6 py-2.5 bb sf" : "hidden"}>
        <SegmentedControl<Tab>
          ariaLabel="Modo del Concierge"
          value={tab}
          onChange={setTab}
          options={[
            ["buscar", "Búsqueda al instante"],
            ["chat", "Conversación con el cliente"],
          ]}
        />
      </div>
      {adv && (
        <div className={tab === "buscar" ? "" : "hidden"}>
          <DeskSearch />
        </div>
      )}
      <div className={tab === "chat" ? "flex-1 min-h-0" : "hidden"}>
        <ConciergeView />
      </div>
    </div>
  );
}
