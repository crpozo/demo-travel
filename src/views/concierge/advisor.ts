/* Asistencia del Concierge sobre la propuesta activa: reglas locales que leen el catálogo
   y el cálculo de precios de la cotización (sin servicios externos). Devuelve texto, una
   pregunta por el dato que falta o una tarjeta de cambio con la selección actual y la alternativa. */
import { buildItems, parseQuery, sum } from "@/lib/agency";
import { fmt } from "@/lib/format";
import type { LineItem, SearchResult } from "@/types/agency";
import { parityRow } from "@/views/explore/catalog";
import type { Selection } from "./types";

/** Una opción de la propuesta con su precio y condiciones. */
export interface AdviceSide {
  tag: string;
  sel: Selection;
  title: string;
  sub: string;
  flight: string;
  total: number;
  /** Días de cancelación gratuita. */
  cancel: number;
  stars: number;
}

export interface Advice {
  head: string;
  current: AdviceSide;
  alt: AdviceSide | null;
  /** Efecto sobre el total (alternativa − actual). */
  diff: number;
  /** Frase del efecto bajo las tarjetas (p. ej. cuánto falta para el tope). */
  effect: string;
  /** Selección que se aplica con «Aplicar cambio»; null si no hay nada que elegir. */
  apply: Selection | null;
  /** La alternativa no cumple lo pedido (p. ej. sigue sobre el tope). */
  short?: boolean;
}

export type Answer = { kind: "text"; text: string; chips?: string[] } | { kind: "ask"; text: string; chips: string[] } | { kind: "card"; text: string; advice: Advice; chips?: string[] };

export interface AdviceCtx {
  r: SearchResult;
  sel: Selection;
  extras: LineItem[];
}

const norm = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const STOP = new Set(["con", "del", "los", "las", "una", "the", "hotel", "cabina", "por", "para", "que"]);

/** Nombre corto de la opción de alojamiento: lo que va tras "·" (categoría de cabina) o el nombre completo. */
export const shortHotel = (n: string): string => {
  const p = n.split(" · ");
  const s = p.length > 1 ? p[p.length - 1] : n;
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** Alojamiento de la propuesta que el texto nombra (por las palabras de su nombre). */
function hotelIn(text: string, r: SearchResult): number {
  const t = " " + norm(text) + " ";
  let best = -1,
    score = 0;
  r.hotels.forEach((h, i) => {
    const words = norm(shortHotel(h.n))
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !STOP.has(w));
    const hit = words.filter((w) => t.includes(" " + w) || t.includes(w + " ")).length;
    const sc = words.length ? hit / words.length : 0;
    if (hit > 0 && sc > score) {
      score = sc;
      best = i;
    }
  });
  return best;
}

export const totalOf = (c: AdviceCtx, sel: Selection): number => sum(buildItems(c.r, sel).concat(c.extras), (l) => l.sellPrice);

function side(c: AdviceCtx, sel: Selection, tag: string): AdviceSide {
  const h = c.r.hotels[sel.h],
    f = c.r.flights[sel.f],
    total = totalOf(c, sel);
  return { tag, sel, title: shortHotel(h.n), sub: h.perk, flight: `${f.air} · ${f.esc ? f.esc + " escala" + (f.esc > 1 ? "s" : "") : "directo"}`, total, cancel: parityRow({ tot: total, h }).cancel, stars: h.st };
}

/** Minúscula inicial para insertar una descripción del catálogo dentro de una frase (sin tocar nombres propios). */
const lc1 = (t: string) => (/^\d/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
const same = (a: Selection, b: Selection) => a.f === b.f && a.h === b.h;
const signed = (n: number) => (n < 0 ? "−" : "+") + fmt(Math.abs(n));
const isCruise = (r: SearchResult) => /crucero/i.test(r.d.n);
const stayWord = (r: SearchResult) => (isCruise(r) ? "cabina" : "hotel");

function card(c: AdviceCtx, alt: Selection, head: string, effect?: string, altTag?: string): Answer {
  const cur = side(c, c.sel, "Selección actual"),
    a = side(c, alt, altTag ?? "Alternativa"),
    diff = a.total - cur.total;
  const bits: string[] = [];
  if (a.cancel !== cur.cancel) bits.push(`la cancelación gratuita pasa de ${cur.cancel} a ${a.cancel} días antes`);
  if (alt.f !== c.sel.f) bits.push(`el vuelo cambia a ${a.flight}`);
  const text = head + (bits.length ? " Ten en cuenta: " + bits.join(" y ") + "." : "");
  return { kind: "card", text, advice: { head, current: cur, alt: a, diff, effect: effect ?? `${signed(diff)} sobre el total · nuevo total ${fmt(a.total)}`, apply: alt, short: !!altTag } };
}

/** Todas las combinaciones de vuelo y alojamiento de la propuesta. */
const combos = (r: SearchResult): Selection[] => r.flights.flatMap((_, f) => r.hotels.map((__, h) => ({ f, h })));

function amountIn(text: string): number | null {
  const q = parseQuery(text);
  if (q.max) return q.max;
  const m = text.match(/\$\s?(\d{3,6})\b/) || text.match(/\b(\d{4,6})\b/);
  return m ? +m[1] : null;
}

const paxIn = (text: string): number | null => {
  const m = norm(text).match(/para (?:los |las )?(\d+|dos|tres|cuatro|cinco|seis)\b/);
  if (!m) return null;
  return ({ dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 } as Record<string, number>)[m[1]] || +m[1];
};

/** Tope de presupuesto que el viajero indica en el texto, si lo hay. */
export const budgetIn = (text: string): number | null => (/maxim|presupuesto|tope|limite/.test(norm(text)) ? amountIn(text) : null);

/** Qué puede resolver la asistencia sobre una propuesta abierta. */
export const HELP_CHIPS = ["Baja el total, pero conserva la vista al mar", "¿Qué gano con el balcón?", "Mi máximo es $4.000 para dos", "¿Qué incluyen los traslados?"];

/** Interpreta la petición sobre la propuesta activa. `null` = no es una petición sobre la propuesta. */
export function advise(text: string, c: AdviceCtx): Answer | null {
  const t = norm(text),
    { r, sel } = c,
    pax = r.ad + r.ni,
    curTotal = totalOf(c, sel),
    curH = r.hotels[sel.h];

  /* ---- qué incluye ---- */
  if (/traslad/.test(t)) {
    const it = buildItems(r, sel).find((l) => l.kind === "traslados");
    if (!it) return { kind: "text", text: "Esta propuesta no lleva traslados." };
    const where = isCruise(r) ? `entre el aeropuerto (${r.d.c}) y el puerto de embarque` : `entre el aeropuerto (${r.d.c}) y tu hotel`;
    return { kind: "text", text: `Tu propuesta a ${r.d.n} incluye traslados de ida y vuelta ${where} para ${pax} ${pax === 1 ? "viajero" : "viajeros"}, operados por ${it.supplier}. Son ${fmt(it.sellPrice)} (${fmt(it.sellPrice / pax)} por viajero) y ya están dentro del total de ${fmt(curTotal)}.` };
  }
  if (/incluy|incluid/.test(t)) {
    const its = buildItems(r, sel).concat(c.extras);
    return { kind: "text", text: `Tu propuesta de ${fmt(curTotal)} incluye:\n` + its.map((l) => `· ${l.desc}: ${fmt(l.sellPrice)}`).join("\n") };
  }

  /* ---- presupuesto total ---- */
  if (/maxim|presupuesto|tope|no (quiero |puedo )?(pasar|gastar)|hasta \$|limite/.test(t)) {
    const max = amountIn(text);
    if (!max) return { kind: "ask", text: "¿Cuál es tu tope total para el viaje? Dime la cifra y busco las opciones que entren.", chips: ["Mi máximo es " + fmt(Math.round((curTotal * 0.9) / 100) * 100), "Mi máximo es " + fmt(Math.round((curTotal * 0.75) / 100) * 100)] };
    const n = paxIn(text);
    if (n && n !== pax) return { kind: "ask", text: `Tu propuesta es para ${pax} viajeros y me hablas de ${n}. ¿El tope de ${fmt(max)} es para los ${pax}, o prefieres que cotice de nuevo para ${n}?`, chips: [`Mi máximo es ${fmt(max)} para ${pax}`, `${r.d.n} en ${r.mes.toLowerCase()}, ${n} adultos, máximo ${fmt(max)}`] };
    if (curTotal <= max) return { kind: "card", text: `Tu selección actual ya entra en tu tope de ${fmt(max)}: te quedan ${fmt(max - curTotal)} de margen.`, advice: { head: `Dentro de tu tope de ${fmt(max)}`, current: side(c, sel, "Selección actual"), alt: null, diff: 0, effect: `${fmt(max - curTotal)} por debajo de tu tope`, apply: null } };
    const all = combos(r).map((s) => ({ s, tot: totalOf(c, s) }));
    const fits = all.filter((x) => x.tot <= max).sort((a, b) => Number(b.s.h === sel.h) - Number(a.s.h === sel.h) || Number(b.s.f === sel.f) - Number(a.s.f === sel.f) || b.tot - a.tot);
    if (fits.length) {
      const b = fits[0];
      const what = b.s.h !== sel.h ? `la ${stayWord(r)} ${shortHotel(r.hotels[b.s.h].n).toLowerCase()}` : `el vuelo de ${r.flights[b.s.f].air}`;
      return card(c, b.s, `${fits.length === 1 ? "Hay 1 combinación" : `Hay ${fits.length} combinaciones`} dentro de ${fmt(max)} para ${pax}. La más parecida a lo que elegiste cambia a ${what}: ${fmt(b.tot)} en total, ${fmt(max - b.tot)} por debajo de tu tope.`);
    }
    const near = all.sort((a, b) => a.tot - b.tot)[0];
    return card(c, near.s, `Ninguna opción de esta propuesta entra en ${fmt(max)} para ${pax}. La más cercana cuesta ${fmt(near.tot)}: faltan ${fmt(near.tot - max)} para tu tope.`, `Faltan ${fmt(near.tot - max)} para tu tope de ${fmt(max)} · total ${fmt(near.tot)}`, "Opción más cercana");
  }

  /* ---- comparar dos opciones ---- */
  if (/que gano|que pierdo|diferencia|compar|vale la pena|que tiene|conviene/.test(t)) {
    const hi = hotelIn(text, r);
    if (hi < 0) return { kind: "ask", text: `¿Qué opciones quieres que compare? Dime cuál te interesa frente a tu ${stayWord(r)} actual (${shortHotel(curH.n).toLowerCase()}).`, chips: r.hotels.filter((_, i) => i !== sel.h).map((h) => `¿Qué gano con ${shortHotel(h.n).toLowerCase()}?`) };
    // Si ya tiene esa opción, se compara con la categoría inmediatamente inferior.
    const other = hi !== sel.h ? sel.h : hi > 0 ? hi - 1 : hi + 1;
    if (!r.hotels[other]) return { kind: "text", text: "Esta propuesta solo tiene una opción de alojamiento." };
    const a = side(c, { f: sel.f, h: other }, other === sel.h ? "Selección actual" : "Alternativa"),
      b = side(c, { f: sel.f, h: hi }, hi === sel.h ? "Selección actual" : "Alternativa"),
      d = b.total - a.total;
    const cur = other === sel.h ? a : b,
      alt = other === sel.h ? b : a;
    const cond = a.cancel !== b.cancel ? ` y cancelación gratuita hasta ${b.cancel} días antes en lugar de ${a.cancel}` : "";
    const head = `Con ${b.title.toLowerCase()} tienes: ${lc1(b.sub)}${b.stars !== a.stars ? `, categoría ${b.stars} estrellas` : ""}${cond}. Frente a ${a.title.toLowerCase()} (${lc1(a.sub)}) son ${fmt(Math.abs(d))} ${d >= 0 ? "más" : "menos"} en total, ${fmt(Math.abs(d) / pax)} por viajero.`;
    return { kind: "card", text: head, advice: { head, current: cur, alt, diff: alt.total - cur.total, effect: `${signed(alt.total - cur.total)} sobre el total · nuevo total ${fmt(alt.total)}`, apply: alt.sel } };
  }

  /* ---- bajar el total ---- */
  if (/baja|rebaj|mas barat|economic|reduc|ahorr|menos (caro|costoso)|abarat/.test(t)) {
    const keeps = /conserv|manten|sin perder|sin quitar|pero (con|quiero|que)|dej(a|ando)/.test(t);
    const after = text.split(/conserva\w*|mant[eé]n\w*|sin perder|sin quitar|pero/i).pop() || "";
    const keep = keeps ? hotelIn(after, r) : -1;
    if (keeps && keep < 0 && !/vuelo|aerolinea/.test(norm(after))) return { kind: "ask", text: `¿Qué quieres conservar: tu ${stayWord(r)} (${shortHotel(curH.n).toLowerCase()}) o el vuelo? Con ese dato busco dónde ahorrar.`, chips: [`Baja el total, pero conserva ${shortHotel(curH.n).toLowerCase()}`, "Baja el total, pero conserva el vuelo"] };
    const cheaperFlight = r.flights.map((_, f) => ({ f, h: sel.h })).sort((a, b) => totalOf(c, a) - totalOf(c, b))[0];
    if (keep >= 0) {
      const target: Selection = { f: sel.f, h: keep };
      if (keep !== sel.h && totalOf(c, target) < curTotal) {
        const k = r.hotels[keep];
        return card(c, target, `Puedes bajar ${fmt(curTotal - totalOf(c, target))} pasando a ${shortHotel(k.n).toLowerCase()}: conservas ${lc1(k.perk)} y dejas ${lc1(curH.perk)}.`);
      }
      // Ya está en la opción que quiere conservar: el ahorro posible está en el vuelo.
      const fl: Selection = { f: cheaperFlight.f, h: keep };
      if (totalOf(c, fl) < curTotal) return card(c, fl, `Para conservar ${shortHotel(r.hotels[keep].n).toLowerCase()}, el ahorro está en el vuelo: con ${r.flights[fl.f].air} bajas ${fmt(curTotal - totalOf(c, fl))}.`);
      return { kind: "text", text: `Con ${shortHotel(r.hotels[keep].n).toLowerCase()} ya tienes el total más bajo de esta propuesta: ${fmt(curTotal)}.` };
    }
    if (keeps) {
      // Conserva el vuelo: se baja de categoría de alojamiento.
      const lower = r.hotels.map((_, h) => ({ f: sel.f, h })).filter((s) => totalOf(c, s) < curTotal).sort((a, b) => totalOf(c, b) - totalOf(c, a))[0];
      if (lower) return card(c, lower, `Conservando tu vuelo, la siguiente ${stayWord(r)} más económica es ${shortHotel(r.hotels[lower.h].n).toLowerCase()}: bajas ${fmt(curTotal - totalOf(c, lower))}.`);
      return { kind: "text", text: `Con tu vuelo actual ya tienes la ${stayWord(r)} más económica: ${fmt(curTotal)}.` };
    }
    const cheaper = combos(r)
      .filter((s) => totalOf(c, s) < curTotal && (s.h === sel.h || s.f === sel.f))
      .sort((a, b) => Number(b.h === sel.h) - Number(a.h === sel.h) || totalOf(c, a) - totalOf(c, b))[0];
    if (!cheaper) return { kind: "text", text: `Tu selección ya es la más económica de esta propuesta: ${fmt(curTotal)}.` };
    return card(c, cheaper, cheaper.h === sel.h ? `Sin tocar tu ${stayWord(r)}, con ${r.flights[cheaper.f].air} bajas ${fmt(curTotal - totalOf(c, cheaper))}.` : `La forma de bajar el total es pasar a ${shortHotel(r.hotels[cheaper.h].n).toLowerCase()}: ${fmt(curTotal - totalOf(c, cheaper))} menos.`);
  }
  return null;
}

/** La selección de la tarjeta ya es la vigente. */
export const isApplied = (a: Advice, sel: Selection): boolean => !!a.apply && same(a.apply, sel);
