/* Detalle del viaje en consideración, como en una reserva real: vuelos, cabina u hotel,
   itinerario día a día, qué incluye y el desglose de costos. Todo sale del mismo paquete
   (`ExplorePkg`), así que el total coincide con la ficha, las tarjetas y Concierge IA. */
import { DEST } from "@/data/seed";
import { MESES, durTxt, fmt } from "@/lib/format";
import { Check, Cube, MessageSquare, Ship, X } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { Status } from "@/components/ui/primitives";
import { catalogPhoto } from "@/services/pexels";
import { TOURS } from "@/views/concierge/desk/search";
import { EXPLORE, type ExplorePkg } from "./catalog";
import { cruisePorts } from "./cruiseRoute";

/** Ciudad de conexión habitual de cada aerolínea desde Quito. */
const HUB: Record<string, string> = { Avianca: "Bogotá", Copa: "Panamá", American: "Miami", LATAM: "Guayaquil", "Air Europa": "Madrid", Emirates: "Dubái", KLM: "Ámsterdam", Iberia: "Madrid", Aeroméxico: "Ciudad de México" };
const stops = (air: string, esc: number): string => (esc ? `${esc} escala${esc > 1 ? "s" : ""}${HUB[air] ? " · vía " + HUB[air] : ""}` : "Vuelo directo");

/** Qué hacer en destino (días intermedios) cuando el viaje es con hotel. */
const DAYS: Record<string, [string, string][]> = {
  cancun: [["Playa y piscina del hotel", "Día de descanso frente al mar"], ["Chichén Itzá o Isla Mujeres", "Excursión opcional de día completo"], ["Días libres en la Riviera Maya", "Playa, cenotes y compras en Playa del Carmen"]],
  puntacana: [["Playa de Bávaro", "Día de descanso en el resort"], ["Isla Saona en catamarán", "Excursión opcional de día completo"], ["Días libres en el resort", "Deportes acuáticos y spa"]],
  galapagos: [["Estación Charles Darwin y Bahía Tortuga", "Caminata guiada y playa"], ["Navegación a una isla cercana", "Excursión opcional con guía naturalista"], ["Parte alta de Santa Cruz", "Tortugas gigantes en libertad y túneles de lava"]],
  madrid: [["Paseo del Prado y barrio de las Letras", "Recorrido a pie por el centro"], ["Toledo y Segovia", "Excursión opcional de día completo"], ["Días libres en la ciudad", "El Retiro, Gran Vía y mercados"]],
  dubai: [["Dubai Marina y Burj Khalifa", "La ciudad moderna, de día y de noche"], ["Safari por el desierto", "Excursión opcional con cena"], ["Abu Dabi o día de playa", "A tu ritmo"]],
};

type Step = [when: string, title: string, sub: string];

function itinerary(o: ExplorePkg, out: Date): Step[] {
  const n = o.r.noches,
    d = DEST[o.k],
    fly = `Vuelo Quito → ${d.c} con ${o.flight.air} · sale ${o.flight.hora}`;
  const day = (i: number) => {
    const x = new Date(out);
    x.setDate(x.getDate() + i);
    return x.getDate() + " " + MESES[x.getMonth()].slice(0, 3);
  };
  if (o.k === "crucero") {
    const p = cruisePorts(o.h);
    const hrs = ["08:00 a 17:00", "07:00 a 16:00", "09:00 a 18:00"];
    const mid: Step[] = [];
    for (let i = 1; i < n; i++) {
      const port = i % 2 === 0 ? p[i / 2 - 1] : undefined;
      mid.push(port ? [day(i), `Escala en ${port}`, `En puerto de ${hrs[(i / 2 - 1) % 3]} · excursiones opcionales`] : [day(i), "Navegación", i === n - 1 ? "Cena de despedida y espectáculo en el teatro" : "Piscinas, restaurantes y espectáculos a bordo"]);
    }
    return [[day(0), fly, "Traslado al puerto de Miami, embarque por la tarde y zarpe al anochecer"], ...mid, [day(n), "Desembarque en Miami", "Traslado al aeropuerto y vuelo de regreso a Quito"]];
  }
  const yacht = /yate/i.test(o.hotel.n);
  const D = DAYS[o.k] ?? [["Día libre en destino", ""], ["Excursión opcional", ""], ["Días libres", ""]];
  return [
    [day(0), fly, yacht ? "Traslado al muelle y embarque en el yate" : `Traslado privado y registro en ${o.hotel.n}`],
    [day(1), yacht ? "Primera isla a bordo del yate" : D[0][0], yacht ? "Dos visitas guiadas al día con guía naturalista" : D[0][1]],
    [day(2), yacht ? "Buceo de superficie y caminata" : D[1][0], yacht ? "Lobos marinos, tortugas y piqueros" : D[1][1]],
    [`${day(3)} – ${day(n - 1)}`, yacht ? "Navegación entre islas" : D[2][0], yacht ? "Pensión completa a bordo" : D[2][1]],
    [day(n), "Regreso a Quito", yacht ? "Desembarque, traslado al aeropuerto y vuelo" : "Traslado al aeropuerto y vuelo de regreso"],
  ];
}

interface Props {
  o: ExplorePkg;
  onFlight: (i: number) => void;
  onStay: (i: number) => void;
  onArmar: () => void;
  on3D?: () => void;
}

export function TripDetail({ o, onFlight, onStay, onArmar, on3D }: Props) {
  const cruise = o.k === "crucero",
    r = o.r,
    pax = r.ad + r.ni,
    n = r.noches,
    d = DEST[o.k];
  const mi = Math.max(0, MESES.findIndex((m) => m === r.mes.toLowerCase()));
  const out = new Date(2027, mi, 12),
    back = new Date(2027, mi, 12 + n);
  const dm = (x: Date) => x.getDate() + " de " + MESES[x.getMonth()];
  const kind = (...ks: string[]) => o.items.filter((l) => ks.includes(l.kind)).reduce((a, l) => a + l.sellPrice, 0);
  const pp = (x: number) => Math.round(x / pax);
  const delta = (x: number) => (x === 0 ? "Elegido" : (x > 0 ? "+ " : "− ") + fmt(Math.abs(pp(x))) + " p/p");
  const steps = itinerary(o, out);
  const yacht = /yate/i.test(o.hotel.n);
  const sea = cruise || yacht;
  const meals = sea ? "Pensión completa a bordo" : /todo incluido/i.test(o.hotel.perk + o.hotel.n) ? "Todo incluido: comidas y bebidas" : "Desayuno diario";
  const inc = [
    "Vuelos de ida y vuelta desde Quito, con maleta de 23 kg",
    cruise ? `${n} noches a bordo en ${o.hotel.n.replace(/^.*·\s*/, "")}` : `${n} noches en ${o.hotel.n}`,
    meals,
    ...(cruise ? ["Espectáculos, piscinas y club infantil", "Tasas portuarias"] : []),
    cruise ? "Traslados aeropuerto–puerto" : "Traslados privados aeropuerto–hotel",
    "Seguro de viaje con cobertura médica",
    "Impuestos y tasas aéreas",
  ];
  const exc = cruise ? ["Excursiones en cada puerto", "Bebidas premium y restaurantes de especialidad", "Propinas a bordo"] : [o.k === "galapagos" ? "Ingreso al Parque Nacional (se paga al llegar)" : "Tours y actividades opcionales", "Comidas no indicadas", "Gastos personales"];
  const tours = TOURS[o.k] ?? [];
  const save = o.par.ota - o.par.mv;
  const rows: [string, string, number][] = [
    ["Vuelos", `${o.flight.air} · ${pax} ${pax === 1 ? "viajero" : "viajeros"}`, kind("vuelo")],
    [cruise ? "Crucero y cabina" : "Alojamiento", `${o.hotel.n.replace(/^.*·\s*/, "")} · ${n} noches`, kind("hotel", "crucero")],
    ["Traslados", cruise ? "Aeropuerto–puerto, ida y vuelta" : "Aeropuerto–hotel, ida y vuelta", kind("traslados")],
    ["Seguro de viaje", "Cobertura médica y de equipaje", kind("seguro")],
  ];
  const H = ({ children, note }: { children: string; note?: string }) => (
    <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-4 pb-2">
      <h3 className="font-semibold text-base" style={{ letterSpacing: "-.015em" }}>
        {children}
      </h3>
      {note && <span className="text-xs mut">{note}</span>}
    </div>
  );
  return (
    <section id="xdet" aria-label="Detalle del viaje">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2 className="ed text-xl">{cruise ? "Detalle de tu crucero" : "Detalle del viaje"}</h2>
        <span className="text-sm mut">
          {`Quito → ${d.n} · ${dm(out)} al ${dm(back)} de 2027 · `}
          <span className="tn">{n}</span>
          {" noches · "}
          <span className="tn">{pax}</span>
          {pax === 1 ? " viajero" : " viajeros"}
        </span>
      </div>
      <div className="x3d">
        <div className="flex flex-col gap-4 min-w-0">
          {cruise && (
            <div className="rounded-lg px-5 py-3.5 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm" style={{ background: "var(--color-sky)" }}>
              <span className="inline-flex items-center gap-2 font-semibold">
                <Ship size={16} />
                Royal Caribbean
              </span>
              {[
                ["Puerto de salida", "Miami"],
                ["Escalas", cruisePorts(o.h).join(" · ")],
                ["Duración", n + " noches"],
                ["A bordo", "Pensión completa"],
              ].map(([l, v]) => (
                <span key={l}>
                  <span className="block text-xs mut">{l}</span>
                  <span className="font-medium">{v}</span>
                </span>
              ))}
            </div>
          )}
          <div className="sf bd rounded-lg overflow-hidden">
            <H note="Precio por persona, ida y vuelta">Vuelos</H>
            <div className="grid gap-px text-sm" style={{ background: "#E5E7EB", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", borderTop: "1px solid #E5E7EB", borderBottom: "1px solid #E5E7EB" }}>
              {[
                ["Ida · " + dm(out), `UIO ${o.flight.hora} → ${d.c}`],
                ["Vuelta · " + dm(back), `${d.c} ${o.flight.esc ? "15:20" : "17:40"} → UIO`],
              ].map(([l, v]) => (
                <div key={l} className="sf px-5 py-3">
                  <div className="text-xs mut">{l}</div>
                  <div className="nm font-medium mt-0.5">{v}</div>
                  <div className="text-xs mut mt-0.5">{`${o.flight.air} · ${stops(o.flight.air, o.flight.esc)} · ${durTxt(o.flight.dur)}`}</div>
                </div>
              ))}
            </div>
            <div role="radiogroup" aria-label="Opciones de vuelo">
              {r.flights.map((f, i) => {
                const on = i === o.f;
                return (
                  <button key={i} role="radio" aria-checked={on} onClick={() => onFlight(i)} className={"w-full grid items-center gap-3 px-5 py-2.5 text-left text-sm " + (i ? "bt " : "") + (on ? "pks" : "hv")} style={{ gridTemplateColumns: "minmax(0,1fr) auto auto" }}>
                    <span className="min-w-0">
                      <span className="font-medium">{f.air}</span>
                      <span className="text-xs mut">{" · " + f.tag}</span>
                      <span className="block text-xs mut">{`Sale ${f.hora} · ${stops(f.air, f.esc)} · ${durTxt(f.dur)}`}</span>
                    </span>
                    <span className="text-xs mut tn">{delta(f.total - o.flight.total)}</span>
                    <span className="tn font-medium" style={{ minWidth: 64, textAlign: "right" }}>
                      {fmt(f.pp)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="sf bd rounded-lg overflow-hidden">
            <H note={cruise ? "Precio por noche, por cabina" : `Precio por noche · ${r.rooms} ${r.rooms === 1 ? "habitación" : "habitaciones"}`}>{cruise ? "Elige tu cabina" : "Alojamiento"}</H>
            <div className="grid gap-3 px-5 pb-5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))" }} role="radiogroup" aria-label={cruise ? "Cabinas" : "Alojamiento"}>
              {r.hotels.map((h, i) => {
                const on = i === o.h;
                return (
                  <button key={i} role="radio" aria-checked={on} onClick={() => onStay(i)} className="group text-left rounded-lg overflow-hidden flex flex-col sf" style={{ border: "1px solid " + (on ? "var(--color-pick)" : "#E5E7EB"), boxShadow: on ? "0 0 0 1px var(--color-pick)" : "none" }}>
                    <Photo photo={catalogPhoto(o.k, h.n)} />
                    <span className="p-3 flex flex-col gap-1 flex-1">
                      <span className="font-semibold text-sm">{cruise ? h.n.replace(/^.*·\s*/, "").replace(/^./, (c) => c.toUpperCase()) : h.n}</span>
                      <span className="text-xs mut">{`${h.st} estrellas · ${h.perk}`}</span>
                      <span className="flex items-end justify-between gap-2 mt-auto pt-2">
                        <span>
                          <span className="tn font-semibold">{fmt(h.pn)}</span>
                          <span className="text-xs mut">{" / noche"}</span>
                          <span className="block text-xs mut tn">{fmt(h.total) + " la estancia"}</span>
                        </span>
                        <span className={"text-xs rounded-full px-2 py-0.5 tn " + (on ? "" : "sb")} style={on ? { background: "var(--color-pick)", color: "#FFFFFF" } : undefined}>
                          {delta(h.total - o.hotel.total)}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="sf bd rounded-lg overflow-hidden">
            <H note={`${n + 1} días`}>{cruise ? "Itinerario del crucero" : "Itinerario día a día"}</H>
            <ol className="px-5 pb-4 flex flex-col">
              {steps.map(([w, t, s], i) => (
                <li key={i} className="galstep text-sm" style={{ gridTemplateColumns: "104px 11px minmax(0,1fr)" }}>
                  <span className="text-xs mut tn pt-0.5">{w}</span>
                  <span className="galstep-rail" data-last={i === steps.length - 1 ? "1" : "0"} />
                  <span className="pb-3">
                    <span className="font-medium">{t}</span>
                    {s && <span className="block text-xs mut">{s}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="sf bd rounded-lg overflow-hidden">
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
              <div>
                <H>Qué incluye</H>
                <ul className="px-5 pb-4 flex flex-col gap-1.5 text-sm">
                  {inc.map((x) => (
                    <li key={x} className="flex gap-2">
                      <Check size={15} style={{ color: "#10B981", flex: "none", marginTop: 2 }} />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <H>No incluye</H>
                <ul className="px-5 pb-4 flex flex-col gap-1.5 text-sm mut">
                  {exc.map((x) => (
                    <li key={x} className="flex gap-2">
                      <X size={15} style={{ flex: "none", marginTop: 2 }} />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {tours.length > 0 && (
              <div className="bt">
                <H note="Se añaden con tu Concierge · precio por persona">{cruise ? "Excursiones y extras opcionales" : "Experiencias opcionales"}</H>
                <ul className="px-5 pb-4 flex flex-col text-sm">
                  {tours.map(([t, dur, p], i) => (
                    <li key={t} className={"flex justify-between gap-3 py-2 " + (i ? "bt" : "")}>
                      <span>
                        {t}
                        <span className="text-xs mut">{" · " + dur}</span>
                      </span>
                      <span className="tn font-medium">{fmt(p)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <aside className="sf bd rounded-lg overflow-hidden">
          <H>Resumen de costos</H>
          <dl className="px-5 pb-3 flex flex-col text-sm">
            {rows.map(([l, s, v], i) => (
              <div key={l} className={"flex justify-between gap-3 py-2 " + (i ? "bt" : "")}>
                <dt>
                  {l}
                  <span className="block text-xs mut">{s}</span>
                </dt>
                <dd className="tn font-medium">{fmt(v)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-3 py-2 bt">
              <dt>Impuestos y tasas</dt>
              <dd className="text-xs mut">Incluidos</dd>
            </div>
          </dl>
          <div className="px-5 py-4 bt" style={{ background: "var(--color-sky)" }}>
            <div className="flex items-end justify-between gap-3">
              <span className="text-sm">Total del viaje</span>
              <span className="tn text-2xl font-semibold" style={{ color: "var(--color-brand)", letterSpacing: "-.02em" }}>
                {fmt(o.tot)}
              </span>
            </div>
            <div className="flex justify-between gap-3 text-xs mut mt-1">
              <span>Por persona</span>
              <span className="tn">{fmt(o.pp)}</span>
            </div>
          </div>
          <dl className="px-5 py-3 flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="mut">Reservas hoy con el 30%</dt>
              <dd className="tn font-medium">{fmt(Math.round(o.tot * 0.3))}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="mut">Saldo, 30 días antes de viajar</dt>
              <dd className="tn">{fmt(o.tot - Math.round(o.tot * 0.3))}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="mut">Cancelación gratuita</dt>
              <dd>
                {"hasta "}
                <span className="tn">{o.par.cancel}</span>
                {" días antes"}
              </dd>
            </div>
          </dl>
          <div className="px-5 pb-2 flex flex-wrap gap-1.5">
            {save > 0 && (
              <Status k="ok">
                {"Ahorras "}
                <span className="tn">{fmt(save)}</span>
                {" frente a portales públicos"}
              </Status>
            )}
            {o.over && <Status k="warn">Sobre tu tope</Status>}
          </div>
          <div className="px-5 pb-5 pt-2 flex flex-col gap-2">
            <button className="b1 justify-center" onClick={onArmar}>
              <MessageSquare size={14} />
              Continuar con Concierge IA
            </button>
            {EXPLORE[o.k].scene && on3D && (
              <button className="b2 bk justify-center" onClick={on3D}>
                <Cube size={14} />
                {cruise ? "Ver la cabina en 3D" : "Explorar en 3D"}
              </button>
            )}
            <p className="text-xs mut">Precios de ejemplo. La agencia confirma precio y disponibilidad antes de cobrar.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
