/* Reductor puro del estado de la agencia: cada acción deja su rastro en "Actividad de agentes". */
import type { AgencyAction, AgencyState, AgentId, ApprovalState, AuditKind, BankTransaction, Trip } from "@/types/agency";
import { COMM, DEST } from "@/data/seed";
import { clientOf, isQuote, li, sellerName, sum, tripOf } from "@/lib/agency";
import { fmt, fmt2, hhmm, uid } from "@/lib/format";

const audit = (s: AgencyState, agent: AgentId, type: AuditKind, hitl: ApprovalState, summary: string, clientId: string | null | undefined = null): AgencyState => ({
  ...s,
  auditLog: [{ id: "a" + uid(), ts: hhmm(), agent, type, hitl, summary, clientId: clientId ?? null, live: true }, ...s.auditLog].slice(0, 120),
});
const setTrip = (s: AgencyState, pnr: string, f: (t: Trip) => Trip): AgencyState => ({ ...s, trips: s.trips.map((t) => (t.pnr === pnr ? f(t) : t)) });
const setTx = (s: AgencyState, id: string, f: (t: BankTransaction) => BankTransaction): AgencyState => ({ ...s, bankTransactions: s.bankTransactions.map((t) => (t.id === id ? f(t) : t)) });

export function reducer(s: AgencyState, a: AgencyAction): AgencyState {
  switch (a.type) {
    case "UI":
      return { ...s, ui: { ...s.ui, ...a.ui } };
    case "STAT":
      return { ...s, stats: { ...s.stats, [a.k]: s.stats[a.k] + 1 } };
    case "AUDIT":
      return audit(s, a.agent, a.kind, a.hitl, a.summary, a.clientId);
    case "QUOTE_UPSERT": {
      const c = clientOf(s, a.clientId),
        exists = tripOf(s, a.pnr);
      if (!c) return s;
      const base = { destKey: a.destKey, pax: a.pax, departs: a.departs, lineItems: a.items, status: "quoted" as const };
      let n = exists ? setTrip(s, a.pnr, (t) => ({ ...t, ...base })) : { ...s, trips: [...s.trips, { pnr: a.pnr, clientId: a.clientId, origin: "UIO", seller: c.seller || "gabriela", ...base }] };
      n = audit(n, "erp-core", "read", "accepted", `Perfil de ${c.name} leído: ${c.prefs}`, c.id);
      n = audit(n, "web-buscador", "read", "accepted", `Vuelos UIO → ${DEST[a.destKey].c} y hoteles consultados; paridad verificada`, c.id);
      return audit(n, "concierge", "write", "prepared", `Cotización ${a.pnr} ${exists ? "actualizada" : "creada"}${a.via === "explorar" ? " desde Explorar y Cotizar" : a.via === "3d" ? " desde Explorar en 3D" : ""}: ${fmt(sum(a.items, (l) => l.sellPrice))}`, c.id);
    }
    case "CLIENT_ADD":
      return clientOf(s, a.client.id) ? s : audit({ ...s, clients: [...s.clients, a.client] }, "web-buscador", "write", "accepted", `Nuevo viajero desde Explorar y Cotizar: ${a.client.name}`, a.client.id);
    case "BOOKING_REQUEST": {
      const r = a.req,
        prev = s.requests.find((x) => x.pnr === r.pnr);
      // Doble clic o reintento con la misma propuesta: no cambia nada ni duplica el expediente.
      if (prev && prev.total === r.total && prev.stay === r.stay && prev.flight === r.flight && prev.decision === r.decision) return s;
      const n = setTrip({ ...s, requests: [...s.requests.filter((x) => x.pnr !== r.pnr), prev ? { ...r, at: prev.at } : r] }, r.pnr, (t) => ({ ...t, lineItems: a.items, pax: r.ad + r.ni }));
      return audit(n, "concierge", "write", "prepared", `Solicitud de reserva ${r.folio} ${prev ? "actualizada" : "recibida"} del Portal Viajero (${r.pnr}): ${r.stay}, ${fmt(r.total)}; pendiente de revisión`, r.clientId);
    }
    case "HITL_PREPARE": {
      const n = setTrip(s, a.pnr, (t) => ({ ...t, lineItems: a.items })),
        tot = sum(a.items, (l) => l.sellPrice),
        mg = sum(a.items, (l) => l.marginAmount);
      return audit(n, "concierge", "write", "prepared", `Reserva ${a.pnr} preparada (${a.mode === "deposit" ? "depósito 30% de " + fmt(tot * 0.3) : "bloqueo de tarifa 24 h"}); venta ${fmt(tot)}, margen ${((mg / tot) * 100).toFixed(1)}%`, a.clientId);
    }
    case "HITL_REVIEW":
      return audit(s, "concierge", "read", "accepted", a.summary, a.clientId);
    case "QUOTE_HOLD_CONFIRM": {
      const n = setTrip(s, a.pnr, (t) => ({ ...t, lineItems: a.items, status: "held", hold: a.until }));
      return audit(n, "concierge", "write", "confirmed", `Asesor confirmó el bloqueo de ${a.pnr} hasta el ${a.until}; sin cobro`, a.clientId);
    }
    case "WA_SEND":
      return audit(s, "concierge", "write", "accepted", `Propuesta ${a.pnr} por ${fmt(a.total)} enviada por WhatsApp (sin costos internos)`, a.clientId);
    case "QUOTE_HOLD":
      return audit(s, "concierge", "write", "prepared", `Tarifa aérea de ${a.pnr} bloqueada 24 h`, a.clientId);
    case "QUOTE_CONFIRM": {
      const t = tripOf(s, a.pnr),
        c = t && clientOf(s, t.clientId);
      if (!t || !c) return s;
      const total = sum(a.items, (l) => l.sellPrice),
        dep = Math.round(total * 0.3),
        fee = +(dep * 0.042).toFixed(2);
      let n = setTrip(s, a.pnr, (x) => ({ ...x, lineItems: a.items, status: "deposited", hold: null, channel: "ia" }));
      n = {
        ...n,
        bankTransactions: [
          { id: "t" + uid(), date: "Hoy", bank: "Datafast", ref: a.ref, payer: c.name.toUpperCase(), amount: +(dep - fee).toFixed(2), gross: dep, fee, status: "auto", conf: 99, pnr: a.pnr, flag: "fee", why: "Abono 30% por link del concierge; comisión Datafast 4,2% registrada", sriStatus: "pendiente" },
          ...n.bankTransactions,
        ],
      };
      n = audit(n, "concierge", "write", "confirmed", `Clienta confirmó ${a.pnr} y autorizó el abono de ${fmt(dep)}`, c.id);
      n = audit(n, "bancos", "write", "accepted", `${a.ref} conciliado con ${a.pnr}; comisión Datafast ${fmt2(fee)}`, c.id);
      return audit(n, "rewards", "write", "accepted", `Comisión proyectada +${fmt(total * COMM)} para ${sellerName(s, t.seller)}`, c.id);
    }
    case "TX_APPROVE": {
      const x = s.bankTransactions.find((t) => t.id === a.id);
      if (!x) return s;
      const t = tripOf(s, x.pnr);
      let n = setTx(s, a.id, (y) => ({ ...y, status: "auto", conf: 100, settledToday: true }));
      if (t && (isQuote(t.status) || t.status === "lead")) n = setTrip(n, t.pnr, (y) => ({ ...y, status: "deposited", hold: null }));
      const extra = x.flag === "retention" ? `; retención de ${fmt(x.retention || 0)} registrada como crédito tributario` : x.flag === "fee" ? `; gasto bancario ${fmt2(x.fee || 0)} contabilizado` : "";
      return audit(n, "bancos", "write", "confirmed", `Contabilidad aprobó ${x.ref} → ${x.pnr} por ${fmt(x.gross || x.amount)}${extra}`, t && t.clientId);
    }
    case "TX_REJECT": {
      const x = s.bankTransactions.find((t) => t.id === a.id);
      if (!x) return s;
      const t = x.pnr ? tripOf(s, x.pnr) : undefined;
      const n = setTx(s, a.id, (y) => ({ ...y, status: "rejected", why: x.flag === "duplicate" ? "Duplicado confirmado: devolución solicitada al banco" : "Rechazado por contabilidad" }));
      return audit(n, "bancos", "write", "confirmed", `Contabilidad rechazó ${x.ref}${x.flag === "duplicate" ? ": devolución por duplicado" : ""}`, t && t.clientId);
    }
    case "TX_SUGGEST": {
      const ref = s.bankTransactions.find((t) => t.id === a.id)?.ref ?? a.id;
      const n = setTx(s, a.id, (y) => ({ ...y, status: a.pnr ? "sug" : "none", pnr: a.pnr, conf: a.conf, why: a.why, investigated: true }));
      return audit(n, "bancos", "read", a.pnr ? "prepared" : "accepted", a.pnr ? `Investigó ${ref}: coincide con ${a.pnr} (${a.conf}%)` : `Investigó ${ref}: sin coincidencia, comprobante pedido al banco`);
    }
    case "TX_INVOICE": {
      const x = s.bankTransactions.find((t) => t.id === a.id);
      if (!x) return s;
      return audit(setTx(s, a.id, (y) => ({ ...y, sriStatus: "facturado" })), "erp-core", "write", "accepted", `Factura electrónica SRI emitida por ${x.ref} (${x.pnr})`);
    }
    case "LEAD_CAPTURE": {
      let n: AgencyState = { ...s, clients: [a.client, ...s.clients], trips: [...s.trips, a.trip] };
      n = audit(n, "kiosco-uio", "write", "accepted", `Lead ${a.client.name} captado: ${a.client.prize} · interés ${DEST[a.trip.destKey].n}`, a.client.id);
      return audit(n, "erp-core", "write", "accepted", `Cliente y viaje ${a.trip.pnr} creados en estado lead; asignado a ${sellerName(s, a.trip.seller)}`, a.client.id);
    }
    case "KIOSK_FACE":
      return audit({ ...s, stats: { ...s.stats, personas: s.stats.personas + 1 } }, "kiosco-uio", "read", "accepted", `Tótem UIO reconoció a ${a.name} y mostró su vuelo`, a.clientId);
    case "KIOSK_SALE": {
      const x = a.sale;
      let n: AgencyState = { ...s, kioskSales: [x, ...s.kioskSales], trips: a.trip ? [...s.trips, a.trip] : s.trips };
      if (!x.amount) {
        n = audit(n, "kiosco-uio", "write", "accepted", `${x.name} pidió por ${x.via === "voz" ? "voz" : "pantalla"} cotizar ${x.item} en el tótem UIO`, x.clientId);
        return a.trip ? audit(n, "erp-core", "write", "accepted", `Viaje ${a.trip.pnr} creado en estado lead; asignado a ${sellerName(s, a.trip.seller)}`, x.clientId) : n;
      }
      const fee = +(x.amount * 0.042).toFixed(2),
        pnr = s.trips.find((t) => t.clientId === x.clientId)?.pnr ?? null;
      n = { ...n, bankTransactions: [{ id: "t" + uid(), date: "Hoy", bank: "Datafast", ref: x.code, payer: x.name.toUpperCase(), amount: +(x.amount - fee).toFixed(2), gross: x.amount, fee, status: "auto", conf: 99, pnr, flag: "fee", why: `Venta en tótem UIO: ${x.item}`, sriStatus: "pendiente" }, ...n.bankTransactions] };
      n = audit(n, "kiosco-uio", "write", "confirmed", `${x.name} compró ${x.item} por ${fmt(x.amount)} en el tótem UIO (${x.via === "voz" ? "por voz" : "en pantalla"})`, x.clientId);
      return audit(n, "bancos", "write", "accepted", `Cobro ${x.code} por Enlace de pago seguro conciliado; comisión Datafast ${fmt2(fee)}`, x.clientId);
    }
    case "TRIP_IMPORT": {
      if (tripOf(s, a.trip.pnr)) return s;
      let n: AgencyState = { ...s, clients: clientOf(s, a.client.id) ? s.clients : [...s.clients, a.client], trips: [...s.trips, a.trip], bankTransactions: a.tx ? [a.tx, ...s.bankTransactions] : s.bankTransactions };
      n = audit(n, "erp-core", "read", "accepted", `Leyó ${a.source} ${a.code} y extrajo ${a.fields} datos sin digitación`, a.client.id);
      n = audit(n, "erp-core", "write", "accepted", `Viaje ${a.trip.pnr} creado desde ${a.source}: UIO → ${DEST[a.trip.destKey].c}, ${a.trip.pax} viajeros; asignado a ${sellerName(s, a.trip.seller)}`, a.client.id);
      return a.tx ? audit(n, "bancos", "write", "accepted", `Abono de ${fmt(a.tx.amount)} de ${a.code} conciliado con ${a.trip.pnr}`, a.client.id) : n;
    }
    case "ALERT_RESOLVE": {
      const n = { ...s, floor: s.floor.map((f) => (f.id === a.id ? { ...f, alert: false, resolved: true, topic: "Exoneración de penalidad aprobada" } : f)) };
      return audit(n, "callcenter", "write", "confirmed", `Supervisión intervino la llamada de Paola M.: exoneración de penalidad de ${fmt(a.penalty || 0)} aprobada para ${a.client || "la clienta"}`);
    }
    case "CALL_SAVED": {
      let n = setTrip(s, a.pnr, (t) => (t.lineItems.some((l) => l.kind === "extra") ? t : { ...t, lineItems: [...t.lineItems, li("extra", "Cena de celebración con torta y fotógrafo", "Royal Caribbean", 95, 140)] }));
      n = audit(n, "callcenter", "write", "accepted", `Ficha ERP guardada en ${a.pnr} con ${a.confirmed || 0} campos confirmados por la asesora; cena de celebración añadida`, "roberto");
      return audit(n, "bancos", "write", "prepared", `Link de pago del 30% de ${a.pnr} preparado para WhatsApp`, "roberto");
    }
    default:
      return s;
  }
}
