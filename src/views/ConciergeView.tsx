/* Concierge IA: chat con el viajero, propuesta editable y reserva con aprobación del asesor. */
import { useEffect, useRef, useState, type KeyboardEvent, type SetStateAction } from "react";
import { AnimatePresence } from "framer-motion";
import { CornerDownLeft, Send } from "@/components/ui/icons";
import { Status } from "@/components/ui/primitives";
import { DEST } from "@/data/seed";
import { buildItems, clientOf, isQuote, nextPnr, parseQuery, searchTrip, sellerName, sum, tripOf } from "@/lib/agency";
import { AdviceCard } from "./concierge/AdviceCard";
import { HELP_CHIPS, advise, budgetIn, isApplied, shortHotel, type Answer } from "./concierge/advisor";
import { RequestCard } from "./concierge/RequestCard";
import { askClaude } from "@/lib/ai";
import { MESES, fmt, pad, sleep, uid } from "@/lib/format";
import { useAgency, useAgencyStore } from "@/store/useAgencyStore";
import type { LineItem, SearchResult } from "@/types/agency";
import { ApprovalSteps } from "./concierge/ApprovalSteps";
import { AdvisorAside, ClientAside } from "./concierge/Asides";
import { BoardingPass } from "./concierge/BoardingPass";
import { HOLD_H, SLASH, expiry, type SlashCommand } from "./concierge/constants";
import { QuoteOptions } from "./concierge/QuoteOptions";
import { TravelDay } from "./concierge/TravelDay";
import { Welcome } from "./concierge/Welcome";
import type { ApprovalFlow, Audience, BookingMode, ChatMessage, ChatMessageInput, Selection } from "./concierge/types";

const SEL0: Selection = { f: 2, h: 1 };
/** Sugerencias sobre una propuesta abierta. */
const helpChips = (dest: string): string[] => (dest === "crucero" ? [...HELP_CHIPS, "Quiero reservar"] : ["Baja el total", "Mi máximo es $4.000", "¿Qué incluyen los traslados?", "Quiero reservar"]);
/** Preguntas con las que el viajero va pidiendo cada parte de su propuesta. */
type Part = "vuelo" | "estancia" | "total";
const PART_Q = (dest: string): [Part, string][] => [
  ["vuelo", "¿Qué vuelos hay?"],
  ["estancia", dest === "crucero" ? "¿Qué cabinas hay?" : "¿Qué hoteles hay?"],
  ["total", "¿Cuánto cuesta en total?"],
];
const partOf = (t: string): Part | null =>
  /(qu[eé]|ver|mu[eé]stra\w*|opciones de|cu[aá]les).{0,14}(vuelo|horario|aerol)/i.test(t) ? "vuelo" : /(qu[eé]|ver|mu[eé]stra\w*|opciones de|cu[aá]les).{0,14}(hotel|cabina|alojamiento|habitaci)/i.test(t) ? "estancia" : /cu[aá]nto (cuesta|sale|es|ser[ií]a)|ver (el )?total|precio total|desglose|resumen|propuesta completa/i.test(t) ? "total" : null;
const HITL0: ApprovalFlow = { step: 0, mode: "deposit", done: null };

export function ConciergeView() {
  const aiOn = useAgencyStore((st) => st.aiOn);
  const { state: s, dispatch, toast, setFocus } = useAgency();
  const c = clientOf(s, s.ui.focus) || s.clients[0];
  const leadTrip = s.trips.find((t) => t.clientId === c.id && t.status === "lead");
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [cur, setCur] = useState<SearchResult | null>(null);
  const [sel, setSelRaw] = useState<Selection>(SEL0);
  const [pnr, setPnr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [chips, setChips] = useState<string[]>([]);
  const [rk, setRk] = useState(0);
  /** Partes de la propuesta que el viajero ya pidió ver. */
  const [shown, setShown] = useState<Part[]>([]);
  const chipsFor = (dest: string, seen: Part[]): string[] => [...PART_Q(dest).filter(([p]) => !seen.includes(p)).map(([, q]) => q), ...(seen.length ? helpChips(dest) : ["Quiero reservar"])];
  // La audiencia la fija la experiencia: Portal Viajero = vista cliente; Panel Agencia = vista asesor.
  const aud: Audience = useAgencyStore((st) => st.mode) === "agencia" ? "asesor" : "cliente";
  const seedRef = useRef<number | null>(null);
  const [extras, setExtras] = useState<LineItem[]>([]);
  /** Última decisión del viajero y tope indicado: viajan con la solicitud de reserva. */
  const [decision, setDecision] = useState("");
  const [budget, setBudget] = useState<number | null>(null);
  /** Evita solicitudes repetidas por doble clic mientras la propuesta no cambie. */
  const sent = useRef<string | null>(null);
  const [hitl, setHitl] = useState<ApprovalFlow>(HITL0);
  const [mi, setMi] = useState(0);
  const scRef = useRef<HTMLDivElement>(null);
  const inRef = useRef<HTMLInputElement>(null);
  const add = (m: ChatMessageInput) => setMsgs((x) => [...x, { id: uid(), ...m }]);
  const setSel = (f: SetStateAction<Selection>) => {
    setSelRaw(f);
    setHitl((h) => (h.step > 0 && !h.done ? { ...h, step: 0, reset: true } : h));
  };
  /** Cambia la selección y la lleva al viaje compartido (panel de la agencia y maqueta 3D). */
  const choose = (next: Selection, note?: string) => {
    if (!cur || !pnr || hitl.done) return;
    setSel(next);
    setDecision(note ? note.replace("Cambio aplicado: ", "Aplicó el cambio sugerido a ") : next.h !== sel.h ? `Eligió ${shortHotel(cur.hotels[next.h].n).toLowerCase()} en la propuesta` : `Eligió el vuelo de ${cur.flights[next.f].air} en la propuesta`);
    const its = buildItems(cur, next).concat(extras),
      mi2 = MESES.findIndex((m) => m.toLowerCase() === cur.mes.toLowerCase());
    dispatch({ type: "QUOTE_UPSERT", pnr, clientId: c.id, destKey: cur.key, pax: cur.ad + cur.ni, departs: `2027-${pad(mi2 + 1)}-12`, items: its });
    if (cur.key === "crucero") dispatch({ type: "UI", ui: { cabin: { h: next.h, n: uid() }, pax: { ad: cur.ad, ni: cur.ni }, scene: "crucero", sceneDest: "crucero" } });
    if (note) add({ k: "sys", text: `${note} · nuevo total ${fmt(sum(its, (l) => l.sellPrice))}` });
  };
  useEffect(() => {
    if (scRef.current) scRef.current.scrollTop = scRef.current.scrollHeight;
  }, [msgs, busy, hitl.step]);
  const seedId = s.ui.seed?.id;
  useEffect(() => {
    const first = c.name.split(" ")[0],
      lt = s.trips.find((t) => t.clientId === c.id && t.status === "lead");
    setCur(null);
    setPnr(null);
    setSelRaw({ f: 2, h: 1 });
    setHitl({ step: 0, mode: "deposit", done: null });
    setExtras([]);
    setBudget(null);
    setDecision("");
    setShown([]);
    sent.current = null;
    const sd = s.ui.seed;
    if (sd && sd.clientId === c.id && seedRef.current !== sd.id) {
      seedRef.current = sd.id;
      const r = searchTrip({ dest: sd.destKey, mes: sd.mes, ad: sd.ad, ni: sd.ni, noches: sd.noches }),
        s0 = { f: sd.f, h: sd.h };
      setCur(r);
      setSelRaw(s0);
      setPnr(sd.pnr);
      setExtras(sd.extras || []);
      setDecision(`Aceptó la configuración de ${sd.via === "3d" ? "Explorar en 3D" : "Explorar y Cotizar"}`);
      const from = `Viene de ${sd.via === "3d" ? "Explorar en 3D" : "Explorar y Cotizar"}: ${r.d.n} · ${r.mes} · ${r.ad + r.ni} viajeros`;
      const stay = sd.destKey === "crucero" ? "la cabina" : "el hotel";
      if (aud === "cliente") {
        // El viajero va preguntando: cada parte de la propuesta aparece como respuesta, no de golpe.
        setMsgs([
          { id: uid(), k: "sys", text: from },
          { id: uid(), k: "a", text: `Hola${c.kind === "web" ? "" : " " + first}, ya tengo tu viaje a ${r.d.n} en ${r.mes.toLowerCase()}. Pregúntame lo que quieras ver: los vuelos, ${stay}, el total o qué incluye. Te lo voy mostrando paso a paso.` },
        ]);
        setChips(chipsFor(sd.destKey, []));
      } else {
        setMsgs([
          { id: uid(), k: "sys", text: from },
          { id: uid(), k: "a", text: `Hola${c.kind === "web" ? "" : " " + first}, te preparé ${r.d.n} en ${r.mes.toLowerCase()} con ${r.hotels[s0.h].n}. Puedes cambiar el vuelo o ${stay} aquí mismo y reservar con el 30%.` },
          { id: uid(), k: "opts", trip: r, pnr: sd.pnr },
        ]);
        setChips(helpChips(sd.destKey));
      }
      if (sd.destKey === "crucero") dispatch({ type: "UI", ui: { cabin: { h: sd.h, n: uid() } } });
      return;
    }
    if (lt) {
      const d = DEST[lt.destKey];
      setMsgs([{ id: uid(), k: "a", text: `Hola ${first}, soy tu concierge de viajes. Ganaste ${c.prize} en el aeropuerto y te interesa ${d.n}. ¿Para qué mes y cuántos viajan?` }]);
      setChips([`${d.n} en marzo, 2 adultos`, `${d.n} en julio, 2 adultos y 2 niños`]);
    } else if (c.kind === "corporativo") {
      setMsgs([{ id: uid(), k: "a", text: `Hola, equipo de ${c.name}. ¿Preparamos el próximo incentivo?` }]);
      setChips(["Incentivo en Cancún en mayo, 10 adultos, 4 noches", "Algo de cultura en Europa en septiembre, 8 adultos"]);
    } else {
      setMsgs([{ id: uid(), k: "a", text: `Hola ${first}, qué gusto leerte de nuevo. ¿A dónde te provoca viajar esta vez?` }]);
      setChips(["Quiero playa en febrero con mi hermana, máximo $5.000", "Algo de cultura que no conozca, en mayo", "Cancún en Semana Santa, 2 adultos y 2 niños"]);
    }
    // El saludo se reinicia solo al cambiar de cliente, al reiniciar o al llegar una cotización nueva (igual que el prototipo).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.id, rk, seedId]);
  const items = cur ? buildItems(cur, sel).concat(extras) : [];
  const tot = sum(items, (l) => l.sellPrice),
    net = sum(items, (l) => l.netCost),
    mg = tot - net,
    mgp = tot ? (mg / tot) * 100 : 0;
  const slashOpen = aud === "asesor" && input.startsWith("/") && !busy;
  const slashList = SLASH.filter((x) => x.cmd.startsWith(input.trim().split(" ")[0]));

  async function ask(typed?: string) {
    const text = (typed || input).trim();
    if (!text || busy) return;
    setInput("");
    setChips([]);
    setBusy(true);
    add({ k: "u", text });
    await sleep(350);
    const q = parseQuery(text);
    const b = budgetIn(text);
    if (b) setBudget(b);
    let final: string;
    let ans: Answer | null;
    const part = cur && pnr && !hitl.done && !q.dest && aud === "cliente" ? partOf(text) : null;
    if (cur && pnr && part) {
      // El viajero pide una parte de su propuesta: la IA «busca» y responde con esa tarjeta.
      await sleep(900);
      const seen = shown.includes(part) ? shown : [...shown, part];
      const f = cur.flights[sel.f],
        h = cur.hotels[sel.h],
        cruise = cur.key === "crucero",
        stayName = cruise ? shortHotel(h.n).toLowerCase() : h.n;
      add({
        k: "a",
        text:
          part === "vuelo"
            ? `Encontré ${cur.flights.length} vuelos desde Quito para ${cur.mes.toLowerCase()}. Te dejé marcado el de ${f.air} (${f.hora}); toca otro si prefieres.`
            : part === "estancia"
              ? `Estas son las ${cruise ? "cabinas" : "opciones de hotel"} para ${cur.noches} noches. Va marcada ${stayName}; al cambiarla se actualiza el total.`
              : `Con ${f.air} y ${stayName}, tu viaje queda así. Si te parece bien, solicita la reserva y la agencia confirma precio y disponibilidad.`,
      });
      add({ k: "opts", trip: cur, pnr, part });
      setShown(seen);
      setChips(chipsFor(cur.key, seen));
      setBusy(false);
      return;
    }
    if (cur && !hitl.done && /pagar|reserv|bloque|\bs[ií]\b|dale|listo/i.test(text) && !q.dest && !q.tag) {
      final = hitl.step === 0 ? "Perfecto. Pasé tu solicitud a la agencia: revisan precio y disponibilidad y te responden por WhatsApp." : "Tu solicitud ya está con la agencia; te aviso apenas la revisen.";
      if (hitl.step === 0) requestBooking(true);
    } else if (cur && !hitl.done && !q.dest && (ans = advise(text, { r: cur, sel, extras }))) {
      // Petición sobre la propuesta abierta: reglas locales sobre el catálogo; con IA en vivo solo cambia la redacción.
      const ai = aiOn && ans.kind === "card" ? await askClaude(`Eres el Concierge de una agencia de viajes de Quito. Reescribe en español cálido, máximo 2 frases, sin listas ni markdown y sin cambiar ninguna cifra ni dato: «${ans.text}». El cliente escribió: «${text}»`) : null;
      final = (ai || ans.text).trim();
      if (ans.kind === "card") {
        add({ k: "a", text: final });
        add({ k: "adv", advice: ans.advice, trip: cur, simulated: !ai });
        setChips(chipsFor(cur.key, shown.length ? shown : ["total"]));
        setBusy(false);
        return;
      }
      if (ans.chips) setChips(ans.chips);
    } else if (cur && !hitl.done && !q.dest && !q.mes && !/playa|cultura|familia|rom[aá]ntic|ni[ñn]os|adult/i.test(text)) {
      final = "Eso todavía no puedo resolverlo en esta demostración; si quieres, tu asesor te responde por WhatsApp. Sobre tu propuesta sí puedo bajar el total, comparar opciones, ajustarla a un tope o decirte qué incluye.";
      setChips(helpChips(cur.key));
    } else {
      if (!q.dest && leadTrip) q.dest = leadTrip.destKey;
      if (!q.dest && !q.tag) q.tag = "playa";
      q.exclude = c.history;
      const r = searchTrip({ ...q, ad: q.ad || 2 });
      const bi = r.hotels.findIndex((h) => /boutique/i.test(h.n + h.perk));
      const s0: Selection = { f: 2, h: bi >= 0 && c.kind === "vip" ? bi : 1 };
      const ex = pnr ? tripOf(s, pnr) : undefined;
      const id = pnr && ex && isQuote(ex.status) ? pnr : leadTrip ? leadTrip.pnr : nextPnr(s);
      const mi2 = MESES.findIndex((m) => m.toLowerCase() === r.mes.toLowerCase());
      dispatch({ type: "QUOTE_UPSERT", pnr: id, clientId: c.id, destKey: r.key, pax: r.ad + r.ni, departs: `2027-${pad(mi2 + 1)}-12`, items: buildItems(r, s0) });
      setCur(r);
      setSelRaw(s0);
      setPnr(id);
      setExtras([]);
      setBudget(r.max);
      setDecision("Pidió la propuesta en el chat");
      sent.current = null;
      setHitl({ step: 0, mode: "deposit", done: null });
      add({ k: "opts", trip: r, pnr: id });
      const t0 = sum(buildItems(r, s0), (l) => l.sellPrice),
        first = c.name.split(" ")[0];
      const tpl = `${first}, te armé ${r.d.n} en ${r.mes}: ${r.flights[s0.f].air} con ${r.hotels[s0.h].n}, ${fmt(t0)} en total${r.max ? (t0 <= r.max ? ", dentro de tu presupuesto" : ", un poco sobre tu presupuesto; puedo ajustar el hotel") : ""}. ¿Te reservo con el 30% o prefieres que bloquee la tarifa 24 horas?`;
      const ai = aiOn
        ? await askClaude(
            `Eres el Concierge de una agencia ecuatoriana de viajes premium (Quito). Escribe UNA respuesta de WhatsApp en español neutro y cálido, máximo 3 líneas, sin listas ni markdown, sin mencionar costos internos ni márgenes. Cliente: ${c.name}; preferencias: ${c.prefs}. Las opciones ya se ven en pantalla: recomienda la combinación y por qué, y termina preguntando si reserva con el 30% o bloquea la tarifa 24 horas. Datos: destino ${r.d.n}, mes ${r.mes}, vuelo ${r.flights[s0.f].air}, hotel ${r.hotels[s0.h].n}, total ${fmt(t0)}${r.max ? ", presupuesto " + fmt(r.max) : ""}. El cliente escribió: «${text}»`,
          )
        : null;
      final = (ai || tpl).trim();
    }
    add({ k: "a", text: final });
    setBusy(false);
  }
  const needQuote = (): boolean => {
    if (!cur || hitl.done) {
      toast(hitl.done ? "Esta cotización ya se emitió. Genera otra para continuar." : "Primero genera una cotización.", "warn");
      return true;
    }
    return false;
  };
  function requestBooking(silent?: boolean) {
    if (needQuote() || !pnr || !cur) return;
    // Misma propuesta ya solicitada (doble clic o reintento): no se envía otra vez.
    const key = [pnr, sel.f, sel.h, tot].join("|");
    if (sent.current === key) return;
    sent.current = key;
    const folio = "SR-" + pnr.replace(/^\D+/, ""),
      updated = s.requests.some((x) => x.pnr === pnr);
    dispatch({
      type: "BOOKING_REQUEST",
      items,
      req: { folio, pnr, clientId: c.id, at: new Date().toISOString(), destKey: cur.key, mes: cur.mes, ad: cur.ad, ni: cur.ni, noches: cur.noches, stay: cur.hotels[sel.h].n, flight: `${cur.flights[sel.f].air} · ${cur.flights[sel.f].hora}`, extras: extras.map((e) => e.desc), max: budget ?? cur.max, total: tot, decision: decision || "Aceptó la propuesta sin cambios", status: "pendiente" },
    });
    setHitl({ step: 1, mode: "deposit", done: null });
    add({ k: "req", folio, total: tot, dest: cur.d.n, stay: shortHotel(cur.hotels[sel.h].n), updated });
    if (!silent) toast(`Solicitud ${folio} enviada a la agencia.`);
  }
  /** «Ver en Panel Agencia»: abre el expediente de esa solicitud; el folio y el total viajan a la vista de la agencia.
      Solo navega, así que repetirlo no crea ni cambia ninguna solicitud. */
  function viewInAgency(folio: string, el: HTMLElement | null) {
    const st = useAgencyStore.getState(),
      req = st.data.requests.find((x) => x.folio === folio);
    if (!req) {
      toast("Esa solicitud ya no está disponible. Vuelve a solicitar la reserva.", "warn");
      return;
    }
    const b = el?.getBoundingClientRect();
    dispatch({ type: "UI", ui: { openReq: { folio, n: uid() }, handoff: b && b.width > 20 ? { id: uid(), kind: "folio", rect: [b.left, b.top, b.width, b.height], folio, total: req.total } : null } });
    st.setTab("operaciones");
  }
  function prepare(mode: BookingMode) {
    if (needQuote() || !pnr) return;
    dispatch({ type: "HITL_PREPARE", pnr, items, mode, clientId: c.id });
    setHitl({ step: 1, mode, done: null });
    add({ k: "sys", text: `Reserva preparada (${mode === "deposit" ? "depósito 30%" : "bloqueo " + HOLD_H + " h"}). Pendiente de revisión del asesor.` });
  }
  function review() {
    dispatch({ type: "HITL_REVIEW", clientId: c.id, summary: `Asesor revisó ${pnr}: neto ${fmt(net)}, margen ${mgp.toFixed(1)}%, ${hitl.mode === "deposit" ? "depósito " + fmt(tot * 0.3) : "bloqueo hasta " + expiry()}` });
    setHitl((h) => ({ ...h, step: 2 }));
  }
  function confirm() {
    if (!cur || !pnr) return;
    if (hitl.mode === "deposit") {
      const ref = "VCH " + (665000 + Math.floor(Math.random() * 900));
      dispatch({ type: "QUOTE_CONFIRM", pnr, items, ref });
      add({ k: "ok", pnr, dep: Math.round(tot * 0.3), tot, dest: cur.d.n, code: cur.d.c, client: c.name, mes: cur.mes, pax: cur.ad + cur.ni, mode: "deposit", air: cur.flights[sel.f].air, hora: cur.flights[sel.f].hora, hotel: cur.hotels[sel.h].n });
      add({ k: "a", text: `Listo. Tu viaje a ${cur.d.n} está confirmado y el recibo llegó por WhatsApp. ${sellerName(s, c.seller || "gabriela")} te llama mañana para afinar detalles.` });
      toast(`${pnr} abonada: saldo, Pagos y Comisiones actualizados.`);
    } else {
      const until = expiry();
      dispatch({ type: "QUOTE_HOLD_CONFIRM", pnr, items, until, clientId: c.id });
      add({ k: "ok", pnr, dep: 0, tot, dest: cur.d.n, code: cur.d.c, client: c.name, mes: cur.mes, pax: cur.ad + cur.ni, mode: "hold", until });
      add({ k: "a", text: `Listo, bloqueé tu tarifa a ${cur.d.n} hasta el ${until}. Cuando quieras confirmamos con el 30%.` });
      toast(`${pnr} bloqueada hasta el ${until}.`);
    }
    setHitl((h) => ({ ...h, step: 3, done: h.mode }));
  }
  function runSlash(cmd: SlashCommand["cmd"]) {
    setInput("");
    setMi(0);
    if (cmd === "/bloquear-tarifa") prepare("hold");
    else if (cmd === "/pedir-deposito") prepare("deposit");
    else if (cmd === "/enviar-propuesta") {
      if (!cur || !pnr) {
        toast("Primero genera una cotización.", "warn");
        return;
      }
      dispatch({ type: "WA_SEND", pnr, clientId: c.id, total: tot });
      add({ k: "sys", text: "Propuesta enviada por WhatsApp." });
      toast("Propuesta enviada por WhatsApp.");
    }
  }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (!slashOpen || slashList.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setMi((i) => (i + 1) % slashList.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setMi((i) => (i - 1 + slashList.length) % slashList.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      runSlash(slashList[Math.min(mi, slashList.length - 1)].cmd);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setInput("");
    }
  }
  const adv = aud === "asesor";
  const approval = pnr ? (
    <ApprovalSteps
      hitl={hitl}
      pnr={pnr}
      net={net}
      mg={mg}
      mgp={mgp}
      tot={tot}
      onMode={(mode) => setHitl((h) => ({ ...h, mode }))}
      onPrepare={prepare}
      onReview={review}
      onConfirm={confirm}
      onBack={() => setHitl((h) => ({ ...h, step: 0 }))}
    />
  ) : null;
  const myTrips = s.trips.filter((t) => t.clientId === c.id);
  // Bienvenida: mientras el viajero no ha escrito ni hay propuesta, el saludo va en la tarjeta editorial.
  const started = msgs.some((m) => m.k !== "a" && m.k !== "sys");
  const welcome = !adv && !started && !busy && msgs.length > 0 && msgs[0].k === "a";
  const greeting = msgs[0]?.k === "a" ? msgs[0].text : "";
  return (
    <div className="g2 min-h-full">
      <div className="flex flex-col min-h-0" style={{ height: "calc(100vh - 48px)" }}>
        <div className="px-6 py-2 bb sf flex flex-wrap items-center gap-3">
          <div className="flex-1" style={{ minWidth: adv ? 220 : 0 }}>
            {adv && (
              <div className="text-sm font-semibold">
                {"Conversación con "}
                {c.name}
                <span className="text-xs mut font-normal ml-2">
                  <span className="kbd">/</span>
                  {" para atajos"}
                </span>
              </div>
            )}
          </div>
          {adv && <Status k={aiOn ? "act" : "off"}>{aiOn ? "IA en vivo" : "Respuestas de guion"}</Status>}
        </div>
        <div ref={scRef} data-tour="concierge" className="chat cq flex-1 overflow-y-auto scr px-6 pt-4 pb-5 flex flex-col gap-3 cv">
          <AnimatePresence initial={false}>{welcome && <Welcome key={"w-" + c.id + rk} c={c} greeting={greeting} starts={chips} onStart={(q) => void ask(q)} />}</AnimatePresence>
          {(welcome ? [] : msgs).map((m) =>
            m.k === "u" ? (
              <div key={m.id} className="fi self-end inkbg rounded-lg px-3.5 py-2.5 text-sm" style={{ maxWidth: "75%" }}>
                {m.text}
              </div>
            ) : m.k === "a" ? (
              <div key={m.id} className="fi self-start sf bd rounded-lg px-3.5 py-2.5 text-sm" style={{ maxWidth: "75%", whiteSpace: "pre-wrap" }}>
                {m.text}
              </div>
            ) : m.k === "sys" ? (
              <div key={m.id} className="fi self-center text-xs mut text-center px-3 py-1 rounded-full sb" style={{ maxWidth: "85%" }}>
                {m.text}
              </div>
            ) : m.k === "opts" ? (
              <QuoteOptions
                key={m.id}
                part={m.part}
                r={m.trip}
                id={m.pnr}
                cur={cur}
                sel={sel}
                extras={extras}
                hitl={hitl}
                pnr={pnr}
                adv={adv}
                client={c}
                onSelect={(k, i) => choose({ ...sel, [k]: i })}
                onRequest={() => requestBooking()}
                approval={approval}
              />
            ) : m.k === "req" ? (
              <RequestCard key={m.id} folio={m.folio} total={m.total} dest={m.dest} stay={m.stay} updated={m.updated} onView={(el) => viewInAgency(m.folio, el)} />
            ) : m.k === "adv" ? (
              <AdviceCard key={m.id} advice={m.advice} simulated={m.simulated} live={m.trip === cur && !hitl.done} applied={m.trip === cur && isApplied(m.advice, sel)} onApply={() => m.advice.alt && m.advice.apply && choose(m.advice.apply, `Cambio aplicado: ${m.advice.alt.title}${m.advice.alt.sel.f !== m.advice.current.sel.f ? " con " + m.advice.alt.flight.split(" · ")[0] : ""}`)} />
            ) : (
              <BookingReceipt key={m.id} m={m} />
            ),
          )}
          {busy && <div className="self-start text-xs mut px-1">El agente está trabajando…</div>}
        </div>
        {chips.length > 0 && !welcome && (
          <div data-tour="ayuda" className="px-6 pt-3 pb-1 flex flex-wrap gap-2 cv bt">
            {chips.map((x) => (
              <button key={x} className="b2" style={{ fontSize: 12.5 }} onClick={() => ask(x)}>
                {x}
              </button>
            ))}
          </div>
        )}
        <form
          className="px-6 py-3 flex gap-2 cv relative"
          onSubmit={(e) => {
            e.preventDefault();
            if (slashOpen && slashList.length) runSlash(slashList[Math.min(mi, slashList.length - 1)].cmd);
            else ask();
          }}
        >
          {slashOpen && (
            <ul
              role="listbox"
              id="slash-list"
              aria-label="Comandos"
              className="slash absolute rounded-lg overflow-hidden"
              style={{ left: 24, bottom: "100%", marginBottom: -4, width: "min(440px, calc(100% - 48px))", backgroundColor: "#FFFFFF", opacity: 1, border: "1px solid #E5E7EB", boxShadow: "0 10px 28px -14px rgba(20,20,15,.28)", zIndex: 50 }}
            >
              <li className="px-3 pt-2 pb-1 text-xs mut" role="presentation">
                Atajos del asesor
              </li>
              {slashList.length === 0 && (
                <li className="px-3 py-2 text-sm mut">
                  Sin comandos para «{input}
                  ».
                </li>
              )}
              {slashList.map((x, i) => (
                <li
                  key={x.cmd}
                  id={"slash-" + i}
                  role="option"
                  aria-selected={i === mi}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    runSlash(x.cmd);
                  }}
                  onMouseMove={() => setMi(i)}
                  className={"mx-1 mb-1 px-2.5 py-2 rounded-md cursor-pointer flex items-center gap-3 " + (i === mi ? "sb" : "")}
                >
                  <span className="nm text-sm ink">{x.cmd}</span>
                  <span className="text-xs mut flex-1">{x.d}</span>
                  {i === mi && <CornerDownLeft size={14} className="mut" />}
                </li>
              ))}
            </ul>
          )}
          <input
            ref={inRef}
            className="inp"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setMi(0);
            }}
            onKeyDown={onKey}
            placeholder={aud === "cliente" ? "Escribe tu mensaje…" : "Escribe como " + c.name.split(" ")[0] + ", o / para atajos"}
            aria-label="Mensaje"
            role="combobox"
            aria-expanded={slashOpen}
            aria-controls="slash-list"
            aria-activedescendant={slashOpen ? "slash-" + mi : undefined}
            autoComplete="off"
          />
          <button className="b1" type="submit" disabled={busy}>
            <Send size={14} />
            Enviar
          </button>
        </form>
      </div>
      {aud === "cliente" ? <ClientAside s={s} c={c} myTrips={myTrips} requests={s.requests} cruise={cur?.key === "crucero"} /> : <AdvisorAside s={s} c={c} myTrips={myTrips} onAttend={setFocus} onRestart={() => setRk((x) => x + 1)} />}
    </div>
  );
}

/** Comprobante en el chat: pase de abordar y, si hubo abono, la tarjeta "Tu día de viaje". */
function BookingReceipt({ m }: { m: Extract<ChatMessage, { k: "ok" }> }) {
  return (
    <>
      <BoardingPass m={m} />
      {m.mode === "deposit" && <TravelDay m={m} />}
    </>
  );
}
