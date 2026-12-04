import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DEST } from "@/data/seed";
import { durTxt, fmt } from "@/lib/format";
import { ChevronDown, Cube, Hourglass, MessageSquare, TrendingDown } from "@/components/ui/icons";
import { ITEM, SPRING_SOFT } from "@/components/ui/motion";
import { Status } from "@/components/ui/primitives";
import { Photo } from "@/components/ui/Photo";
import { catalogPhoto, hasCurated, usePexelsPhoto } from "@/services/pexels";
import { EXPLORE, type ExplorePkg } from "./catalog";

/** Señal proactiva de la tarjeta (solo en algunas opciones): bajada de precio o poca disponibilidad. */
function signal(o: ExplorePkg): { kind: "drop" | "scarce"; text: string } | null {
  const txt = o.hotel.n + " " + o.hotel.perk;
  if (o.k === "crucero" && /balc/i.test(txt)) return { kind: "scarce", text: "Últimas 2 suites con balcón" };
  if (o.hotel.parity === "undercut" || DEST[o.k].trend === "baja") return { kind: "drop", text: `Bajó ${fmt(Math.max(40, Math.round((o.tot * 0.028) / 2) * 2))} esta semana` };
  if (/villa|yate/i.test(txt)) return { kind: "scarce", text: /yate/i.test(txt) ? "Quedan 3 cabinas en esta salida" : "Últimas 2 villas en estas fechas" };
  return null;
}

type AskId = "ninos" | "traslado" | "cambios";
const ASKS: [AskId, string][] = [
  ["ninos", "¿Es ideal para niños?"],
  ["traslado", "¿Incluye traslado desde el aeropuerto?"],
  ["cambios", "¿Qué pasa si llueve o cambia mi vuelo?"],
];

/** Respuesta inmediata con los datos reales del paquete. */
function answer(id: AskId, o: ExplorePkg): string {
  const cruise = o.k === "crucero",
    txt = o.hotel.n + " " + o.hotel.perk,
    kids = /niñ|famil|parque|club|cocina/i.test(txt);
  if (id === "ninos") {
    const alt = DEST[o.k].hot.find((h) => /niñ|famil|parque|club/i.test(h[0] + " " + h[3]) && h[0] !== o.hotel.n);
    const who = o.r.ni ? `Viajan ${o.r.ni} niño${o.r.ni > 1 ? "s" : ""}: ` : "";
    if (cruise) return `${who}Sí. El barco tiene club infantil por edades, piscina familiar y menú para niños; ${o.hotel.n} permite cabinas comunicadas.`;
    if (kids) return `${who}Sí. ${o.hotel.n} es de ${o.hotel.st} estrellas y destaca por: ${o.hotel.perk.toLowerCase()}. Vuelo ${o.flight.esc ? "con " + o.flight.esc + " escala" : "directo"} de ${durTxt(o.flight.dur)}, llevadero para los pequeños.`;
    return `${who}Está pensado más para adultos y parejas (${o.hotel.perk.toLowerCase()}).${alt ? ` Para ir con niños te conviene ${alt[0]}: ${alt[3].toLowerCase()}.` : ""}`;
  }
  if (id === "traslado") {
    const t = o.items.find((l) => l.kind === "traslados");
    if (!t) return `Este paquete no lleva traslado; tu asesor lo añade al armar la reserva.`;
    return `Sí. ${cruise ? "Traslado aeropuerto–puerto de ida y vuelta" : "Traslado aeropuerto–hotel de ida y vuelta"} con ${t.supplier}, ya incluido en el total (${fmt(t.sellPrice)} para ${o.r.ad + o.r.ni} viajeros).`;
  }
  const seg = o.items.find((l) => l.kind === "seguro");
  return `Puedes cancelar gratis hasta ${o.par.cancel} días antes. Si ${o.flight.air} cambia tu vuelo, tu asesor te reubica sin costo${seg ? ` y el seguro de ${seg.supplier} cubre la noche extra` : ""}. ${o.r.mes} ${o.inSeason ? "es la mejor época: poca lluvia" : "puede traer lluvias por la tarde"}${cruise ? "; el barco ajusta escalas si hay mal tiempo." : "; las actividades al aire libre se reprograman sin recargo."}`;
}

interface Props {
  o: ExplorePkg;
  /** Marcada para comparar. */
  on: boolean;
  /** Ya hay 3 marcadas y esta no es una de ellas. */
  compareDisabled: boolean;
  onToggle: () => void;
  /** Abre el detalle del viaje con esta opción elegida. */
  onDetail: () => void;
  onArmar: () => void;
  on3D: () => void;
}

/** Tarjeta de una opción de viaje en los resultados. */
export function ResultCard({ o, on, compareDisabled, onToggle, onDetail, onArmar, on3D }: Props) {
  const save = o.par.ota - o.par.mv;
  const sig = signal(o);
  const [open, setOpen] = useState(false);
  const [ask, setAsk] = useState<AskId | null>(null);
  const cruise = o.k === "crucero";
  const photo = usePexelsPhoto(DEST[o.k].n + " " + o.hotel.n, catalogPhoto(o.k, o.hotel.n), hasCurated(o.k));
  return (
    <motion.article variants={ITEM} style={{ boxShadow: on ? "0 0 0 1px #14140F" : "none" }} className="group sf bd rounded-lg overflow-hidden flex flex-col">
      <Photo photo={photo}>
        {sig && (
          <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium" style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(20,20,15,.12)", color: sig.kind === "drop" ? "#0B7A55" : "#8A5A00" }}>
            {sig.kind === "drop" ? <TrendingDown size={12} /> : <Hourglass size={12} />}
            {sig.text}
          </div>
        )}
      </Photo>
      <div className="p-4 flex flex-col gap-3 flex-1">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs mut">
            {DEST[o.k].n}
            {" · "}
            {o.r.mes}
          </div>
          <h3 className="font-semibold text-base mt-0.5" style={{ letterSpacing: "-.015em" }}>
            {o.hotel.n}
          </h3>
          <div className="text-xs mut">{o.hotel.perk}</div>
        </div>
        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer whitespace-nowrap">
          <input type="checkbox" checked={on} disabled={compareDisabled} onChange={onToggle} style={{ accentColor: "#14140F" }} />
          Comparar
        </label>
      </div>
      <ul className="text-xs flex flex-col gap-1">
        <li className="flex justify-between gap-2">
          <span className="mut">Vuelo</span>
          <span>
            {o.flight.air}
            {" · "}
            {o.flight.esc ? o.flight.esc + " escala" : "directo"}
            {" · "}
            <span className="tn">{durTxt(o.flight.dur)}</span>
          </span>
        </li>
        <li className="flex justify-between gap-2">
          <span className="mut">Estancia</span>
          <span>
            <span className="tn">{o.r.noches}</span>
            {" noches · traslados y seguro"}
          </span>
        </li>
        <li className="flex justify-between gap-2">
          <span className="mut">Cancelación gratuita</span>
          <span>
            {"hasta "}
            <span className="tn">{o.par.cancel}</span>
            {" días antes"}
          </span>
        </li>
      </ul>
      <div className="flex items-end justify-between gap-2 bt pt-3 mt-auto">
        <div>
          <div className="text-xl font-semibold tn" style={{ letterSpacing: "-.02em" }}>
            {fmt(o.pp)}
          </div>
          <div className="text-xs mut">
            {"por persona · "}
            <span className="tn">{fmt(o.tot)}</span>
            {" total"}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {save > 0 && (
            <Status k="ok">
              {"Ahorras "}
              <span className="tn">{fmt(save)}</span>
            </Status>
          )}
          {o.over && <Status k="warn">Sobre tu tope</Status>}
        </div>
      </div>
      <div className="bt pt-2 -mb-1">
        <button className="w-full flex items-center justify-between gap-2 text-sm font-medium py-1 hv rounded" aria-expanded={open} onClick={() => setOpen((x) => !x)}>
          {cruise || /yate/i.test(o.hotel.n) ? "Preguntar sobre este crucero" : "Preguntar sobre esta propiedad"}
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={SPRING_SOFT} className="mut inline-flex">
            <ChevronDown size={15} />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div key="ask" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SPRING_SOFT} style={{ overflow: "hidden" }}>
              <div className="flex flex-col gap-1.5 pt-2 pb-1">
                {ASKS.map(([id, q]) => (
                  <button key={id} aria-pressed={ask === id} onClick={() => setAsk(id)} className={"text-left text-xs rounded-md px-2.5 py-1.5 bd " + (ask === id ? "sb font-medium" : "sf hv")}>
                    {q}
                  </button>
                ))}
                <AnimatePresence mode="wait" initial={false}>
                  {ask && (
                    <motion.p key={ask} role="status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="text-xs mt-1 rounded-md px-2.5 py-2 sb" style={{ lineHeight: 1.5 }}>
                      {answer(ask, o)}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="b1 flex-1 justify-center" onClick={onDetail}>
          Ver detalle y costos
        </button>
        <button className="b2" onClick={onArmar} aria-label="Armar con Concierge IA" title="Armar con Concierge IA">
          <MessageSquare size={14} />
        </button>
        {EXPLORE[o.k].scene && (
          <button className="b2" onClick={on3D}>
            <Cube size={14} />
            Explorar en 3D
          </button>
        )}
      </div>
      </div>
    </motion.article>
  );
}
