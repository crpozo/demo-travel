/* Constantes y utilidades de Concierge IA. */
import { MESES, pad } from "@/lib/format";

/** Clima ilustrativo por código de aeropuerto: [texto, semáforo]. */
export const WX: Record<string, [text: string, sem: "ok" | "warn"]> = {
  CUN: ["29° · soleado", "ok"],
  MIA: ["27° · mar en calma", "ok"],
  GPS: ["26° · oleaje moderado en la tarde", "warn"],
  MAD: ["8° · frío seco, lleva abrigo", "warn"],
  PUJ: ["28° · chubascos breves", "warn"],
  ATH: ["14° · despejado", "ok"],
  FCO: ["13° · nublado", "ok"],
  NRT: ["9° · despejado", "ok"],
  DXB: ["26° · soleado", "ok"],
  MCO: ["22° · despejado", "ok"],
};

export interface SlashCommand {
  cmd: "/bloquear-tarifa" | "/enviar-propuesta" | "/pedir-deposito";
  d: string;
}

/** Atajos del asesor en el cuadro de mensaje. */
export const SLASH: SlashCommand[] = [
  { cmd: "/bloquear-tarifa", d: "Prepara el bloqueo de tarifa 24 h de la cotización abierta" },
  { cmd: "/enviar-propuesta", d: "Envía la propuesta por WhatsApp (sin costos internos)" },
  { cmd: "/pedir-deposito", d: "Prepara el cobro del 30% con enlace de pago seguro" },
];

/** Margen mínimo aceptable (%). */
export const MIN_MARGIN = 10;
/** Horas de bloqueo de tarifa. */
export const HOLD_H = 24;

/** Código determinista del enlace de pago seguro de una reserva (sin prefijos técnicos visibles). */
export const payCodeFor = (pnr: string): string => [...(pnr + "mvip")].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 1e9, 7).toString(36) + "x9q";

/** Vencimiento del bloqueo: "4 dic · 13:45". */
export const expiry = (): string => {
  const d = new Date(Date.now() + HOLD_H * 3600e3);
  return d.getDate() + " " + MESES[d.getMonth()].slice(0, 3) + " · " + pad(d.getHours()) + ":" + pad(d.getMinutes());
};
