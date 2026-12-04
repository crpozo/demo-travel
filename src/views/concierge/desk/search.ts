/* Mostrador del asesor: interpreta un pedido en lenguaje natural (fechas, horas, viajeros, tope)
   y ordena vuelos, alojamiento y tours de todas las fuentes. Reglas locales sobre el catálogo; datos de ejemplo. */
import { DEST } from "@/data/seed";
import { parityOf, parseQuery } from "@/lib/agency";
import { MESES, pad } from "@/lib/format";
import type { DestKey } from "@/types/agency";

export interface DeskParams {
  dest: DestKey;
  /** Fechas en ISO local (aaaa-mm-dd) y horas hh:mm. */
  out: string;
  outH: string;
  back: string;
  backH: string;
  pax: number;
  max: number | null;
}

export type Source = "Tarifa directa" | "GDS" | "Portal público";

export interface FlightOpt {
  id: string;
  air: string;
  src: Source;
  /** Lo que cobran las otras fuentes por el mismo vuelo. */
  alt: [Source, number][];
  dep: string;
  arr: string;
  backDep: string;
  stops: number;
  /** Precio por persona, ida y vuelta. */
  pp: number;
  /** Minutos de diferencia con la hora pedida (ida + vuelta). */
  off: number;
  tags: string[];
}

export interface StayOpt {
  id: string;
  n: string;
  stars: number;
  perk: string;
  /** Total de la estadía con tarifa directa y en portales públicos. */
  total: number;
  ota: number;
  tags: string[];
}

export interface TourOpt {
  id: string;
  n: string;
  dur: string;
  pp: number;
  tags: string[];
}

export interface DeskResult {
  flights: FlightOpt[];
  stays: StayOpt[];
  tours: TourOpt[];
  nights: number;
  /** Fuentes consultadas: [nombre, opciones encontradas]. */
  sources: [string, number][];
}

const DAYS = ["domingo", "lunes", "martes", "mi[eé]rcoles", "jueves", "viernes", "s[aá]bado"];
const DAY_LBL = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
export const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s: string): Date => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const plus = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const dayLabel = (s: string): string => {
  const d = fromIso(s);
  return `${DAY_LBL[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
};
export const nightsOf = (p: Pick<DeskParams, "out" | "back">): number => Math.max(1, Math.round((fromIso(p.back).getTime() - fromIso(p.out).getTime()) / 864e5));

/** Hora mencionada en un fragmento: «a las 12», «7 de la noche», «18:30», «mediodía». */
function hourIn(t: string): string | null {
  if (/mediod[ií]a/i.test(t)) return "12:00";
  if (/medianoche/i.test(t)) return "00:00";
  const m = t.match(/(?:a\s+las?|tipo|sobre las?|desde las?)\s+(\d{1,2})(?:[:.h](\d{2}))?\s*(am|pm|a\.\s?m\.|p\.\s?m\.|de la (?:ma[ñn]ana|tarde|noche))?/i) || t.match(/\b(\d{1,2})(?:[:.h](\d{2}))?\s*(am|pm|de la (?:ma[ñn]ana|tarde|noche))/i) || t.match(/\b(\d{1,2}):(\d{2})\b()/);
  if (!m) return /por la ma[ñn]ana|temprano/i.test(t) ? "08:00" : /por la tarde/i.test(t) ? "15:00" : /por la noche/i.test(t) ? "20:00" : null;
  let h = +m[1];
  const suf = (m[3] || "").toLowerCase();
  if (/pm|p\.|tarde|noche/.test(suf) && h < 12) h += 12;
  if (/am|a\.|ma[ñn]ana/.test(suf) && h === 12) h = 0;
  if (h > 23) return null;
  return `${pad(h)}:${m[2] || "00"}`;
}

/** Fecha mencionada en un fragmento, contada desde `from`. `after` obliga a que sea posterior (regreso). */
function dateIn(t: string, from: Date, after?: Date): Date | null {
  const dm = t.match(/\b(\d{1,2})\s+de\s+([a-zñ]+)/i);
  if (dm) {
    const mi = MESES.findIndex((x) => x.startsWith(dm[2].toLowerCase().slice(0, 3)));
    if (mi >= 0) {
      let d = new Date(from.getFullYear(), mi, +dm[1]);
      if (d < from) d = new Date(from.getFullYear() + 1, mi, +dm[1]);
      return d;
    }
  }
  const sl = t.match(/\b(\d{1,2})\/(\d{1,2})\b/);
  if (sl) {
    let d = new Date(from.getFullYear(), +sl[2] - 1, +sl[1]);
    if (d < from) d = new Date(from.getFullYear() + 1, +sl[2] - 1, +sl[1]);
    return d;
  }
  if (/pasado ma[ñn]ana/i.test(t)) return plus(from, 2);
  if (/\bma[ñn]ana\b/i.test(t) && !/(por|de) la ma[ñn]ana/i.test(t)) return plus(from, 1);
  if (/\bhoy\b/i.test(t)) return from;
  const wd = DAYS.findIndex((x) => new RegExp("\\b" + x + "\\b", "i").test(t));
  if (wd >= 0) {
    const base = after ?? from;
    let n = (wd - base.getDay() + 7) % 7;
    if (n === 0) n = 7;
    // «el otro domingo», «domingo siguiente», «domingo que viene» contando desde hoy = una semana más.
    if (!after && /\b(otro|siguiente|subsiguiente)\b/i.test(t)) n += 7;
    return plus(base, n);
  }
  const en = t.match(/en\s+(\d+|una|dos|tres)\s+(d[ií]as?|semanas?)/i);
  if (en) {
    const k = ({ una: 1, dos: 2, tres: 3 } as Record<string, number>)[en[1].toLowerCase()] || +en[1];
    return plus(after ?? from, /sem/i.test(en[2]) ? k * 7 : k);
  }
  return null;
}

/** Lee el pedido y completa lo que falte con `base`. */
export function parseDesk(text: string, base: DeskParams, now = new Date()): DeskParams {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const q = parseQuery(text);
  const cut = text.search(/regres|volver|vuelv|vuelta|retorn|hasta el/i);
  const a = cut >= 0 ? text.slice(0, cut) : text,
    b = cut >= 0 ? text.slice(cut) : "";
  const p = { ...base };
  if (q.dest) p.dest = q.dest;
  const out = dateIn(a, today);
  if (out) p.out = iso(out);
  const oh = hourIn(a);
  if (oh) p.outH = oh;
  const outD = fromIso(p.out);
  const nn = q.noches ?? (/(una|1) semana/i.test(text) ? 7 : /(dos|2) semanas/i.test(text) ? 14 : null);
  const back = b ? dateIn(b, today, outD) : null;
  if (back && back > outD) p.back = iso(back);
  else if (nn) p.back = iso(plus(outD, nn));
  else if (out || fromIso(p.back) <= outD) p.back = iso(plus(outD, nightsOf(base)));
  const bh = b ? hourIn(b) : null;
  if (bh) p.backH = bh;
  const px = text.match(/(\d+)\s*(personas?|pasajeros?|viajeros?|pax|adultos?)/i) || text.match(/(?:para|somos)\s+(\d+)\b/i);
  if (px) p.pax = Math.min(9, Math.max(1, +px[1]));
  else if (q.ad || q.ni) p.pax = (q.ad ?? 2) + (q.ni ?? 0);
  else if (/\bsolo\b|\bsola\b|una persona/i.test(text)) p.pax = 1;
  if (q.max) p.max = q.max;
  return p;
}

export function defaults(now = new Date()): DeskParams {
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sun = plus(t, (7 - t.getDay()) % 7 || 7);
  return { dest: "cancun", out: iso(sun), outH: "12:00", back: iso(plus(sun, 7)), backH: "12:00", pax: 2, max: null };
}

const mins = (h: string): number => +h.slice(0, 2) * 60 + +h.slice(3);
const clock = (m: number): string => `${pad(Math.floor((((m % 1440) + 1440) % 1440) / 60))}:${pad(((m % 60) + 60) % 60)}`;
/** Ruido determinista 0..1 a partir de un texto. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}
const DEPS = ["06:10", "08:45", "11:40", "12:20", "14:55", "18:30", "22:15"];
const SRCS: Source[] = ["Tarifa directa", "GDS", "Portal público"];

export const TOURS: Record<string, [string, string, number][]> = {
  cancun: [["Chichén Itzá y cenote al amanecer", "Día completo", 89], ["Isla Mujeres en catamarán", "6 h", 75], ["Xcaret con traslado", "Día completo", 139]],
  crucero: [["Excursión a las ruinas de Tulum (Cozumel)", "5 h", 95], ["Nado con mantarrayas en Gran Caimán", "3 h", 79], ["Paquete de bebidas y cena de especialidad", "Todo el viaje", 210]],
  galapagos: [["Bahía Tortuga y Estación Darwin", "Medio día", 60], ["Buceo de superficie en Pinzón", "Día completo", 160], ["Isla Bartolomé en lancha rápida", "Día completo", 220]],
  madrid: [["Toledo y Segovia en un día", "Día completo", 85], ["Museo del Prado con guía", "3 h", 45], ["Tapas por el barrio de las Letras", "3 h", 70]],
  puntacana: [["Isla Saona en catamarán", "Día completo", 95], ["Buggies y cueva con cenote", "4 h", 65], ["Cena en la playa para dos", "Noche", 120]],
  grecia: [["Acrópolis con guía y museo", "4 h", 68], ["Crucero de un día a Hidra, Poros y Egina", "Día completo", 115], ["Atardecer en Santorini en catamarán", "5 h", 145]],
  italia: [["Vaticano sin filas", "3 h", 72], ["Costa Amalfitana desde Roma", "Día completo", 165], ["Clase de pasta en Trastevere", "3 h", 80]],
  japon: [["Monte Fuji y Hakone", "Día completo", 130], ["Kioto: templos y barrio de geishas", "Día completo", 155], ["Ruta de comida callejera en Shinjuku", "3 h", 90]],
  dubai: [["Safari por el desierto con cena", "6 h", 85], ["Burj Khalifa, piso 124", "2 h", 55], ["Abu Dabi y la Gran Mezquita", "Día completo", 95]],
  orlando: [["Entrada a parques · 4 días", "4 días", 520], ["Kennedy Space Center", "Día completo", 110], ["Compras en outlets con traslado", "5 h", 35]],
  bali: [["Templos y arrozales de Ubud", "Día completo", 70], ["Nusa Penida en lancha rápida", "Día completo", 105], ["Amanecer en el monte Batur", "6 h", 80]],
};

/** Busca y ordena. Todo se calcula en el navegador: la respuesta es inmediata. */
export function deskSearch(p: DeskParams): DeskResult {
  const D = DEST[p.dest],
    nights = nightsOf(p),
    want = mins(p.outH),
    wantB = mins(p.backH),
    d = fromIso(p.out),
    soon = (d.getTime() - Date.now()) / 864e5 < 7 ? 1.08 : 1,
    wk = d.getDay() === 0 || d.getDay() === 5 || d.getDay() === 6 ? 1.05 : 1;
  const flights: FlightOpt[] = [];
  // Cada aerolínea trae dos horarios; de cada vuelo se muestra la fuente más barata y lo que cobran las otras.
  [...new Set(D.air)].forEach((air, ai) => {
    [0, 1].forEach((v) => {
      const seed = `${p.dest}${air}${v}${p.out}`;
      const dep = DEPS[(Math.floor(hash(seed) * DEPS.length) + ai * 2 + v * 3) % DEPS.length],
        backDep = DEPS[(Math.floor(hash(seed + "b") * DEPS.length) + ai * 3 + v * 2 + 1) % DEPS.length];
      const stops = D.directo && ai === 0 ? 0 : 1;
      const base = D.vuelo * (1 + ai * 0.045 + (stops ? 0 : 0.06) + (hash(seed + "p") - 0.4) * 0.09) * soon * wk;
      const by = SRCS.map((src): [Source, number] => [src, Math.round((base * (src === "Portal público" ? 1.04 + hash(seed + src) * 0.03 : src === "GDS" ? 0.99 + hash(seed + src) * 0.035 : 1)) / 5) * 5]).sort((x, y) => x[1] - y[1]);
      const dur = Math.round((D.h + (stops ? 1.6 : 0)) * 60);
      flights.push({ id: `${air}-${v}`, air, src: by[0][0], alt: by.slice(1), dep, arr: clock(mins(dep) + dur), backDep, stops, pp: by[0][1], off: Math.abs(mins(dep) - want) + Math.abs(mins(backDep) - wantB), tags: [] });
    });
  });
  // Orden: precio más una penalización por alejarse de la hora pedida ($0,12 por minuto).
  const score = (f: FlightOpt): number => f.pp + f.off * 0.12;
  flights.sort((x, y) => score(x) - score(y));
  const cheap = flights.reduce((m, f) => (f.pp < m.pp ? f : m), flights[0]),
    close = flights.reduce((m, f) => (f.off < m.off ? f : m), flights[0]);
  flights[0].tags.push("Recomendado");
  if (cheap !== flights[0]) cheap.tags.push("Mejor precio");
  if (close !== flights[0] && close !== cheap) close.tags.push("Más cerca de tu hora");
  if (flights[0] === cheap) flights[0].tags.push("Mejor precio");

  const rooms = Math.ceil(p.pax / 2);
  const stays: StayOpt[] = D.hot.map((h, i) => {
    const total = Math.round(h[2] * nights * rooms);
    const par = parityOf(h[0]);
    return { id: "h" + i, n: h[0], stars: h[1], perk: h[3], total, ota: Math.round(total * (par === "undercut" ? 0.97 : par === "higher" ? 1.09 : 1.04)), tags: [] };
  });
  stays.sort((x, y) => x.total - y.total);
  if (stays.length) {
    stays[0].tags.push("Mejor precio");
    const top = stays.reduce((m, s) => (s.stars / s.total > m.stars / m.total ? s : m), stays[0]);
    const best = stays.find((s) => s.stars >= 5 && s !== stays[0]) ?? top;
    if (best !== stays[0]) best.tags.push("Mejor valorado");
  }
  const tours: TourOpt[] = (TOURS[p.dest] ?? []).map((t, i) => ({ id: "t" + i, n: t[0], dur: t[1], pp: t[2], tags: i === 0 ? ["Más pedido"] : [] }));
  const nDirect = flights.length,
    nGds = flights.length,
    nOta = flights.length;
  return {
    flights,
    stays,
    tours,
    nights,
    sources: [
      ["Tarifa directa", nDirect + stays.length],
      ["GDS", nGds],
      ["Portales públicos (OTA)", nOta + stays.length],
      [p.dest === "crucero" ? "Navieras" : "Hoteles", stays.length],
      ["Tours y actividades", tours.length],
    ],
  };
}

export const DESK_FIRST = "Quiero viajar el domingo a las 12 y regresar el otro domingo a las 12 a Cancún, 2 personas";
export const DESK_EXAMPLES = [
  "Crucero por el Caribe saliendo el viernes por la noche, una semana, para 2",
  "Madrid el 15 de enero a las 7 de la noche y volver el 28 de enero, 3 personas, máximo $6.000",
  "Galápagos mañana temprano, 4 noches, somos 4",
];
