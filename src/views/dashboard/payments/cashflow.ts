/* Liquidez proyectada a 14 días: cobros conciliados de hoy, saldos por vencer y pagos a proveedores. */
import type { AgencyState } from "@/types/agency";
import { balOf, sum } from "@/lib/agency";

/** "Hoy" de la demo (los datos son ilustrativos). */
export const TODAY = "2026-12-01";

const DAY_MS = 864e5;
const noon = (iso: string): Date => new Date(iso + "T12:00:00");

/** Días entre TODAY y una fecha ISO (negativo si ya pasó). */
export const dayIdx = (iso: string): number => Math.round((noon(iso).getTime() - noon(TODAY).getTime()) / DAY_MS);

/** Día del mes que corresponde a TODAY + `d` días. */
export const dayLabel = (d: number): number => new Date(noon(TODAY).getTime() + d * DAY_MS).getDate();

export interface CashDay {
  /** Índice del día (0 = hoy). */
  d: number;
  /** Entradas del día. */
  inn: number;
  /** Pagos a proveedores del día. */
  out: number;
  items: string[];
  /** Saldo de caja acumulado al cierre del día. */
  pos: number;
}

export function cashflow(s: AgencyState): CashDay[] {
  const days: CashDay[] = Array.from({ length: 14 }, (_, d) => ({ d, inn: 0, out: 0, items: [], pos: 0 }));
  s.bankTransactions
    .filter((t) => t.status === "auto" && (t.date === "Hoy" || t.date === "01 dic" || t.settledToday))
    .forEach((t) => {
      days[0].inn += t.gross || t.amount;
      days[0].items.push("+ " + t.ref);
    });
  s.trips.forEach((t) => {
    if (!["deposited", "ticketed", "in_travel"].includes(t.status) || !t.departs) return;
    const dep = dayIdx(t.departs),
      bal = balOf(s, t),
      due = dep - 30;
    if (bal > 0 && due >= 0 && due < 14) {
      days[due].inn += bal;
      days[due].items.push("+ saldo " + t.pnr);
    }
    if (t.status === "in_travel" || (dep >= 0 && dep < 21)) {
      const when = t.status === "in_travel" ? 3 : Math.max(1, Math.min(13, dep - 7)),
        amt = sum(
          t.lineItems.filter((l) => l.kind !== "vuelo"),
          (l) => l.netCost,
        );
      if (amt) {
        days[when].out += amt;
        days[when].items.push("− proveedores " + t.pnr);
      }
    }
  });
  let pos = s.treasury.opening;
  days.forEach((x) => {
    pos += x.inn - x.out;
    x.pos = pos;
  });
  return days;
}
