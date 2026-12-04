/* Tipos del chat de Concierge IA. */
import type { SearchResult } from "@/types/agency";
import type { Advice } from "./advisor";

export type Audience = "cliente" | "asesor";

/** Vuelo y hotel elegidos dentro de una propuesta (índices). */
export interface Selection {
  f: number;
  h: number;
}

export type BookingMode = "deposit" | "hold";

/** Avance de la reserva con aprobación del asesor: 0 preparar, 1 revisar, 2 confirmar, 3 emitida. */
export interface ApprovalFlow {
  step: number;
  mode: BookingMode;
  done: BookingMode | null;
  /** La selección cambió después de preparar: hay que volver a preparar. */
  reset?: boolean;
}

interface ReceiptBase {
  pnr: string;
  dep: number;
  tot: number;
  dest: string;
  code: string;
  client: string;
  mes: string;
  pax: number;
}

/** Comprobante de reserva emitida con abono: alimenta el pase y "Tu día de viaje". */
export interface DepositReceipt extends ReceiptBase {
  mode: "deposit";
  air: string;
  hora: string;
  hotel: string;
}

/** Comprobante de tarifa bloqueada. */
export interface HoldReceipt extends ReceiptBase {
  mode: "hold";
  until: string;
}

export type Receipt = DepositReceipt | HoldReceipt;

/** Mensaje del chat sin identificador (lo asigna la vista al agregarlo). */
export type ChatMessageInput =
  | { k: "u"; text: string }
  | { k: "a"; text: string }
  | { k: "sys"; text: string }
  | { k: "opts"; trip: SearchResult; pnr: string; part?: "todo" | "vuelo" | "estancia" | "total" }
  /** Tarjeta de cambio sobre la propuesta `trip`. */
  | { k: "adv"; advice: Advice; trip: SearchResult; simulated: boolean }
  /** Confirmación de la solicitud de reserva enviada a la agencia. */
  | { k: "req"; folio: string; total: number; dest: string; stay: string; updated: boolean }
  | ({ k: "ok" } & Receipt);

export type ChatMessage = ChatMessageInput & { id: number };
