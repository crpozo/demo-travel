/* Formato de dinero, horas y utilidades pequeñas. */

export const fmt = (n: number): string =>
  (n < 0 ? "−$" : "$") + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const fmt2 = (n: number): string =>
  "$" + n.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const money = (n: number): string => (Number.isInteger(n) ? fmt(n) : fmt2(n));

export const pad = (n: number): string => String(n).padStart(2, "0");

export const hhmm = (): string => {
  const d = new Date();
  return pad(d.getHours()) + ":" + pad(d.getMinutes());
};

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export const rnd = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

let _id = 0;
/** Identificador incremental único por sesión. */
export const uid = (): number => ++_id;

export const pct1 = (x: number): string => x.toFixed(1) + "%";
export const pct0 = (x: number): string => Math.round(x) + "%";

export const durTxt = (h: number): string => Math.floor(h) + " h " + (h % 1 ? "30" : "00");

export const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"] as const;

export const dShort = (iso: string): string => {
  const d = new Date(iso + "T12:00:00");
  return d.getDate() + " " + MESES[d.getMonth()].slice(0, 3) + " " + String(d.getFullYear()).slice(2);
};

export const reducedMotion = (): boolean => {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return true;
  }
};

/** Suma `d` minutos a una hora "HH:MM" (con vuelta de día). */
export const hm = (h: string, d: number): string => {
  const [a, b] = h.split(":").map(Number);
  const t = (a * 60 + b + d + 1440) % 1440;
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
};
