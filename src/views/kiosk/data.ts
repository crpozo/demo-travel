/* Datos ilustrativos del kiosco UIO: estados de vuelo de la demo y viajeros simulados. */
import type { DestKey, SemKey } from "@/types/agency";

export type FlightKey = "ontime" | "delayed" | "tight";

export interface KioskOffer {
  kind: string;
  title: string;
  body: string;
  price: string;
  benefit: string;
}

export interface KioskFlight {
  board: string;
  tab: string;
  st: SemKey;
  code: string;
  route: string;
  gate: string;
  time: string;
  status: string;
  note: string;
  destKey: DestKey;
  offer: KioskOffer;
}

export const FLIGHTS: Record<FlightKey, KioskFlight> = {
  ontime: {
    board: "A TIEMPO",
    tab: "A tiempo",
    st: "ok",
    code: "AV 8374",
    route: "UIO → MIA",
    gate: "Puerta A4",
    time: "13:45",
    status: "Vuelo a tiempo",
    note: "Embarque 13:05",
    destKey: "crucero",
    offer: {
      kind: "Paquete exprés",
      title: "Crucero por el Caribe desde Miami",
      body: "8 noches con cabina con balcón y traslado puerto–aeropuerto. Reserva desde el avión por WhatsApp.",
      price: "desde $2.920 por persona",
      benefit: "Paquete exprés Caribe",
    },
  },
  delayed: {
    board: "DEMORADO +1H40",
    tab: "Demorado",
    st: "warn",
    code: "KL 752",
    route: "UIO → AMS → ATH",
    gate: "Puerta A9",
    time: "15:20",
    status: "Vuelo demorado +1h 40m",
    note: "Nueva salida 17:00",
    destKey: "grecia",
    offer: {
      kind: "Asistencia inmediata",
      title: "Acceso a Sala VIP + reprotección asistida",
      body: "Tu conexión a Atenas queda en riesgo. Un asesor revisa la reprotección con KLM mientras esperas en la sala.",
      price: "Sin costo para clientes Marketing VIP",
      benefit: "Sala VIP + reprotección",
    },
  },
  tight: {
    board: "CONEXIÓN 45 MIN",
    tab: "Conexión ajustada",
    st: "bad",
    code: "CM 432",
    route: "UIO → PTY → CUN",
    gate: "Puerta A2",
    time: "11:10",
    status: "Conexión ajustada · 45 min en PTY",
    note: "Llegada PTY 13:05 · sale 13:50",
    destKey: "cancun",
    offer: {
      kind: "Beneficio VIP",
      title: "Fast track y asistencia de conexión en Tocumen",
      body: "Un agente te espera en la puerta para llevarte a la conexión a Cancún. Si la pierdes, te reprotegemos sin costo.",
      price: "Incluido con tu código VIP",
      benefit: "Fast track en PTY",
    },
  },
};

export const FLIGHT_KEYS = Object.keys(FLIGHTS) as FlightKey[];

/** [nombre, WhatsApp] de los viajeros que "escanean" el QR en la demo. */
export const SCAN_NAMES: readonly (readonly [name: string, tel: string])[] = [
  ["María Belén Ortiz", "+593 98 412 7730"],
  ["Diego Paredes", "+593 99 815 2204"],
  ["Carolina Vega", "+593 96 230 4418"],
  ["Andrés Salazar", "+593 98 776 0153"],
];
