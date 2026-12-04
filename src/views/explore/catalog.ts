/* Catálogo de "Explorar y Cotizar": temporadas, estilos de viaje y armado de paquetes. */
import type { DestKey, FlightOption, HotelOption, LineItem, SearchResult } from "@/types/agency";
import { DEST } from "@/data/seed";
import { buildItems, parseQuery, searchTrip, sum } from "@/lib/agency";
import { MESES } from "@/lib/format";

export type TravelStyle = "boutique" | "familiar" | "todo";
export type SceneKey = "crucero" | "galapagos" | "resort";

export interface ExploreInfo {
  season: string;
  /** Meses de temporada (0 = enero). */
  months: number[];
  clima: string;
  dias: string;
  noches: number;
  mes: string;
  scene: SceneKey | null;
  blurb: string;
  /** Posición de la etiqueta en el mapa: [dx, dy, anclaje]. */
  lab: [number, number, "start" | "end"];
}

export const EXPLORE: Record<DestKey, ExploreInfo> = {
  cancun: { season: "Diciembre a abril", months: [11, 0, 1, 2, 3], clima: "28 °C · seco y soleado", dias: "6 a 8 noches", noches: 7, mes: "Febrero", scene: "resort", blurb: "Playas de arena blanca y hoteles todo incluido, con vuelo directo de 5 h 30.", lab: [-10, 4, "end"] },
  crucero: { season: "Noviembre a abril", months: [10, 11, 0, 1, 2, 3], clima: "27 °C · mar en calma", dias: "7 a 8 noches", noches: 8, mes: "Febrero", scene: "crucero", blurb: "Salida desde Miami con escalas en Bahamas y Cozumel; un solo equipaje para toda la semana.", lab: [10, -6, "start"] },
  puntacana: { season: "Diciembre a abril", months: [11, 0, 1, 2, 3], clima: "27 °C · brisa del Atlántico", dias: "5 a 7 noches", noches: 6, mes: "Marzo", scene: "resort", blurb: "Resorts frente al mar, ideales para familias y parejas.", lab: [10, 4, "start"] },
  galapagos: { season: "Diciembre a mayo · agua más cálida", months: [11, 0, 1, 2, 3, 4], clima: "26 °C", dias: "4 a 7 noches", noches: 5, mes: "Marzo", scene: "galapagos", blurb: "Fauna única a 2 h 30 de Quito, en yate de expedición o en hotel boutique.", lab: [-10, 4, "end"] },
  madrid: { season: "Abril a junio y septiembre a octubre", months: [3, 4, 5, 8, 9], clima: "21 °C", dias: "6 a 9 noches", noches: 7, mes: "Mayo", scene: null, blurb: "Vuelo directo desde Quito; museos, tapas y escapadas a Toledo y Segovia.", lab: [10, 4, "start"] },
  dubai: { season: "Noviembre a marzo", months: [10, 11, 0, 1, 2], clima: "26 °C · seco", dias: "5 a 7 noches", noches: 6, mes: "Noviembre", scene: null, blurb: "Desierto, rascacielos y playas privadas, con una escala.", lab: [-10, 4, "end"] },
};
export const EXKEYS = Object.keys(EXPLORE);
export const STYLES: [TravelStyle, string][] = [
  ["boutique", "Boutique"],
  ["familiar", "Familiar"],
  ["todo", "Todo incluido"],
];
export const SCENES: Record<SceneKey, { n: string; dest: DestKey }> = { crucero: { n: "Crucero Caribe", dest: "crucero" }, galapagos: { n: "Galápagos", dest: "galapagos" }, resort: { n: "Resort", dest: "cancun" } };

/** Filtros del buscador. */
export interface ExploreFilters {
  ad: number;
  ni: number;
  style: TravelStyle;
  mes?: string;
  max?: number;
  dest?: DestKey | null;
  hint?: RegExp | null;
  tag?: string | null;
}

export const PROFILES: { id: string | null; n: string; f: Pick<ExploreFilters, "ad" | "ni" | "style">; why: string }[] = [
  { id: "sofia", n: "Sofía Guerrero", f: { ad: 2, ni: 0, style: "boutique" }, why: "prefiere hoteles boutique y vuelos de mañana" },
  { id: "cordero", n: "Familia Cordero", f: { ad: 2, ni: 2, style: "familiar" }, why: "viaja con 2 niños y busca todo resuelto" },
  { id: null, n: "Invitado", f: { ad: 2, ni: 0, style: "todo" }, why: "es su primera visita" },
];
export const QUICK = ["Crucero por el Caribe en febrero para 2 desde Quito", "Galápagos en yate boutique", "Playa todo incluido con niños en julio", "Madrid en mayo, máximo $4.000 por persona"];

export interface ParityRow {
  /** Tarifa directa Marketing VIP. */
  mv: number;
  gds: number;
  /** Portales públicos (OTA). */
  ota: number;
  /** Días de cancelación gratuita. */
  cancel: number;
}

export function parityRow(it: { tot: number; h: HotelOption }): ParityRow {
  const mv = it.tot,
    p = it.h.parity,
    r10 = (x: number) => Math.round(x / 10) * 10;
  const gds = r10(mv * 1.035),
    ota = r10(mv * (p === "undercut" ? 1.06 : p === "higher" ? 0.965 : 1.005));
  const cancel = it.h.st >= 5 ? 30 : 14;
  return { mv, gds, ota, cancel };
}

export function styleHotel(k: DestKey, st: TravelStyle, hint?: RegExp | null): number {
  const hs = DEST[k].hot,
    find = (re: RegExp) => hs.findIndex((h) => re.test(h[0] + " " + h[3]));
  if (hint) {
    const i = find(hint);
    if (i >= 0) return i;
  }
  const i = st === "boutique" ? find(/boutique|villa|ryokan|suite/i) : st === "familiar" ? find(/niños|familiar|familia|parque|cocina/i) : find(/todo incluido/i);
  return i >= 0 ? i : st === "boutique" ? 2 : st === "familiar" ? 0 : 1;
}

/** Paquete armado para un destino con los filtros actuales. */
export interface ExplorePkg {
  id: string;
  k: DestKey;
  /** Índice del hotel elegido. */
  h: number;
  /** Índice del vuelo elegido. */
  f: number;
  r: SearchResult;
  items: LineItem[];
  tot: number;
  /** Precio por persona. */
  pp: number;
  hotel: HotelOption;
  flight: FlightOption;
  par: ParityRow;
  inSeason: boolean;
  over: boolean;
}

export function explorePkg(k: DestKey, F: ExploreFilters, h?: number, f?: number): ExplorePkg {
  const E = EXPLORE[k],
    pax = F.ad + F.ni;
  const r = searchTrip({ dest: k, mes: F.mes || E.mes, ad: F.ad, ni: F.ni, noches: E.noches });
  const hi = h === undefined ? styleHotel(k, F.style, F.hint) : h,
    fi = f ?? (r.d.directo ? 1 : 2);
  const items = buildItems(r, { f: fi, h: hi }),
    tot = sum(items, (l) => l.sellPrice);
  const par = parityRow({ tot, h: r.hotels[hi] });
  const mi = MESES.findIndex((m) => m.toLowerCase() === r.mes.toLowerCase());
  return { id: k + "-" + hi, k, h: hi, f: fi, r, items, tot, pp: Math.round(tot / pax), hotel: r.hotels[hi], flight: r.flights[fi], par, inSeason: E.months.includes(mi), over: F.max ? Math.round(tot / pax) > F.max : false };
}

/** Opción más económica del destino con los filtros actuales (el «desde» real). */
export function minPkg(k: DestKey, F: ExploreFilters): ExplorePkg {
  return DEST[k].hot.map((_, h) => explorePkg(k, F, h)).reduce((a, b) => (b.pp < a.pp ? b : a));
}

/** Interpreta la búsqueda en lenguaje natural sobre los filtros actuales. */
export function parseExplore(text: string, base: ExploreFilters): ExploreFilters {
  const q = parseQuery(text),
    F: ExploreFilters = { ...base, dest: null, hint: null, tag: null };
  if (/crucero/i.test(text)) F.dest = "crucero";
  else if (q.dest && EXPLORE[q.dest]) F.dest = q.dest;
  else if (/madrid|españa|espana/i.test(text)) F.dest = "madrid";
  if (q.mes) F.mes = q.mes;
  const para = text.match(/para (\d)/i);
  if (q.ad) F.ad = q.ad;
  else if (para) F.ad = +para[1];
  if (q.ni) F.ni = q.ni;
  else if (/niñ/i.test(text)) F.ni = 2;
  if (/todo incluido/i.test(text)) F.style = "todo";
  else if (/boutique/i.test(text)) F.style = "boutique";
  else if (/niñ|famil/i.test(text)) F.style = "familiar";
  if (/yate/i.test(text)) F.hint = /yate/i;
  if (!F.dest && q.tag) F.tag = q.tag;
  const pp = text.match(/m[aá]ximo\s*\$?\s?(\d{1,2})[.,]?(\d{3})/i);
  if (pp) F.max = +(pp[1] + pp[2]);
  else if (q.max) F.max = Math.round(q.max / Math.max(1, F.ad + F.ni));
  return F;
}
