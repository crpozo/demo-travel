/* Datos ilustrativos del tótem del aeropuerto UIO: pasajera reconocida, estados de su vuelo
   y servicios que puede comprar en pantalla o por voz. */
import type { DestKey, SemKey } from "@/types/agency";

export type FlightKey = "ontime" | "delayed" | "tight";
export type ServiceId = "sala" | "ventana" | "crucero";

export interface KioskFlight {
  tab: string;
  board: string;
  st: SemKey;
  status: string;
  gate: string;
  boarding: string;
  departs: string;
  note: string;
  /** Servicio que la asistente recomienda primero. */
  pick: ServiceId;
  /** Lo que dice la asistente al reconocer a la pasajera. */
  say: string;
}

export const PASSENGER = { id: "sofia", name: "Sofía Guerrero", tier: "Pasajera VIP", seat: "14C", code: "AV 8374", route: "UIO → MIA" };

export const FLIGHTS: Record<FlightKey, KioskFlight> = {
  ontime: {
    tab: "A tiempo",
    board: "A TIEMPO",
    st: "ok",
    status: "A tiempo",
    gate: "A4",
    boarding: "13:05",
    departs: "13:45",
    note: "Embarque prioritario · grupo 1",
    pick: "ventana",
    say: "Tu vuelo sale a tiempo. Hay una ventana libre en la fila 7, ¿la quieres?",
  },
  delayed: {
    tab: "Demorado",
    board: "DEMORADO +1H40",
    st: "warn",
    status: "Demorado +1 h 40",
    gate: "A4",
    boarding: "14:45",
    departs: "15:25",
    note: "Nueva salida 15:25",
    pick: "sala",
    say: "Tu vuelo se demoró 1 h 40. Te espero en la Sala VIP con el pase a $45.",
  },
  tight: {
    tab: "Conexión ajustada",
    board: "CONEXIÓN 50 MIN",
    st: "bad",
    status: "Conexión ajustada en MIA",
    gate: "A2",
    boarding: "12:55",
    departs: "13:35",
    note: "Llega MIA 18:10 · conexión 19:00",
    pick: "crucero",
    say: "Tu conexión en Miami es corta. Un asesor puede dejarte el crucero listo al llegar.",
  },
};
export const FLIGHT_KEYS = Object.keys(FLIGHTS) as FlightKey[];

export interface KioskService {
  id: ServiceId;
  label: string;
  item: string;
  amount: number;
  /** Destino para cotizaciones (crea viaje en estado lead). */
  dest?: DestKey;
  done: string;
  /** Palabras que activan el servicio por voz. */
  re: RegExp;
}

export const SERVICES: KioskService[] = [
  { id: "sala", label: "Comprar pase Sala VIP", item: "Pase Sala VIP", amount: 45, done: "Tu pase está activo: muestra este código en la Sala VIP del piso 2.", re: /sala|vip|lounge|esperar/i },
  { id: "ventana", label: "Cambiar a ventana", item: "Asiento ventana 7A", amount: 28, done: "Listo, ahora vas en la ventana 7A. Tu pase de abordar se actualizó.", re: /ventana|asiento|cambi/i },
  { id: "crucero", label: "Cotizar Crucero Caribe", item: "Cotización Crucero Caribe", amount: 0, dest: "crucero", done: "Un asesor te escribe por WhatsApp con 3 opciones de cabina antes de que aterrices.", re: /crucero|caribe|cotiz|barco/i },
];
