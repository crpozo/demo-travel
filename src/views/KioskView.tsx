/* Kiosco UIO: tótem holográfico del aeropuerto (cabina iluminada tipo Proto / HoloBox).
   1) Reconoce a la pasajera (simulación o cámara real) y muestra su vuelo en vivo.
   2) La asistente atiende por voz o con 3 acciones rápidas y cobra en pantalla.
   3) Confirma con QR a WhatsApp. Todo cabe en el viewport, sin scroll. */
import { useEffect, useRef, useState } from "react";
import type { KioskSale } from "@/types/agency";
import { fmt, hhmm, uid } from "@/lib/format";
import { nextPnr } from "@/lib/agency";
import { useAgency } from "@/store/useAgencyStore";
import { ArrowRight, Check, Monitor, Plane } from "@/components/ui/icons";
import { Dot, MetricStrip, Status, TripStatus } from "@/components/ui/primitives";
import { Seg } from "@/components/ui/SegmentedControl";
import { SplitFlap } from "@/components/ui/SplitFlapText";
import { FLIGHTS, FLIGHT_KEYS, PASSENGER, SERVICES, type FlightKey, type KioskService } from "./kiosk/data";
import { Assistant, Equalizer, FaceMesh } from "./kiosk/Holo";
import { QR } from "./kiosk/QR";

type Phase = "idle" | "scan" | "ready" | "done";

/* Web Speech API (opcional; no está en los tipos DOM de TypeScript). */
interface SpeechRec {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecCtor = new () => SpeechRec;
const speechCtor = (): SpeechRecCtor | null => {
  const w = window as unknown as { SpeechRecognition?: SpeechRecCtor; webkitSpeechRecognition?: SpeechRecCtor };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};

const quitoTime = (): string => {
  try {
    return new Intl.DateTimeFormat("es-EC", { timeZone: "America/Guayaquil", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
  } catch {
    return hhmm();
  }
};

const code = () => "VIP-" + Math.random().toString(36).slice(2, 6).toUpperCase();

export function KioskView() {
  const { state: s, dispatch, toast, go, setFocus } = useAgency();
  const [fk, setFk] = useState<FlightKey>("delayed");
  const [phase, setPhase] = useState<Phase>("idle");
  const [cam, setCam] = useState(false);
  const [talk, setTalk] = useState(false);
  const [listening, setListening] = useState(false);
  const [line, setLine] = useState("Acércate a la pantalla y te reconozco en un segundo.");
  const [sale, setSale] = useState<KioskSale | null>(null);
  const [clock, setClock] = useState<string>(quitoTime);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<SpeechRec | null>(null);
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const stopCam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCam(false);
  };
  useEffect(() => {
    const i = setInterval(() => setClock(quitoTime()), 15000);
    const ts = timers.current;
    return () => {
      clearInterval(i);
      ts.forEach(clearTimeout);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      recRef.current?.stop();
    };
  }, []);

  const F = FLIGHTS[fk];
  /** La asistente "habla": ecualizador activo mientras dura la frase. */
  const say = (t: string) => {
    setLine(t);
    setTalk(true);
    later(() => setTalk(false), Math.min(3200, 900 + t.length * 30));
  };

  const pickFlight = (k: FlightKey) => {
    setFk(k);
    if (phase === "ready") say(FLIGHTS[k].say);
  };

  const identify = () => {
    dispatch({ type: "KIOSK_FACE", clientId: PASSENGER.id, name: PASSENGER.name });
    stopCam();
    setPhase("ready");
    say(`Hola, ${PASSENGER.name.split(" ")[0]}. ${F.say}`);
  };
  const scan = () => {
    setPhase("scan");
    setLine("Escaneando…");
    later(identify, 1200);
  };
  const scanWithCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast("Este navegador no permite usar la cámara; usamos la simulación.", "warn");
      scan();
      return;
    }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      streamRef.current = st;
      setCam(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = st;
          void videoRef.current.play().catch(() => undefined);
        }
      });
      later(scan, 600);
    } catch {
      toast("No se pudo abrir la cámara; usamos la simulación.", "warn");
      scan();
    }
  };

  const buy = (sv: KioskService, via: KioskSale["via"]) => {
    const x: KioskSale = { id: "ks" + uid(), ts: quitoTime(), clientId: PASSENGER.id, name: PASSENGER.name, item: sv.item, amount: sv.amount, via, code: code() };
    const trip = sv.dest ? { pnr: nextPnr(s), clientId: PASSENGER.id, origin: "UIO", destKey: sv.dest, status: "lead" as const, departs: null, pax: 2, seller: "gabriela" } : undefined;
    dispatch({ type: "KIOSK_SALE", sale: x, trip: trip && { ...trip, lineItems: [] } });
    setSale(x);
    setPhase("done");
    say(sv.done);
    toast(sv.amount ? `${sv.item} cobrado a ${PASSENGER.name}: ${fmt(sv.amount)} con Enlace de pago seguro.` : `Cotización creada para ${PASSENGER.name}${trip ? " con " + trip.pnr : ""}.`);
  };

  const listen = () => {
    const C = speechCtor();
    if (!C) {
      toast("La voz no está disponible en este navegador; usa las acciones rápidas.", "warn");
      return;
    }
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const r = new C();
    r.lang = "es-EC";
    r.interimResults = false;
    r.onresult = (e) => {
      const t = e.results[0]?.[0]?.transcript || "";
      const sv = SERVICES.find((x) => x.re.test(t));
      if (sv) buy(sv, "voz");
      else say(`Escuché “${t}”. Puedo darte la Sala VIP, cambiarte a ventana o cotizarte un crucero.`);
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recRef.current = r;
    setListening(true);
    setLine("Te escucho…");
    r.start();
  };

  const reset = () => {
    stopCam();
    setPhase("idle");
    setSale(null);
    setLine("Acércate a la pantalla y te reconozco en un segundo.");
  };

  /* ---------- panel de control ---------- */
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

  const flightBlock = (
    <div className="px-3.5 py-2.5 bb shrink-0">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs mut">
          <Plane size={12} />
          <SplitFlap text={PASSENGER.code} className="nm ink" />
        </span>
        <Status k={F.st}>{F.status}</Status>
      </div>
      <div className="flex items-baseline justify-between mt-1">
        <SplitFlap text={PASSENGER.route} className="nm text-xl" style={{ letterSpacing: "-.02em" }} />
        <SplitFlap text={F.departs} className="nm text-lg" />
      </div>
      <dl className="grid grid-cols-3 mt-1.5 text-xs">
        {[
          ["Puerta", F.gate],
          ["Embarque", F.boarding],
          ["Asiento", sale?.item.startsWith("Asiento") ? "7A" : PASSENGER.seat],
        ].map(([l, v]) => (
          <div key={l}>
            <dt className="mut">{l}</dt>
            <dd className="nm ink font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-1.5 inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 inkbg">
        <Dot k={F.st} size={5} />
        <SplitFlap text={F.board} className="nm" style={{ fontSize: 10.5, letterSpacing: ".06em" }} />
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100vh-48px)] overflow-hidden grid sf" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(300px,360px)" }}>
      {/* ---------- Tótem ---------- */}
      <div className="min-h-0 h-full flex items-center justify-center p-4">
        <div className="totem">
          <div className="totem-scr">
            <div className="px-3.5 py-2 flex items-center justify-between inkbg shrink-0">
              <div className="min-w-0">
                <div className="text-[10.5px]" style={{ color: "#B4B4AA" }}>
                  Aeropuerto Mariscal Sucre
                </div>
                <div className="text-xs font-semibold truncate">UIO · Salidas internacionales</div>
              </div>
              <div className="nm text-base">{clock}</div>
            </div>

            {/* Cabina iluminada con la asistente */}
            <div className="holo">
              {!cam && <Assistant />}
              {cam && <video ref={videoRef} muted playsInline />}
              {phase === "scan" && <FaceMesh cover={cam} />}
              <div className="absolute left-0 right-0 bottom-0 z-[3] px-3 pb-2 pt-6 flex items-end gap-2" style={{ background: "linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.92) 45%)" }}>
                <Equalizer on={talk || listening || phase === "scan"} listening={listening} />
                <p className="text-xs ink leading-snug flex-1" role="status" aria-live="polite">
                  {line}
                </p>
              </div>
              {phase === "ready" || phase === "done" ? (
                <div className="absolute left-3 top-3 z-[3] rounded-full px-2.5 py-1 text-xs font-medium sf inline-flex items-center gap-1.5" style={{ boxShadow: "0 1px 2px rgba(20,20,15,.14)" }}>
                  <Check size={12} />
                  {"Hola "}
                  {PASSENGER.name}
                  {" · "}
                  {PASSENGER.tier}
                </div>
              ) : null}
            </div>

            {phase === "idle" || phase === "scan" ? (
              <div className="px-3.5 py-3 flex flex-col gap-2 shrink-0">
                <div className="text-sm font-semibold" style={{ letterSpacing: "-.015em" }}>
                  Tu vuelo, tu sala y tu próximo viaje en un solo lugar
                </div>
                <p className="text-xs mut">Te reconocemos al acercarte y te mostramos tu puerta, tu embarque y lo que puedes resolver aquí.</p>
                <button className="b1 justify-center py-2.5" onClick={scan} disabled={phase === "scan"}>
                  {phase === "scan" ? "Reconociendo…" : "Simular acercamiento / Escaneo facial"}
                </button>
                <button className="text-xs mut hv rounded py-1 inline-flex items-center justify-center gap-1.5" onClick={() => void scanWithCamera()} disabled={phase === "scan"}>
                  <Monitor size={12} />
                  Usar la cámara de este equipo
                </button>
              </div>
            ) : (
              <>
                {flightBlock}
                {phase === "ready" && (
                  <div className="px-3.5 py-2.5 flex flex-col gap-1.5 shrink-0">
                    <div className="flex items-center justify-between">
                      <span className="lbl">Dime qué necesitas o toca una opción</span>
                      <button className={"text-xs font-medium rounded-full px-2 py-0.5 bd " + (listening ? "inkbg" : "sf hv")} onClick={listen} aria-pressed={listening}>
                        {listening ? "Escuchando…" : "Hablar"}
                      </button>
                    </div>
                    {SERVICES.map((sv) => (
                      <button key={sv.id} className={"flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm text-left " + (sv.id === F.pick ? "inkbg" : "bd sf hv")} onClick={() => buy(sv, "pantalla")}>
                        <span className="truncate">
                          {"“"}
                          {sv.label}
                          {"”"}
                        </span>
                        <span className="nm text-xs shrink-0">{sv.amount ? fmt(sv.amount) : "Sin costo"}</span>
                      </button>
                    ))}
                  </div>
                )}
                {phase === "done" && sale && (
                  <div className="px-3.5 py-2.5 flex items-center gap-3 shrink-0">
                    <div className="bd rounded-md sf shrink-0 p-1">
                      <QR seed={sale.code} size={70} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Status k="ok">{sale.amount ? "Pago confirmado" : "Cotización enviada"}</Status>
                      <div className="text-sm font-semibold truncate mt-0.5">{sale.item}</div>
                      <div className="text-xs mut">
                        <span className="nm ink">{sale.code}</span>
                        {sale.amount ? (
                          <>
                            {" · "}
                            <span className="nm">{fmt(sale.amount)}</span>
                          </>
                        ) : null}
                        {" · escanea para WhatsApp"}
                      </div>
                      <div className="flex gap-3 mt-1">
                        <button className="lnk text-xs font-medium" onClick={() => setPhase("ready")}>
                          Otra compra
                        </button>
                        <button className="lnk text-xs font-medium" onClick={reset}>
                          Siguiente pasajero
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="totem-base">
            <span />
          </div>
        </div>
      </div>

      {/* ---------- Panel de control de la demo ---------- */}
      <aside className="bl min-h-0 flex flex-col">
        <div className="px-5 py-3 bb flex flex-col gap-2 shrink-0">
          <span className="lbl">Estado del vuelo</span>
          <Seg value={fk} onChange={pickFlight} options={FLIGHT_KEYS.map((k) => [k, FLIGHTS[k].tab] as const)} ariaLabel="Estado del vuelo" buttonStyle={{ padding: "5px 9px" }} />
        </div>
        <div className="shrink-0 kpi2">
          <MetricStrip
            items={[
              { n: s.stats.personas, l: "Pasajeros reconocidos" },
              { n: paid.reduce((a, x) => a + x.amount, 0), f: fmt, l: "Vendido en el tótem" },
              { n: paid.length, l: "Compras en pantalla" },
              { n: leads.length + quotes.length, l: "Leads y cotizaciones" },
            ]}
          />
        </div>
        <div className="px-5 py-3 bb shrink-0">
          <h2 className="text-sm font-semibold">Leads y ventas del kiosco</h2>
        </div>
        <ul className="dv flex-1 min-h-0 overflow-y-auto scr">
          {rows.map((r) => (
            <li key={r.k} className="fi px-5 py-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="font-semibold truncate">{r.name}</span>
                <span className="nm text-xs mut">{r.ts}</span>
              </div>
              <div className="flex justify-between items-center gap-3 mt-0.5">
                <span className="mut text-xs truncate">{r.what}</span>
                {r.right}
              </div>
              <button
                className="lnk text-xs font-medium mt-1 inline-flex items-center gap-1"
                onClick={() => {
                  setFocus(r.clientId);
                  go("concierge");
                }}
              >
                {"Atender en Concierge "}
                <ArrowRight size={12} />
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
