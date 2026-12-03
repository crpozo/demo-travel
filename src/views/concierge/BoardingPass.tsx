/* Comprobante tipo pase de abordar: reserva emitida con abono o tarifa bloqueada. */
import { Plane } from "@/components/ui/icons";
import { Barcode } from "@/components/ui/primitives";
import { SEM } from "@/data/seed";
import { fmt } from "@/lib/format";
import type { Receipt } from "./types";

export function BoardingPass({ m }: { m: Receipt }) {
  const stroke = m.mode === "deposit" ? SEM.ok : SEM.warn;
  return (
    <div className="fi bpass" role="group" aria-label="Comprobante de reserva">
      <div className="bp-main">
        <div className="flex items-center gap-2.5">
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <circle className="draw" pathLength="1" cx="13" cy="13" r="11.5" fill="none" stroke={stroke} strokeWidth="1.75" />
            <path className="draw d2" pathLength="1" d="M8 13.5l3.3 3.2L18 9.8" fill="none" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div>
            <div className="text-sm font-semibold">{m.mode === "deposit" ? "Reserva emitida · abono recibido" : "Tarifa bloqueada"}</div>
            <div className="text-xs mut">{m.mode === "deposit" ? "Confirmada por el asesor" : "Vence el " + m.until}</div>
          </div>
        </div>
        <div className="flex items-end gap-5 mt-4">
          <div>
            <div className="text-xs mut">Origen</div>
            <div className="nm text-2xl">UIO</div>
            <div className="text-xs mut">Quito</div>
          </div>
          <div className="pb-3 mut">
            <Plane size={16} />
          </div>
          <div>
            <div className="text-xs mut">Destino</div>
            <div className="nm text-2xl">{m.code}</div>
            <div className="text-xs mut">{m.dest}</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
          <div>
            <div className="text-xs mut">Pasajero</div>
            <div className="font-medium truncate">{m.client}</div>
          </div>
          <div>
            <div className="text-xs mut">Salida</div>
            <div className="font-medium">
              {m.mes}
              {" 2027"}
            </div>
          </div>
          <div>
            <div className="text-xs mut">Viajeros</div>
            <div className="font-medium tn">{m.pax}</div>
          </div>
        </div>
      </div>
      <div className="bp-stub">
        <div className="text-xs mut">Código de reserva</div>
        <div className="nm text-lg">{m.pnr}</div>
        <div className="mt-2">
          <Barcode code={m.pnr + m.code} />
        </div>
        <div className="text-xs mut mt-2">{m.mode === "deposit" ? "Abono" : "Total"}</div>
        <div className="tn font-semibold">{fmt(m.mode === "deposit" ? m.dep : m.tot)}</div>
        {m.mode === "deposit" && (
          <div className="text-xs mut">
            {"Saldo "}
            <span className="tn">{fmt(m.tot - m.dep)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
