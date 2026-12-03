/* Kiosco UIO: pantalla vertical de salidas que ofrece algo útil según el vuelo y pasa la conversación a WhatsApp con un QR. */
import { useEffect, useState, type FormEvent } from "react";
import type { DestKey } from "@/types/agency";
import { DEST } from "@/data/seed";
import { hhmm, pct1, uid } from "@/lib/format";
import { nextPnr, route } from "@/lib/agency";
import { useAgency } from "@/store/useAgencyStore";
import { ArrowRight, Send } from "@/components/ui/icons";
import { Dot, MetricStrip, Status, TripStatus } from "@/components/ui/primitives";
import { SegPill } from "@/components/ui/SegmentedControl";
import { SplitFlap } from "@/components/ui/SplitFlapText";
import { FLIGHTS, FLIGHT_KEYS, SCAN_NAMES, type FlightKey } from "./kiosk/data";
import { QR } from "./kiosk/QR";

type KioskMode = "idle" | "form" | "done";

interface LeadForm {
  n: string;
  tel: string;
  d: DestKey;
}

interface LeadDone {
  code: string;
  pnr: string;
  n: string;
}

const SELLERS = ["esteban", "andres", "luis"] as const;

const STAND_STEPS = [
  "Pantalla vertical de 75 pulgadas conectada al estado de vuelos del aeropuerto.",
  "La oferta cambia según el vuelo: a tiempo, demorado o con conexión ajustada.",
  "El QR abre WhatsApp con el vuelo y el beneficio ya cargados; el asesor no pide datos dos veces.",
  "Cada escaneo crea cliente y viaje en el ERP para medir cuántos terminan en venta.",
];

const quitoTime = (): string => {
  try {
    return new Intl.DateTimeFormat("es-EC", { timeZone: "America/Guayaquil", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
  } catch {
    return hhmm();
  }
};

export function KioskView() {
  const { state: s, dispatch, toast, go, setFocus } = useAgency();
  const [fk, setFk] = useState<FlightKey>("delayed");
  const [mode, setMode] = useState<KioskMode>("idle");
  const [form, setForm] = useState<LeadForm>({ n: "", tel: "", d: "grecia" });
  const [done, setDone] = useState<LeadDone | null>(null);
  const [clock, setClock] = useState<string>(quitoTime);
  useEffect(() => {
    const i = setInterval(() => setClock(quitoTime()), 15000);
    return () => clearInterval(i);
  }, []);

  const F = FLIGHTS[fk];
  const pickFlight = (k: FlightKey) => {
    setFk(k);
    setMode("idle");
    setDone(null);
    setForm((f) => ({ ...f, d: FLIGHTS[k].destKey }));
  };
  const scan = () => {
    const [n, tel] = SCAN_NAMES[s.clients.filter((c) => c.source === "Kiosco UIO").length % SCAN_NAMES.length];
    dispatch({ type: "STAT", k: "juegos" });
    setForm({ n, tel, d: F.destKey });
    setMode("form");
  };
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = form.n.trim() || "Viajero",
      code = "VIP-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
      id = "c" + uid(),
      pnr = nextPnr(s);
    const seller = SELLERS[s.clients.filter((c) => c.kind === "lead").length % 3];
    dispatch({
      type: "LEAD_CAPTURE",
      client: {
        id,
        name: n,
        city: "Quito",
        kind: "lead",
        points: 0,
        since: 2026,
        prefs: "Interés en " + DEST[form.d].n,
        travelsWith: "Por definir",
        history: [],
        seller,
        source: "Kiosco UIO",
        prize: F.offer.benefit,
        prizeCode: code,
        phone: form.tel,
        flight: F.code + " " + F.route,
        createdAt: hhmm(),
      },
      trip: { pnr, clientId: id, origin: "UIO", destKey: form.d, status: "lead", departs: null, pax: 2, seller, lineItems: [] },
    });
    setDone({ code, pnr, n });
    setMode("done");
    toast(`Lead ${n} creado con ${pnr}: visible en Mapa, Concierge y Actividad de agentes.`);
  }

  const leads = s.clients.filter((c) => c.source === "Kiosco UIO"),
    scans = s.stats.juegos,
    quoted = leads.filter((l) => {
      const t = s.trips.find((x) => x.clientId === l.id);
      return t && t.status !== "lead";
    }).length;

  return (
    <div className="flex flex-col">
      {/* La pantalla del kiosco va primero; las métricas quedan debajo. */}
      <div className="order-last bt">
      <MetricStrip
        items={[
          { n: s.stats.personas, l: "Viajeros frente a la pantalla" },
          { n: scans, l: "Escaneos de QR" },
          { n: leads.length, l: "Leads creados" },
          { n: scans ? (leads.length / scans) * 100 : 0, f: pct1, l: "Escaneo → lead" },
        ]}
      />
      </div>
      <div className="g2">
        <div className="px-6 py-5 md:px-8 flex flex-col items-center gap-4 cv">
          <div className="w-full flex flex-wrap items-center justify-between gap-3" style={{ maxWidth: 420 }}>
            <span className="lbl">Estado del vuelo para la demo</span>
            <div className="seg" role="group" aria-label="Estado del vuelo">
              <SegPill />
              {FLIGHT_KEYS.map((k) => (
                <button key={k} aria-pressed={fk === k} onClick={() => pickFlight(k)}>
                  {FLIGHTS[k].tab}
                </button>
              ))}
            </div>
          </div>
          <div className="w-full" style={{ maxWidth: 380 }}>
            <div className="flex flex-col overflow-hidden" style={{ aspectRatio: "9 / 16", background: "#FFFFFF", border: "10px solid #14140F", borderRadius: 22 }}>
              <div className="px-5 py-3 flex items-center justify-between inkbg" style={{ borderRadius: 0 }}>
                <div>
                  <div className="text-xs" style={{ opacity: 0.7 }}>
                    Mariscal Sucre · Quito
                  </div>
                  <div className="text-sm font-semibold">Terminal internacional · Salidas</div>
                </div>
                <div className="text-right">
                  <div className="nm text-xl">{clock}</div>
                  <div className="text-xs" style={{ opacity: 0.7 }}>
                    Hora de Quito
                  </div>
                </div>
              </div>
              <div className="px-5 py-4 bb">
                <div className="flex items-center justify-between">
                  <SplitFlap text={F.code} className="nm text-sm" />
                  <Status k={F.st}>{F.status}</Status>
                </div>
                <div className="flex items-baseline justify-between mt-2">
                  <SplitFlap text={F.route} className="nm text-2xl" style={{ letterSpacing: "-.02em" }} />
                  <SplitFlap text={F.time} className="nm text-lg" />
                </div>
                <div className="mt-2 inline-flex items-center gap-2 rounded px-2 py-1 inkbg">
                  <Dot k={F.st} size={6} />
                  <SplitFlap text={F.board} className="nm text-xs" style={{ letterSpacing: ".06em" }} />
                </div>
                <div className="flex justify-between text-xs mut mt-1">
                  <span>{F.gate}</span>
                  <span>{F.note}</span>
                </div>
              </div>
              {mode === "idle" && (
                <div key={fk} className="fi flex-1 flex flex-col px-5 py-4 gap-4">
                  <div className="bd rounded-lg p-4 sb">
                    <div className="lbl">{F.offer.kind}</div>
                    <div className="text-lg font-semibold mt-1" style={{ letterSpacing: "-.02em", lineHeight: 1.2 }}>
                      {F.offer.title}
                    </div>
                    <p className="text-sm mut mt-1.5">{F.offer.body}</p>
                    <div className="text-sm font-medium mt-2">{F.offer.price}</div>
                  </div>
                  <div className="flex items-center gap-4 mt-auto">
                    <div className="bd rounded-md sf shrink-0 flex items-center justify-center" style={{ width: 120, height: 120, padding: 6 }}>
                      <QR seed={fk + F.code} size={106} />
                    </div>
                    <div className="text-sm flex-1 min-w-0">
                      <div className="font-semibold">Escanea y sigue por WhatsApp</div>
                      <p className="mut text-xs mt-1">Un asesor de Marketing VIP te responde con tu caso y tu vuelo ya cargados.</p>
                      <p className="mut text-xs mt-2">QR ilustrativo de la demo.</p>
                    </div>
                  </div>
                  <button className="b1 justify-center py-3 text-sm" onClick={scan}>
                    Simular escaneo de viajero
                  </button>
                </div>
              )}
              {mode === "form" && (
                <form onSubmit={submit} className="fi flex-1 flex flex-col px-5 py-4 gap-2.5">
                  <div className="lbl">Escaneo recibido · confirma los datos</div>
                  <label className="text-xs mut">
                    Nombre
                    <input className="inp mt-1" required value={form.n} onChange={(e) => setForm({ ...form, n: e.target.value })} />
                  </label>
                  <label className="text-xs mut">
                    WhatsApp
                    <input className="inp mt-1 nm" required type="tel" value={form.tel} onChange={(e) => setForm({ ...form, tel: e.target.value })} />
                  </label>
                  <label className="text-xs mut">
                    Destino de interés
                    <select className="inp mt-1" value={form.d} onChange={(e) => setForm({ ...form, d: e.target.value })}>
                      {Object.entries(DEST).map(([k, d]) => (
                        <option key={k} value={k}>
                          {d.n}
                          {" · "}
                          {d.c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="text-xs mut">
                    {"Beneficio: "}
                    <span className="ink font-medium">{F.offer.benefit}</span>
                  </div>
                  <div className="mt-auto flex gap-2">
                    <button className="b1 flex-1 justify-center py-3" type="submit">
                      <Send size={14} />
                      Enviar a WhatsApp
                    </button>
                    <button className="b2" type="button" onClick={() => setMode("idle")}>
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
              {mode === "done" && done && (
                <div className="fi flex-1 flex flex-col px-5 py-5 gap-3">
                  <Status k="ok">Conversación abierta en WhatsApp</Status>
                  <div className="text-xl font-semibold" style={{ letterSpacing: "-.02em" }}>
                    {"Listo, "}
                    {done.n.split(" ")[0]}.
                  </div>
                  <p className="text-sm mut">
                    {"Te escribimos al número registrado con tu código y el detalle de "}
                    {F.offer.benefit.toLowerCase()}.
                  </p>
                  <div className="bd rounded-md px-4 py-3 sb">
                    <div className="text-xs mut">Código</div>
                    <div className="nm text-2xl">{done.code}</div>
                    <div className="text-xs mut mt-1">
                      {"Viaje "}
                      <span className="nm ink">{done.pnr}</span>
                      {" creado en estado lead"}
                    </div>
                  </div>
                  <button
                    className="b2 justify-center py-3 mt-auto"
                    onClick={() => {
                      setMode("idle");
                      setDone(null);
                    }}
                  >
                    Siguiente viajero
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <aside className="sf">
          <div className="px-5 py-3 bb">
            <h2 className="text-sm font-semibold">Leads del kiosco</h2>
            <p className="text-xs mut">
              <span className="tn">{quoted}</span>
              {" de "}
              <span className="tn">{leads.length}</span>
              {" ya cotizados"}
            </p>
          </div>
          <ul className="dv bb">
            {leads.map((l) => {
              const t = s.trips.find((x) => x.clientId === l.id);
              // Cada lead del kiosco nace con su viaje (LEAD_CAPTURE crea ambos).
              if (!t) return null;
              return (
                <li key={l.id} className="fi px-5 py-2.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="font-semibold">{l.name}</span>
                    <span className="nm text-xs mut">{l.createdAt}</span>
                  </div>
                  <div className="flex justify-between gap-3 mt-0.5">
                    <span className="mut text-xs">
                      {l.prize}
                      {" · "}
                      <span className="nm">{t.pnr}</span> <span className="nm">{route(t)}</span>
                    </span>
                    <TripStatus st={t.status} />
                  </div>
                  <button
                    className="lnk text-xs font-medium mt-1 inline-flex items-center gap-1"
                    onClick={() => {
                      setFocus(l.id);
                      go("concierge");
                    }}
                  >
                    {"Atender en Concierge "}
                    <ArrowRight size={12} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="px-5 py-3 bb">
            <h2 className="text-sm font-semibold">Cómo funcionaría en el stand</h2>
          </div>
          <ol className="px-5 py-3 flex flex-col gap-2.5 text-sm">
            {STAND_STEPS.map((t, i) => (
              <li key={i} className="grid grid-cols-12 gap-2">
                <span className="col-span-1 tn text-xs mut pt-0.5">{i + 1}</span>
                <span className="col-span-11">{t}</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
