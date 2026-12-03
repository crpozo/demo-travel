/* Lógica de negocio pura: búsqueda de viajes, partidas, saldos y selectores. */
import type { AgencyState, Client, DestKey, LineItem, RateParity, SearchResult, Trip, TripQuery, TripStatusKey } from "@/types/agency";
import { DEST } from "@/data/seed";
import { MESES } from "@/lib/format";
import { li, sum } from "@/lib/lineItems";

export { li, sum };

/** Interpreta una frase libre ("Cancún en julio para 2 adultos y 2 niños, máximo 5 mil"). */
export function parseQuery(text: string): TripQuery {
  const q: TripQuery = {};
  const t = String(text || "");
  for (const k in DEST)
    if (DEST[k].kw.test(t)) {
      q.dest = k;
      break;
    }
  const m = MESES.find((x) => new RegExp(x, "i").test(t));
  if (m) q.mes = m[0].toUpperCase() + m.slice(1);
  else if (/semana santa/i.test(t)) q.mes = "Marzo";
  else if (/navidad|fin de a[ñn]o/i.test(t)) q.mes = "Diciembre";
  const a = t.match(/(\d+)\s*adult/i);
  if (a) q.ad = +a[1];
  else if (/hermana|espos|pareja|novi|somos (2|dos)|para (2|dos)/i.test(t)) q.ad = 2;
  const n = t.match(/(\d+|dos|tres|un)\s*ni[ñn]/i);
  if (n) q.ni = ({ dos: 2, tres: 3, un: 1 } as Record<string, number>)[n[1].toLowerCase()] || +n[1];
  let b = t.match(/\$?\s?(\d{1,2})[.,](\d{3})\b/);
  if (b) q.max = +(b[1] + b[2]);
  else {
    b = t.match(/(\d{1,2})\s*mil/i);
    if (b) q.max = +b[1] * 1000;
  }
  if (/directo|sin escalas/i.test(t)) q.directo = true;
  if (/playa|mar\b|sol\b/i.test(t)) q.tag = "playa";
  else if (/rom[aá]ntic|luna de miel|aniversario/i.test(t)) q.tag = "romantico";
  else if (/ni[ñn]|familia/i.test(t)) q.tag = "familia";
  else if (/cultura|museo|historia/i.test(t)) q.tag = "cultura";
  const nn = t.match(/(\d+)\s*noches/i);
  if (nn) q.noches = +nn[1];
  return q;
}

export function pickDest(q: TripQuery): DestKey {
  if (q.dest && DEST[q.dest]) return q.dest;
  const tag = q.tag || (q.ni ? "familia" : null);
  const pool = Object.keys(DEST).filter((k) => k !== "crucero" && (!tag || DEST[k].tags.includes(tag)) && !(q.exclude || []).includes(k) && (!q.directo || DEST[k].directo));
  return pool[0] || "cancun";
}

export const parityOf = (name: string): RateParity =>
  (["parity", "undercut", "higher"] as const)[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3];

export function searchTrip(q: TripQuery): SearchResult {
  const key = pickDest(q),
    d = DEST[key],
    ad = q.ad || 2,
    ni = q.ni || 0,
    noches = q.noches || 7;
  const rooms = Math.ceil(ad / 2) + (ni > 2 ? 1 : 0),
    fpax = ad + 0.8 * ni;
  const flights = [
    { tag: "Mejor precio", air: d.air[0], esc: d.directo ? 1 : 2, dur: d.h + 3.5, pp: d.vuelo, hora: "06:10" },
    { tag: "Más rápido", air: d.air[1], esc: d.directo ? 0 : 1, dur: d.h, pp: Math.round(d.vuelo * 1.22), hora: "13:45" },
    { tag: "Recomendado", air: d.air[2], esc: d.directo ? 0 : 1, dur: d.h + 1, pp: Math.round(d.vuelo * 1.08), hora: "08:20" },
  ].map((f) => ({ ...f, total: Math.round(f.pp * fpax) }));
  const hotels = d.hot.map((h) => ({ n: h[0], st: h[1], pn: h[2], perk: h[3], total: h[2] * noches * rooms, parity: parityOf(h[0]) }));
  return { key, d, ad, ni, noches, rooms, mes: q.mes || "Febrero", max: q.max || null, flights, hotels, count: { v: 180 + key.length * 17, h: 60 + key.length * 9 } };
}

/** Partidas base (vuelo, hotel, traslados, seguro) para la opción elegida. */
export function buildItems(r: SearchResult, s: { f: number; h: number }): LineItem[] {
  const f = r.flights[s.f],
    h = r.hotels[s.h],
    pax = r.ad + r.ni;
  return [
    li("vuelo", `UIO → ${r.d.c} · ${pax} pax · ${f.tag.toLowerCase()}`, f.air, Math.round(f.total * 0.9), f.total),
    li("hotel", `${h.n} · ${r.noches} noches · ${r.rooms} hab.`, h.n, Math.round(h.total * 0.84), h.total, h.parity),
    li("traslados", "Traslados aeropuerto–hotel", "Transfers VIP", Math.round(pax * 60 * 0.7), pax * 60),
    li("seguro", "Seguro de viaje", "Assist Card", Math.round(pax * 75 * 0.6), pax * 75),
  ];
}

/* ---------- selectores ---------- */
type WithItems = Pick<Trip, "lineItems">;
export const tTotal = (t: WithItems): number => sum(t.lineItems, (l) => l.sellPrice);
export const tNet = (t: WithItems): number => sum(t.lineItems, (l) => l.netCost);
export const tMargin = (t: WithItems): number => tTotal(t) - tNet(t);
export const paidOf = (s: AgencyState, pnr: string): number =>
  sum(s.bankTransactions.filter((x) => x.pnr === pnr && x.status === "auto"), (x) => x.gross || x.amount);
export const balOf = (s: AgencyState, t: Trip): number => Math.max(0, tTotal(t) - paidOf(s, t.pnr));
export const clientOf = (s: AgencyState, id: string | null | undefined): Client | undefined => s.clients.find((c) => c.id === id);
export const tripOf = (s: AgencyState, pnr: string | null | undefined): Trip | undefined => s.trips.find((t) => t.pnr === pnr);
export const sellerName = (s: AgencyState, id: string): string => s.sellers.find((x) => x.id === id)?.n ?? id;
export const nextPnr = (s: AgencyState): string => "MV-0" + (Math.max(...s.trips.map((t) => +t.pnr.slice(3))) + 1);
export const isQuote = (st: TripStatusKey): boolean => st === "quoted" || st === "held";
/** Ruta corta del viaje: "UIO → CUN". */
export const route = (t: Pick<Trip, "destKey">): string => "UIO → " + DEST[t.destKey].c;
