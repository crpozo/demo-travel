/* Constantes de las maquetas de "Explorar en 3D" (crucero, Galápagos y resort).
   Implementación CSS-3D del prototipo; se reemplazará por Three.js / React Three Fiber. */
import type { SceneKey } from "@/views/explore/catalog";

/** Cámara de la maqueta: inclinación (rx) y giro (rz) en grados. */
export interface Cam {
  rx: number;
  rz: number;
}

/** Envuelve una acción para ignorarla si el gesto fue un arrastre. */
export type ClickGuard = (fn: () => void) => () => void;

export type Amb = "dia" | "atardecer" | "noche";
export const AMBS: [Amb, string][] = [
  ["dia", "Día"],
  ["atardecer", "Atardecer"],
  ["noche", "Noche"],
];

export const CAM0: Record<SceneKey, Cam> = { crucero: { rx: 58, rz: -28 }, galapagos: { rx: 48, rz: -8 }, resort: { rx: 56, rz: -18 } };

export const isSceneKey = (x: unknown): x is SceneKey => x === "crucero" || x === "galapagos" || x === "resort";

/* ---------- Crucero Caribe ---------- */
export const SHIP_D = "M24,30 L420,30 Q536,38 554,90 Q536,142 420,150 L24,150 Q12,150 12,138 L12,42 Q12,30 24,30 Z";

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
  cam: Cam;
  addon?: DeckAddon;
}

export const DECKS: Deck[] = [
  { id: 12, n: "Cubierta 12", sub: "Sol y piscina", cam: { rx: 50, rz: -18 }, addon: { id: "cabana", n: "Cabaña privada junto a la piscina", per: "viaje", price: 180 } },
  { id: 9, n: "Cubierta 9", sub: "Suites con balcón y cabinas", cam: { rx: 56, rz: -42 } },
  { id: 6, n: "Cubierta 6", sub: "Restaurantes y teatro", cam: { rx: 60, rz: 24 }, addon: { id: "cena", n: "Cena de especialidad con show", per: "persona", price: 65 } },
  { id: 0, n: "Casco y ruta", sub: "Miami · Cozumel · Gran Caimán · Nassau", cam: { rx: 34, rz: 0 } },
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

/** [puerto, x, y]. */
export const PORTS: [string, number, number][] = [
  ["Miami", 150, 90],
  ["Cozumel", 90, 440],
  ["Gran Caimán", 470, 470],
  ["Nassau", 770, 120],
];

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

export interface Pt {
  x: number;
  y: number;
}

/** Punto del tramo i → i+1 del recorrido (curva cuadrática) en t ∈ [0, 1]; `c` es el punto de control. */
export function legPt(i: number, t: number): Pt & { c: Pt } {
  const a = GAL_STOPS[i],
    b = GAL_STOPS[i + 1],
    mx = (a.x + b.x) / 2,
    my = (a.y + b.y) / 2,
    dx = b.x - a.x,
    dy = b.y - a.y,
    L = Math.hypot(dx, dy) || 1,
    cx = mx - (dy / L) * 50,
    cy = my + (dx / L) * 50,
    u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y, c: { x: cx, y: cy } };
}

/* ---------- Resort & Suite ---------- */
export type ZoneId = "villas" | "boutique" | "piscina";

export interface Zone {
  id: ZoneId;
  n: string;
  sub: string;
  /** Suplemento por noche y habitación. */
  delta: number;
  cam: Cam;
}

export const ZONES: Zone[] = [
  { id: "villas", n: "Villas frente al mar", sub: "Acceso directo a la arena, terraza privada", delta: 140, cam: { rx: 54, rz: -14 } },
  { id: "boutique", n: "Edificio Boutique", sub: "Suites de diseño, piso alto con vista", delta: 60, cam: { rx: 50, rz: 34 } },
  { id: "piscina", n: "Piscina infinita y Club de playa", sub: "Habitación a pasos de la piscina y del club", delta: 90, cam: { rx: 62, rz: -2 } },
];

/** Posición [x, y, z] de la etiqueta de cada zona, en el orden de ZONES. */
export const ZONE_PINS: [number, number, number][] = [
  [-80, -80, 60],
  [245, 120, 150],
  [-40, 100, 60],
];

export type RoomViewKey = "mar" | "jardin";
/** [clave, nombre, suplemento por noche y habitación]. */
export const VIEWS3: [RoomViewKey, string, number][] = [
  ["mar", "Vista al mar", 0],
  ["jardin", "Vista al jardín", -35],
];
