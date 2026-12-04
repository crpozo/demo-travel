import { SystemsMap } from "./systems/SystemsMap";
import { Topology } from "./Topology";

export function SystemsTab() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <SystemsMap />
      <Topology />
    </div>
  );
}
