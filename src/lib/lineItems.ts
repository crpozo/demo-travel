import type { LineItem, RateParity } from "@/types/agency";
import { uid } from "@/lib/format";

/** Crea una partida de viaje con su margen calculado. */
export const li = (kind: string, desc: string, supplier: string, netCost: number, sellPrice: number, rateParity: RateParity = "parity"): LineItem => ({
  id: "li" + uid(),
  kind,
  desc,
  supplier,
  netCost,
  sellPrice,
  marginAmount: sellPrice - netCost,
  marginPct: +(((sellPrice - netCost) / sellPrice) * 100).toFixed(1),
  rateParity,
});

export const sum = <T,>(a: readonly T[], f: (x: T) => number): number => a.reduce((x, y) => x + f(y), 0);
