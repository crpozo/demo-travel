/* Importar PNR / Correo: el agente lee un PNR de aerolínea o una confirmación de hotel
   y crea el viaje en la cartera sin digitación. Los dos ejemplos son ilustrativos. */
import { useEffect, useRef, useState } from "react";
import type { BankTransaction, Client, Trip, TripStatusKey } from "@/types/agency";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Check, Mail, Plane, Sparkles, X, type IconType } from "@/components/ui/icons";
import { TripStatus } from "@/components/ui/primitives";
import { li, nextPnr } from "@/lib/agency";
import { fmt, sleep, uid } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";

interface Sample {
  id: "pnr" | "hotel";
  icon: IconType;
  kind: string;
  /** Cómo se nombra la fuente en "Actividad de agentes". */
  source: string;
  code: string;
  raw: string;
  fields: [label: string, value: string][];
  status: TripStatusKey;
  client: Client;
  trip: (pnr: string) => Trip;
  tx?: (pnr: string) => BankTransaction;
}

const newClient = (id: string, name: string, city: string, travelsWith: string, seller: string, source: string): Client => ({ id, name, city, kind: "web", points: 0, since: 2026, prefs: "Por conocer en el primer viaje", travelsWith, history: [], seller, source });

const SAMPLES: Sample[] = [
  {
    id: "pnr",
    icon: Plane,
    kind: "PNR de aerolínea",
    source: "el PNR de aerolínea",
    code: "K7QM2X",
    raw: [
      "RP/UIOEC0100/UIOEC0100        AA/SU  3DEC26/1412Z   K7QM2X",
      "  1.VELASCO/MARTIN MR   2.VELASCO/LUCIA MRS",
      "  3  IB6454 Y 14MAR 7 UIOMAD HK2  1825 1150+1",
      "  4  IB6453 Y 24MAR 3 MADUIO HK2  1205 1640",
      "  5 AP UIO 02 555 0142 - MARKETING VIP",
      "  6 TK OK03DEC/UIOEC0100",
      "  7 FA PAX 075-2401873311/ETIB/USD2180.00/03DEC26",
    ].join("\n"),
    fields: [
      ["Viajero", "Martín Velasco"],
      ["Acompaña", "Lucía Velasco"],
      ["Ruta", "UIO → MAD · ida y vuelta"],
      ["Fechas", "14 mar 27 – 24 mar 27"],
      ["Vuelos", "Iberia IB6454 / IB6453"],
      ["Importe", fmt(2180)],
    ],
    status: "ticketed",
    client: newClient("velasco", "Martín Velasco", "Quito", "Lucía Velasco", "andres", "PNR importado"),
    trip: (pnr) => ({ pnr, clientId: "velasco", origin: "UIO", destKey: "madrid", status: "ticketed", departs: "2027-03-14", pax: 2, seller: "andres", lineItems: [li("vuelo", "UIO → MAD · 2 pax · ida y vuelta", "Iberia", 1960, 2180)] }),
  },
  {
    id: "hotel",
    icon: Mail,
    kind: "Confirmación de hotel",
    source: "la confirmación de hotel",
    code: "FB-48213",
    raw: [
      "De: Reservas · Finch Bay Hotel",
      "Asunto: Confirmación de reserva FB-48213",
      "",
      "Estimada Sra. Valeria Paredes:",
      "Confirmamos su reserva en Finch Bay Hotel,",
      "Puerto Ayora (Santa Cruz, Galápagos).",
      "",
      "Entrada: 18 abr 2027 · Salida: 22 abr 2027 · 4 noches",
      "Huéspedes: 2 adultos · Habitación Garden View con desayuno",
      "Total: USD 1.520 · Abono recibido: USD 456 (30%)",
      "Cancelación sin costo hasta 30 días antes.",
    ].join("\n"),
    fields: [
      ["Viajero", "Valeria Paredes"],
      ["Destino", "Galápagos · Santa Cruz"],
      ["Hotel", "Finch Bay Hotel · Garden View"],
      ["Fechas", "18 abr 27 – 22 abr 27 · 4 noches"],
      ["Huéspedes", "2 adultos"],
      ["Importe", fmt(1520) + " · abono " + fmt(456)],
    ],
    status: "deposited",
    client: newClient("paredes", "Valeria Paredes", "Guayaquil", "1 acompañante", "daniela", "Correo importado"),
    trip: (pnr) => ({ pnr, clientId: "paredes", origin: "UIO", destKey: "galapagos", status: "deposited", departs: "2027-04-18", pax: 2, seller: "daniela", lineItems: [li("hotel", "Finch Bay Hotel · 4 noches · 1 hab.", "Finch Bay Hotel", 1290, 1520)] }),
    tx: (pnr) => ({ id: "t" + uid(), date: "Hoy", bank: "Produbanco", ref: "TRF 19007731", payer: "PAREDES VALERIA", amount: 456, status: "auto", conf: 97, pnr, why: "30% exacto de la confirmación FB-48213", sriStatus: "pendiente" }),
  },
];

type Phase = "idle" | "parsing" | "read";

interface Props {
  open: boolean;
  onClose: () => void;
  /** Se llama cuando el viaje ya está en la cartera. */
  onCreated: (pnr: string) => void;
}

export function ImportDrawer({ open, onClose, onCreated }: Props) {
  const { state: s, dispatch, toast } = useAgency();
  const [sel, setSel] = useState<Sample["id"]>("pnr");
  const [phase, setPhase] = useState<Phase>("idle");
  /** Viaje creado por cada ejemplo ya importado. */
  const [done, setDone] = useState<Partial<Record<Sample["id"], string>>>({});
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const ex = SAMPLES.find((x) => x.id === sel) || SAMPLES[0];
  const made = done[ex.id];
  const busy = phase !== "idle";
  const shown = busy || !!made;

  const run = async () => {
    if (busy || made) return;
    setPhase("parsing");
    await sleep(1100);
    if (!alive.current) return;
    setPhase("read");
    await sleep(750);
    if (!alive.current) return;
    const pnr = nextPnr(s);
    dispatch({ type: "TRIP_IMPORT", client: ex.client, trip: ex.trip(pnr), tx: ex.tx?.(pnr), source: ex.source, code: ex.code, fields: ex.fields.length });
    setDone((d) => ({ ...d, [ex.id]: pnr }));
    setPhase("idle");
    toast(`Viaje ${pnr} creado para ${ex.client.name}`);
    onCreated(pnr);
  };

  return (
    <SlideOverDrawer open={open} onClose={onClose} label="Importar PNR o correo" width={520}>
      <div className="px-5 py-4 bb flex items-start justify-between gap-3">
        <div>
          <div className="ed text-xl">Importar PNR / Correo</div>
          <div className="text-xs mut mt-0.5">El agente lee el texto y crea el viaje, sin digitar.</div>
        </div>
        <button onClick={onClose} aria-label="Cerrar" className="mut hv rounded-md p-1.5">
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto scr px-5 py-4 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Ejemplo a importar">
          {SAMPLES.map((x) => {
            const on = x.id === sel;
            return (
              <button
                key={x.id}
                role="radio"
                aria-checked={on}
                disabled={busy}
                onClick={() => setSel(x.id)}
                className={"rounded-lg p-3 text-left flex flex-col gap-2 " + (on ? "sb" : "sf hv")}
                style={{ border: "1px solid " + (on ? "#14140F" : "#D2D2C8"), transition: "border-color .2s, background-color .2s" }}
              >
                <span className="flex items-center justify-between">
                  <x.icon size={16} />
                  {done[x.id] && (
                    <span className="inline-flex items-center gap-1 text-xs" style={{ color: "#10B981" }}>
                      <Check size={12} />
                      <span className="nm">{done[x.id]}</span>
                    </span>
                  )}
                </span>
                <span>
                  <span className="text-sm font-semibold block">{x.kind}</span>
                  <span className="nm text-xs mut">{x.code}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div>
          <div className="lbl mb-1.5">Texto recibido</div>
          <pre className={"nm sb bd rounded-md p-3 overflow-x-auto scr" + (phase === "parsing" ? " shimloop" : "")} style={{ fontSize: 11.5, lineHeight: 1.6, whiteSpace: "pre", margin: 0 }}>
            {ex.raw}
          </pre>
        </div>
        {shown && (
          <div className="fi">
            <div className="flex items-center justify-between mb-1.5">
              <span className="lbl">{phase === "parsing" ? "Leyendo…" : "Datos detectados"}</span>
              {phase !== "parsing" && <TripStatus st={ex.status} />}
            </div>
            <dl className="bd rounded-md dv">
              {ex.fields.map(([l, v], i) => (
                <div key={l} className="grid items-center gap-3 px-3 py-2 text-sm" style={{ gridTemplateColumns: "92px minmax(0,1fr)" }}>
                  <dt className="mut text-xs">{l}</dt>
                  {phase === "parsing" ? (
                    <dd className="shimloop rounded" style={{ height: 12, width: 44 + ((i * 37) % 40) + "%", background: "#F2F2EC" }} />
                  ) : (
                    <dd className="font-medium shim tn">{v}</dd>
                  )}
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      <div className="px-5 py-3 bt flex items-center justify-between gap-3">
        <span className="text-xs mut">{made ? "Ya está en la cartera y en el mapa." : "Ejemplos ilustrativos."}</span>
        <button className="b1" disabled={busy || !!made} onClick={() => void run()} style={busy || made ? { opacity: 0.55 } : undefined}>
          {made ? <Check size={14} /> : <Sparkles size={14} />}
          {made ? "Importado" : busy ? "Procesando…" : "Procesar con IA"}
        </button>
      </div>
    </SlideOverDrawer>
  );
}
