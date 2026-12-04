/* Guion de la llamada de demostración del Call Center y constantes de la ficha. Datos ilustrativos. */
import { pad } from "@/lib/format";

export type Speaker = "ag" | "cl";
export type ChkKey = "saludo" | "identidad" | "condiciones" | "seguro" | "cierre";
export type FieldKey = "Cliente" | "Interés" | "Viajeros" | "Fecha" | "Ocasión" | "Presupuesto" | "Cotización" | "Extras";
/** [valor detectado, confianza en %] */
export type FieldValue = [value: string, confidence: number];
export type FieldFill = Partial<Record<FieldKey, FieldValue>>;

export interface CallLine {
  /** Quién habla: asesora o cliente. */
  w: Speaker;
  t: string;
  /** Ánimo del cliente tras la línea, de -1 a 1. */
  s: number;
  /** Punto del guion que esta línea cumple. */
  chk?: ChkKey;
  /** Campos de la ficha que se autocompletan. */
  fill?: FieldFill;
  /** Sugerencia en vivo: [título, detalle]. */
  tip?: [title: string, detail: string];
  /** Fragmento de la línea a subrayar. */
  hl?: string;
}

export const CALL: CallLine[] = [
  { w: "ag", t: "Agencia de viajes, buenos días, le saluda Gabriela. ¿Con quién tengo el gusto?", chk: "saludo", s: 0 },
  { w: "cl", t: "Buenos días, Roberto Jácome. Les escribí por el crucero por el Caribe.", fill: { Cliente: ["Roberto Jácome", 99], Interés: ["Crucero por el Caribe", 96] }, s: 0.1, tip: ["Cliente identificado", "Cotización MV-0426 abierta. Motivo: cumpleaños 60 de su esposa en octubre. Menciónalo."] },
  { w: "ag", t: "Claro, don Roberto, tengo su cotización. Es para el cumpleaños de su esposa en octubre, ¿verdad?", chk: "identidad", s: 0.2 },
  { w: "cl", t: "Exacto, cumple sesenta. Queremos algo especial, somos los dos.", fill: { Viajeros: ["2 adultos", 97], Fecha: ["Octubre 2027 · día por confirmar", 78], Ocasión: ["Cumpleaños 60 de su esposa", 93] }, s: 0.5, hl: "cumple sesenta" },
  { w: "ag", t: "Qué lindo motivo. Son 8 noches saliendo de Miami, con cabina con balcón.", s: 0.5, tip: ["Defender la cabina con balcón", "La tarifa de Royal Caribbean está sobre mercado: destaca el asesor y los vuelos incluidos."] },
  { w: "cl", t: "¿Y eso en cuánto sale? Porque vi uno en internet mucho más barato.", s: -0.4, hl: "mucho más barato", tip: ["Objeción de precio", "No bajes el precio. Compara lo incluido: vuelos UIO → MIA, seguro ampliado y asesor. Ofrece 12 cuotas sin intereses."] },
  { w: "ag", t: "Le entiendo. El nuestro incluye vuelos desde Quito, seguro ampliado y un asesor todo el viaje. Son 5.840 dólares los dos.", fill: { Presupuesto: ["$6.000 aprox.", 64], Cotización: ["MV-0426 · $5.840", 99] }, s: -0.1 },
  { w: "cl", t: "Mmm, es más de lo que pensaba pagar de una.", s: -0.3, hl: "pagar de una", tip: ["Ofrecer financiamiento", "Reserva con 30% ($1.752) y el resto en 12 cuotas sin intereses con su tarjeta."] },
  { w: "ag", t: "No tiene que ser de una. Reserva con el 30% y el resto lo difiere a 12 meses sin intereses.", chk: "condiciones", s: 0.2 },
  { w: "cl", t: "Ah, así sí. ¿Y para el cumpleaños pueden hacer algo a bordo?", s: 0.6, hl: "algo a bordo", tip: ["Vender el extra", "Cena de celebración con torta y fotógrafo: $140, margen de $45."] },
  { w: "ag", t: "Por supuesto. Les organizo una cena de celebración con torta y fotógrafo, y aviso al barco para la sorpresa.", fill: { Extras: ["Cena de celebración a bordo", 82] }, s: 0.8 },
  { w: "ag", t: "El seguro con cobertura médica ampliada ya está incluido en la cotización.", chk: "seguro", s: 0.6 },
  { w: "cl", t: "Perfecto. ¿Cómo hago para reservar?", s: 0.9, hl: "para reservar", tip: ["Cerrar ahora", "Envía el link de pago del 30% mientras sigue en línea. La tarifa vence el viernes."] },
  { w: "ag", t: "Le envío ahora mismo el link de pago al WhatsApp. La tarifa se mantiene hasta el viernes.", chk: "cierre", s: 0.9 },
  { w: "cl", t: "Perfecto, Gabriela. Muchas gracias.", s: 1 },
];

export const CHK: [key: ChkKey, label: string][] = [
  ["saludo", "Saludo con nombre de la agencia"],
  ["identidad", "Confirmó identidad y motivo"],
  ["condiciones", "Explicó forma de pago"],
  ["seguro", "Confirmó seguro de viaje"],
  ["cierre", "Dio siguiente paso y vigencia"],
];

export const FKEYS: FieldKey[] = ["Cliente", "Interés", "Viajeros", "Fecha", "Ocasión", "Presupuesto", "Cotización", "Extras"];

/** Confianza mínima (%) para aceptar un campo sin confirmación de la asesora. */
export const CONF_MIN = 85;

export const mmss = (x: number): string => pad(Math.floor(x / 60)) + ":" + pad(x % 60);

/**
 * Segundos de llamada transcurridos cuando hay `i` líneas en pantalla.
 * La primera línea entra a los 6 s; cada línea siguiente suma 9 s más un extra según su largo.
 */
export const SEC_AT: number[] = (() => {
  const out = [0, 6];
  for (let x = 1; x < CALL.length; x++) out.push(out[x] + 9 + Math.floor(CALL[x].t.length / 9));
  return out;
})();

export const PAOLA_CASE = {
  client: "Andrea Mena",
  ref: "Avianca · UIO → BOG · 14 dic",
  penalty: 180,
  cause: "Cambio de fecha por una cirugía programada; la aerolínea cobra $180 de penalidad y la clienta exige exoneración.",
  policy: "La política interna permite exonerar hasta $200 con certificado médico y aprobación de supervisión. El certificado ya está adjunto.",
};
