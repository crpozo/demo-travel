/* Datos de negocio de "Explorar en 3D" (crucero, Galápagos y resort).
   Las escenas WebGL viven en `src/scenes3d/`. */
import type { SceneKey } from "@/views/explore/catalog";
import { cruisePorts } from "@/views/explore/cruiseRoute";

export type Amb = "dia" | "atardecer" | "noche";
export const AMBS: [Amb, string][] = [
  ["dia", "Día"],
  ["atardecer", "Atardecer"],
  ["noche", "Noche"],
];

export const isSceneKey = (x: unknown): x is SceneKey => x === "crucero" || x === "galapagos" || x === "resort";

/* ---------- Crucero Caribe ---------- */
export type DeckId = 12 | 9 | 6 | 0;
export type AddonId = "cabana" | "cena";
export type Addons = Partial<Record<AddonId, boolean>>;

export interface DeckAddon {
  id: AddonId;
  n: string;
  per: "viaje" | "persona";
  price: number;
}

export interface Deck {
  id: DeckId;
  n: string;
  sub: string;
  addon?: DeckAddon;
}

export const DECKS: Deck[] = [
  { id: 12, n: "Cubierta 12", sub: "Sol y piscina", addon: { id: "cabana", n: "Cabaña privada junto a la piscina", per: "viaje", price: 180 } },
  { id: 9, n: "Cubierta 9", sub: "Suites con balcón y cabinas" },
  { id: 6, n: "Cubierta 6", sub: "Restaurantes y teatro", addon: { id: "cena", n: "Cena de especialidad con show", per: "persona", price: 65 } },
  { id: 0, n: "Casco y ruta", sub: ["Miami", ...cruisePorts()].join(" · ") },
];

/** Cubiertas con un añadido opcional. */
export const ADDON_DECKS = DECKS.filter((d): d is Deck & { addon: DeckAddon } => !!d.addon);

export type CabinKey = "interior" | "vista" | "balcon";
/** [clave, nombre, índice de hotel/categoría en el catálogo]. */
export const CABINS: [CabinKey, string, number][] = [
  ["interior", "Interior", 0],
  ["vista", "Vista al mar", 1],
  ["balcon", "Suite con balcón", 2],
];
/** Cubierta en la que la maqueta y el catálogo sitúan las cabinas. */
export const CABIN_DECK: DeckId = 9;
/** Categorías de cabina disponibles en una cubierta. */
export const cabinsOnDeck = (id: DeckId): typeof CABINS => (id === CABIN_DECK ? CABINS : []);

/* ---------- Galápagos en yate ---------- */
export interface GalStop {
  isla: string;
  x: number;
  y: number;
  /** Título del día. */
  t: string;
  /** Descripción del día. */
  d: string;
  /** Avistamientos. */
  av: string[];
}

export const GAL_STOPS: GalStop[] = [
  { isla: "Baltra", x: 646, y: 212, t: "Llegada y bienvenida a bordo", d: "Vuelo Quito → Baltra, traslado al yate y primera navegación al atardecer.", av: ["Iguanas terrestres", "Fragatas"] },
  { isla: "Bartolomé", x: 540, y: 196, t: "Pináculo de Bartolomé", d: "Caminata al mirador volcánico y snorkel en la bahía.", av: ["Pingüinos de Galápagos", "Lobos marinos"] },
  { isla: "Santa Cruz", x: 612, y: 402, t: "Tortugas gigantes en la parte alta", d: "Reserva El Chato y visita a la Estación Charles Darwin.", av: ["Tortugas gigantes", "Pinzones de Darwin"] },
  { isla: "Isabela", x: 272, y: 444, t: "Humedales y bahía de Puerto Villamil", d: "Kayak en Las Tintoreras y paseo por los humedales.", av: ["Flamencos", "Tiburones de arrecife"] },
  { isla: "Baltra", x: 652, y: 228, t: "Regreso a Quito", d: "Desayuno a bordo, último paseo en panga y traslado al aeropuerto.", av: ["Piqueros de patas azules"] },
];

export interface Island {
  n: string;
  /** Centro [x, y] de la isla. */
  c: [number, number];
  d: string;
}

export const ISLANDS: Island[] = [
  { n: "Isabela", c: [235, 300], d: "M250,120 L300,150 L292,230 L332,300 L322,400 L262,470 L192,452 L172,382 L212,322 L182,262 L142,202 L152,150 Z" },
  { n: "Santiago", c: [468, 178], d: "M420,150 L500,138 L530,170 L512,212 L452,220 L418,190 Z" },
  { n: "Bartolomé", c: [540, 196], d: "M528,188 L548,184 L554,198 L538,206 Z" },
  { n: "Santa Cruz", c: [612, 330], d: "M560,262 L640,250 L700,292 L708,360 L664,412 L590,418 L548,372 L540,306 Z" },
  { n: "Baltra", c: [646, 214], d: "M632,198 L662,200 L664,226 L640,232 L628,216 Z" },
];

export type GalCabinKey = "doble" | "superior";
/** [clave, nombre, suplemento por persona]. */
export const GAL_CABINS: [GalCabinKey, string, number][] = [
  ["doble", "Cabina doble", 0],
  ["superior", "Cabina superior con ventanal", 380],
];

/* ---------- Resort & Suite ---------- */
export type ZoneId = "villas" | "boutique" | "piscina";

export interface Zone {
  id: ZoneId;
  n: string;
  sub: string;
  /** Suplemento por noche y habitación. */
  delta: number;
}

export const ZONES: Zone[] = [
  { id: "villas", n: "Villas frente al mar", sub: "Acceso directo a la arena, terraza privada", delta: 140 },
  { id: "boutique", n: "Edificio Boutique", sub: "Suites de diseño, piso alto con vista", delta: 60 },
  { id: "piscina", n: "Piscina infinita y Club de playa", sub: "Habitación a pasos de la piscina y del club", delta: 90 },
];

export type RoomViewKey = "mar" | "jardin";
/** [clave, nombre, suplemento por noche y habitación]. */
export const VIEWS3: [RoomViewKey, string, number][] = [
  ["mar", "Vista al mar", 0],
  ["jardin", "Vista al jardín", -35],
];
