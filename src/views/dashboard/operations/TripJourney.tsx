/* Expediente · «El viaje»: a dónde va, cuándo, con quién, dónde se aloja y el itinerario día a día. */
import { Photo } from "@/components/ui/Photo";
import { DEST } from "@/data/seed";
import { sellerName } from "@/lib/agency";
import { MESES, durTxt } from "@/lib/format";
import { catalogPhoto } from "@/services/pexels";
import type { AgencyState, Client, Trip } from "@/types/agency";

const DAY = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const dayOf = (iso: string, plus = 0): string => {
  const [y, m, d] = iso.split("-").map(Number);
  const x = new Date(y, m - 1, d + plus);
  return `${DAY[x.getDay()]} ${x.getDate()} ${MESES[x.getMonth()].slice(0, 3)}`;
};

export function TripJourney({ s, t, c }: { s: AgencyState; t: Trip; c: Client }) {
  const D = DEST[t.destKey];
  const flight = t.lineItems.find((l) => l.kind === "vuelo"),
    stay = t.lineItems.find((l) => l.kind === "hotel" || l.kind === "crucero") ?? t.lineItems.find((l) => /noches/i.test(l.desc)),
    extras = t.lineItems.filter((l) => l !== flight && l !== stay && !/seguro|tasa/.test(l.kind));
  const nights = +(stay?.desc.match(/(\d+)\s*noches/i)?.[1] ?? 0) || 7;
  const cruise = t.destKey === "crucero";
  const stayName = stay ? (stay.desc.split(" · ")[0] || stay.supplier) : null;
  const dep = t.departs;
  const steps: [string, string, string][] = [
    [dep ? dayOf(dep) : "Día 1", `Vuelo Quito → ${D.c}`, `${flight?.supplier ?? D.air[0]} · ${durTxt(D.h)} · ${D.directo ? "directo" : "1 escala"}`],
    [dep ? dayOf(dep) : "Día 1", cruise ? "Embarque en Miami" : "Llegada y traslado al alojamiento", stayName ?? "Alojamiento por confirmar"],
    ...extras.slice(0, 3).map((l, i): [string, string, string] => [dep ? dayOf(dep, Math.min(nights - 1, i + 1)) : `Día ${i + 2}`, l.desc, l.supplier]),
    [dep ? dayOf(dep, nights) : `Día ${nights + 1}`, `Regreso ${D.c} → Quito`, `${flight?.supplier ?? D.air[0]} · llegada el mismo día`],
  ];
  const facts: [string, string][] = [
    ["Destino", D.n],
    ["Fechas", dep ? `${dayOf(dep)} – ${dayOf(dep, nights)} · ${nights} noches` : "Por definir"],
    [cruise ? "Cabina" : "Alojamiento", stayName ?? "Por confirmar"],
    ["Viajan", `${t.pax} · ${c.travelsWith}`],
    ["Preferencias", c.prefs],
    ["Asesor", sellerName(s, t.seller)],
  ];
  return (
    <div className="bb">
      <Photo photo={catalogPhoto(t.destKey, stayName ?? "")} className="aspect-[16/7]" zoom={false} />
      <div className="px-5 py-4">
        <span className="lbl">El viaje</span>
        <dl className="mt-2 text-sm flex flex-col gap-1.5">
          {facts.map(([l, v]) => (
            <div key={l} className="grid gap-3" style={{ gridTemplateColumns: "96px minmax(0,1fr)" }}>
              <dt className="mut">{l}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-col">
          {steps.map(([d, a, sub], i) => (
            <div key={i} className="galstep text-sm" style={{ gridTemplateColumns: "70px 11px minmax(0,1fr)" }}>
              <span className="tn text-xs mut pt-0.5">{d}</span>
              <span className="galstep-rail" data-last={i === steps.length - 1 ? "1" : "0"} />
              <span className="pb-3">
                <span className="block font-medium">{a}</span>
                <span className="block text-xs mut">{sub}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
