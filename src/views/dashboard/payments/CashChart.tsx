import type { AgencyState } from "@/types/agency";
import { SEM } from "@/data/seed";
import { fmt } from "@/lib/format";
import { AN } from "@/components/ui/AnimatedNumber";
import { Dot, Status } from "@/components/ui/primitives";
import { cashflow, dayLabel as lbl } from "./cashflow";

/** Barras de entradas y pagos a proveedores por día, con el saldo mínimo proyectado. */
export function CashChart({ s }: { s: AgencyState }) {
  const days = cashflow(s),
    mx = Math.max(1, ...days.map((x) => Math.max(x.inn, x.out))),
    low = days.reduce((a, x) => (x.pos < a.pos ? x : a), days[0]);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="lbl">Liquidez a 14 días</span>
        <span className="text-xs mut">
          {"Caja hoy "}
          <span className="tn ink">{fmt(s.treasury.opening)}</span>
        </span>
      </div>
      <div className="flex items-end gap-1 mt-3" style={{ height: 120 }}>
        {days.map((x) => {
          const neg = x.pos < 0;
          return (
            <div
              key={x.d}
              className="flex-1 flex items-end gap-px h-full"
              title={`${lbl(x.d)} dic · entra ${fmt(x.inn)} · sale ${fmt(x.out)} · saldo ${fmt(x.pos)}${x.items.length ? " · " + x.items.join(", ") : ""}`}
            >
              <div className="flex-1" style={{ height: Math.max(x.inn ? 2 : 0, (x.inn / mx) * 100) + "%", background: "#14140F", transition: "height .38s cubic-bezier(.22,1,.36,1)" }} />
              <div
                className="flex-1"
                style={{
                  height: Math.max(x.out ? 2 : 0, (x.out / mx) * 100) + "%",
                  background: neg ? SEM.bad : "#B4B4AA",
                  transition: "height .38s cubic-bezier(.22,1,.36,1), background-color .38s cubic-bezier(.22,1,.36,1)",
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 mt-1">
        {days.map((x) => (
          <div key={x.d} className="flex-1 text-center">
            <div className="mx-auto rounded-full" style={{ width: 6, height: 6, background: x.pos < 0 ? SEM.bad : SEM.ok, transition: "background-color .38s cubic-bezier(.22,1,.36,1)" }} />
          </div>
        ))}
      </div>
      <div className="flex justify-between tn text-xs mut mt-1 bt pt-1">
        <span>
          {lbl(0)}
          {" dic"}
        </span>
        <span>
          {lbl(7)}
          {" dic"}
        </span>
        <span>
          {lbl(13)}
          {" dic"}
        </span>
      </div>
      <div className="flex flex-wrap gap-3 text-xs mut mt-2">
        <span className="flex items-center gap-1.5">
          <Dot k="#14140F" />
          Entradas
        </span>
        <span className="flex items-center gap-1.5">
          <Dot k="#B4B4AA" />
          Pagos a proveedores
        </span>
        <span className="flex items-center gap-1.5">
          <Dot k="bad" />
          Saldo negativo
        </span>
      </div>
      <div className="mt-3 text-sm">
        <Status k={low.pos < 0 ? "bad" : "ok"}>
          {"Saldo mínimo "}
          <AN v={low.pos} f={fmt} />
          {" el "}
          {lbl(low.d)}
          {" dic"}
        </Status>
      </div>
    </div>
  );
}
