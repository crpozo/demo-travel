/* Panel Agencia: métricas y leads/ventas que entran desde el Kiosco Aeropuerto, en tiempo real. */
import { fmt } from "@/lib/format";
import { useAgency, useAgencyStore } from "@/store/useAgencyStore";
import { ArrowRight } from "@/components/ui/icons";
import { MetricStrip, Status, TripStatus } from "@/components/ui/primitives";

export function KioskLeads() {
  const { state: s, setFocus } = useAgency();
  const applyRoute = useAgencyStore((st) => st.applyRoute);
  const leads = s.clients.filter((c) => c.source === "Kiosco UIO");
  const paid = s.kioskSales.filter((x) => x.amount > 0);
  const quotes = s.kioskSales.filter((x) => !x.amount);
  const rows = [
    ...s.kioskSales.map((x) => ({ k: x.id, ts: x.ts, clientId: x.clientId, name: x.name, what: x.item + (x.via === "voz" ? " · por voz" : ""), right: x.amount ? <span className="nm text-xs ink">{fmt(x.amount)}</span> : <Status k="warn">Cotización</Status> })),
    ...leads.map((l) => {
      const t = s.trips.find((x) => x.clientId === l.id);
      return { k: l.id, ts: l.createdAt || "", clientId: l.id, name: l.name, what: (l.prize || "Lead") + (t ? " · " + t.pnr : ""), right: t ? <TripStatus st={t.status} /> : null };
    }),
  ].sort((a, b) => b.ts.localeCompare(a.ts));

  return (
    <section data-tour="kiosk-leads" className="sf bd rounded-lg overflow-hidden mt-6" aria-label="Leads y ventas del Kiosco Aeropuerto">
      <div className="px-4 py-3 bb flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">Leads y ventas del Kiosco Aeropuerto</h2>
        <span className="text-xs mut">En vivo desde el tótem UIO</span>
      </div>
      <MetricStrip
        items={[
          { n: s.stats.personas, l: "Pasajeros reconocidos" },
          { n: paid.reduce((a, x) => a + x.amount, 0), f: fmt, l: "Vendido en el tótem" },
          { n: paid.length, l: "Compras en pantalla" },
          { n: leads.length + quotes.length, l: "Leads y cotizaciones" },
        ]}
      />
      <ul className="dv bt" style={{ maxHeight: 320, overflowY: "auto" }}>
        {rows.length === 0 && <li className="px-4 py-3 text-sm mut">Aún no hay movimientos del kiosco hoy.</li>}
        {rows.map((r) => (
          <li key={r.k} className="fi px-4 py-2.5 text-sm flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="nm text-xs mut w-12">{r.ts}</span>
            <span className="font-semibold min-w-[140px]">{r.name}</span>
            <span className="mut text-xs flex-1 min-w-[160px] truncate">{r.what}</span>
            {r.right}
            <button
              className="lnk text-xs font-medium inline-flex items-center gap-1"
              onClick={() => {
                setFocus(r.clientId);
                applyRoute({ mode: "agencia", view: "concierge", tab: null });
              }}
            >
              {"Atender en Concierge "}
              <ArrowRight size={12} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
