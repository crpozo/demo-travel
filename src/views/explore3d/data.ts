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
  /** Programa del día: [hora, actividad, detalle]. */
  plan: [string, string, string][];
  /** Lo que ya está incluido ese día. */
  incl: string[];
  /** Esfuerzo físico del día. */
  nivel: string;
  /** Foto del catálogo que ilustra el día (si hay una adecuada). */
  foto?: "galapagosYate" | "galapagosIslas" | "galapagosTortuga";
}

export const GAL_STOPS: GalStop[] = [
  {
    isla: "Baltra", x: 646, y: 212, t: "Llegada y bienvenida a bordo", d: "Vuelo Quito → Baltra, traslado al yate y primera navegación al atardecer.", av: ["Iguanas terrestres", "Fragatas"], nivel: "Suave", foto: "galapagosYate",
    plan: [
      ["07:30", "Vuelo Quito → Baltra", "Sale de Quito con escala técnica en Guayaquil; a bordo llenas la tarjeta de control de tránsito."],
      ["10:40", "Llegada y traslado al yate", "Tu guía naturalista te recibe en el aeropuerto. Bus al muelle y panga hasta el Yate Anahí."],
      ["12:30", "Almuerzo y charla de seguridad", "Asignación de cabinas, entrega de equipo de snorkel y explicación de las reglas del Parque Nacional."],
      ["15:00", "Playa Las Bachas", "Primera caminata sobre arena blanca: lagunas con flamencos y nidos de tortuga marina."],
      ["18:30", "Brindis del capitán", "Navegación al atardecer hacia Bartolomé y cena de bienvenida en cubierta."],
    ],
    incl: ["Vuelo y traslados", "Almuerzo y cena", "Equipo de snorkel"],
  },
  {
    isla: "Bartolomé", x: 540, y: 196, t: "Pináculo de Bartolomé", d: "Caminata al mirador volcánico y snorkel en la bahía.", av: ["Pingüinos de Galápagos", "Lobos marinos"], nivel: "Moderado", foto: "galapagosIslas",
    plan: [
      ["06:30", "Subida al mirador", "372 escalones de madera entre conos de lava hasta la vista más fotografiada del archipiélago."],
      ["09:30", "Snorkel junto al Pináculo", "Aguas tranquilas con pingüinos, rayas y peces de arrecife; el guía entra contigo."],
      ["12:30", "Almuerzo a bordo", "Navegación corta hacia la bahía Sullivan mientras se sirve el almuerzo."],
      ["15:00", "Campo de lava de Sullivan", "Caminata sobre lava cordada de 1897: formas intactas y cactus pioneros."],
      ["19:00", "Charla del naturalista", "Repaso de lo visto y plan del día siguiente antes de la cena."],
    ],
    incl: ["Todas las comidas", "Guía naturalista bilingüe", "Trajes cortos de neopreno"],
  },
  {
    isla: "Santa Cruz", x: 612, y: 402, t: "Tortugas gigantes en la parte alta", d: "Reserva El Chato y visita a la Estación Charles Darwin.", av: ["Tortugas gigantes", "Pinzones de Darwin"], nivel: "Suave",
    plan: [
      ["08:00", "Desembarco en Puerto Ayora", "Panga al muelle y bus hacia la parte alta de la isla, entre bosques de scalesia."],
      ["09:30", "Reserva El Chato", "Caminas entre tortugas gigantes en libertad y entras a un túnel de lava de 400 metros."],
      ["12:30", "Almuerzo en una finca local", "Cocina de la isla con productos de la zona, incluida en la tarifa."],
      ["15:00", "Estación Charles Darwin", "Centro de crianza de tortugas: conoces el programa que recuperó la especie."],
      ["17:00", "Tiempo libre en Puerto Ayora", "Paseo por el malecón y el muelle de pescadores antes de volver al yate."],
    ],
    incl: ["Todas las comidas", "Transporte terrestre", "Entrada a la reserva"],
  },
  {
    isla: "Isabela", x: 272, y: 444, t: "Humedales y bahía de Puerto Villamil", d: "Kayak en Las Tintoreras y paseo por los humedales.", av: ["Flamencos", "Tiburones de arrecife"], nivel: "Moderado", foto: "galapagosTortuga",
    plan: [
      ["07:30", "Kayak en Las Tintoreras", "Remas por canales de lava donde descansan tiburones de arrecife y lobos marinos."],
      ["10:00", "Snorkel en la bahía", "Tortugas marinas, rayas e iguanas que se alimentan bajo el agua."],
      ["12:30", "Almuerzo a bordo", "Descanso en cubierta frente a Puerto Villamil."],
      ["15:00", "Sendero de los humedales", "Pasarelas entre manglares y lagunas con flamencos; llega hasta el Muro de las Lágrimas."],
      ["18:30", "Cena de despedida", "Última noche a bordo, con navegación de regreso hacia Baltra."],
    ],
    incl: ["Todas las comidas", "Kayaks y equipo de snorkel", "Guía naturalista bilingüe"],
  },
  {
    isla: "Baltra", x: 652, y: 228, t: "Regreso a Quito", d: "Desayuno a bordo, último paseo en panga y traslado al aeropuerto.", av: ["Piqueros de patas azules"], nivel: "Suave", foto: "galapagosYate",
    plan: [
      ["06:30", "Paseo en panga por Seymour Norte", "Colonias de piqueros de patas azules y fragatas desde el agua, con la primera luz."],
      ["08:00", "Desayuno y salida del yate", "La tripulación lleva tu equipaje al muelle."],
      ["09:30", "Traslado al aeropuerto de Baltra", "Tu guía te acompaña hasta el mostrador de la aerolínea."],
      ["11:20", "Vuelo Baltra → Quito", "Llegada a Quito a media tarde, con traslado incluido si lo contrataste."],
    ],
    incl: ["Desayuno", "Traslados", "Vuelo de regreso"],
  },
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
