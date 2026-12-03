import { useEffect, useState } from "react";
import type { Client, Seller, Trip, TripStatusKey } from "@/types/agency";
import { COMM, DEST, SEM } from "@/data/seed";
import { fmt, pct1 } from "@/lib/format";
import { balOf, clientOf, isQuote, paidOf, sum, tMargin, tTotal } from "@/lib/agency";
import { useAgency } from "@/store/useAgencyStore";
import { AN } from "@/components/ui/AnimatedNumber";
import { Check } from "@/components/ui/icons";
import { Bar, MetricStrip, TripStatus } from "@/components/ui/primitives";

const CONFIRMED: TripStatusKey[] = ["deposited", "ticketed", "in_travel"];
const conf = (t: Trip): boolean => CONFIRMED.includes(t.status);
const comOf = (t: Trip): number => Math.round(tTotal(t) * COMM);

interface Row extends Seller {
  /** Viajes asignados. */
  ts: Trip[];
  /** Comisión cobrada, proyectada y en riesgo. */
  cob: number;
  proj: number;
  risk: number;
  /** Canal automático (sin comisión). */
  bot?: boolean;
}

type CoachAction = [text: string, sub: string, amount: number, trip: Trip, client: Client];

/** Dashboard · Comisiones: tablero por asesor, simulador de cierres y acciones sugeridas. */
export function CommissionsTab() {
  const { state: s, dispatch, toast, openExp } = useAgency();
  const [selId, setSelId] = useState("gabriela");
  const [doneA, setDoneA] = useState<Record<string, number>>({});
  const [simN, setSimN] = useState(0);
  const iaTrips = s.trips.filter((t) => t.channel === "ia" && conf(t));
  const rows: Row[] = [
    ...s.sellers.map((x): Row => {
      const ts = s.trips.filter((t) => t.seller === x.id);
      return {
        ...x,
        ts,
        cob: x.com + Math.round(sum(ts.filter(conf), (t) => paidOf(s, t.pnr)) * COMM),
        proj: Math.round(sum(ts.filter((t) => isQuote(t.status)), tTotal) * COMM),
        risk: Math.round(sum(ts.filter(conf), (t) => balOf(s, t)) * COMM),
      };
    }),
    { id: "ia", n: "Canal IA · concierge", bot: true, ventas: 38600 + sum(iaTrips, tTotal), meta: 60000, com: 0, cob: 0, proj: 0, risk: 0, ts: iaTrips },
  ].sort((a, b) => b.cob - a.cob || b.ventas - a.ventas);
  const people = rows.filter((r) => !r.bot);
  const active = s.trips.filter((t) => t.lineItems.length && t.status !== "lead");
  const mAvg = (sum(active, tMargin) / Math.max(1, sum(active, tTotal))) * 100;
  const me = rows.find((r) => r.id === selId) ?? rows[0],
    pos = people.indexOf(me) + 1,
    up: Row | undefined = people[pos - 2];
  const open = [...me.ts.filter((t) => isQuote(t.status))].sort((a, b) => tTotal(b) - tTotal(a));
  const n = Math.min(simN, open.length),
    picked = open.slice(0, n),
    extra = sum(picked, comOf);
  const simPos =
    people
      .map((r) => (r.id === me.id ? { ...r, cob: r.cob + extra, proj: r.proj - extra } : r))
      .sort((a, b) => b.cob - a.cob)
      .findIndex((r) => r.id === me.id) + 1;
  useEffect(() => {
    setSimN(0);
  }, [selId]);
  const coach: CoachAction[] = me.bot
    ? []
    : me.ts
        .flatMap((t) => {
          const c = clientOf(s, t.clientId),
            bal = balOf(s, t),
            a: CoachAction[] = [];
          if (!c) return a;
          if (t.status === "lead") a.push([`Llamar a ${c.name} (${c.prize}) por ${DEST[t.destKey].n}`, `Cotizar ${t.pnr}`, 0, t, c]);
          if (isQuote(t.status)) a.push([`Cerrar ${t.pnr} de ${c.name}${t.status === "held" ? " antes de que venza el bloqueo" : ""}`, "Comisión al confirmar", Math.round(tTotal(t) * COMM), t, c]);
          if (conf(t) && bal > 0) a.push([`Cobrar saldo de ${fmt(bal)} en ${t.pnr}`, "Comisión por reclamar", bal * COMM, t, c]);
          return a;
        })
        .sort((a, b) => b[2] - a[2]);
  const totals: [string, number][] = [
    ["Cobrada", me.cob],
    ["Proyectada", me.proj],
    ["En riesgo", me.risk],
  ];
  return (
    <div>
      <MetricStrip
        items={[
          { n: sum(people, (r) => r.cob), f: fmt, l: "Comisiones cobradas" },
          { n: sum(people, (r) => r.proj), f: fmt, l: "Proyectadas (cotizado/bloqueado)" },
          { n: sum(people, (r) => r.risk), f: fmt, l: "En riesgo / por reclamar" },
          { n: mAvg, f: pct1, l: "Margen neto promedio" },
        ]}
      />
      <div className="g2">
        <div className="p-6">
          <div className="sf bd rounded-lg overflow-x-auto scr">
            <table className="tbl tcompact" style={{ minWidth: 640 }}>
              <thead>
                <tr>
                  <th style={{ width: 36 }}>#</th>
                  <th>Asesor</th>
                  <th style={{ width: 130 }}>Meta del mes</th>
                  <th className="r">Cobrada</th>
                  <th className="r">Proyectada</th>
                  <th className="r">En riesgo</th>
                  <th className="r">Viajes</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const pct = Math.round((r.ventas / r.meta) * 100),
                    rk = r.bot ? null : people.indexOf(r) + 1;
                  return (
                    <tr key={r.id} className={"cursor-pointer " + (r.id === selId ? "sb" : "hv")} onClick={() => setSelId(r.id)} aria-selected={r.id === selId}>
                      <td className="tn text-xs mut">{rk || "—"}</td>
                      <td className="font-semibold">
                        {r.n}
                        {r.bot && (
                          <div className="text-xs mut font-normal" style={{ maxWidth: 220 }}>
                            Sin comisión: la venta se asigna al asesor que da seguimiento
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Bar pct={pct} color={pct >= 100 ? SEM.ok : "#14140F"} />
                          <span className="tn text-xs mut" style={{ width: 34 }}>
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="r tn">{r.bot ? "—" : <AN v={r.cob} f={fmt} />}</td>
                      <td className="r tn">{r.proj ? <AN v={r.proj} f={fmt} /> : "—"}</td>
                      <td className="r tn" style={{ color: r.risk ? "#B45309" : undefined }}>
                        {r.risk ? fmt(r.risk) : "—"}
                      </td>
                      <td className="r tn" style={{ paddingRight: 16 }}>
                        {r.ts.length}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <aside className="sf dv">
          <div className="px-5 py-4">
            <div className="lbl">
              {me.bot ? (
                "Canal sin comisión"
              ) : (
                <>
                  {"Puesto "}
                  <span className="tn">{pos}</span>
                  {" de "}
                  <span className="tn">{people.length}</span>
                  {up ? (
                    <>
                      {" · a "}
                      <span className="tn">{fmt(up.cob - me.cob)}</span>
                      {" del puesto "}
                      <span className="tn">{pos - 1}</span>
                    </>
                  ) : (
                    " · lidera el mes"
                  )}
                </>
              )}
            </div>
            <div className="ed text-2xl mt-1">{me.n}</div>
            {!me.bot && (
              <div className="grid grid-cols-3 mt-3 bd rounded-md">
                {totals.map(([l, v], k) => (
                  <div key={l} className={"px-3 py-2 " + (k ? "bl" : "")}>
                    <div className="text-xs mut">{l}</div>
                    <div className="text-lg font-semibold">
                      <AN v={v} f={fmt} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {!me.bot && (
            <div className="px-5 py-4">
              <div className="flex justify-between items-baseline">
                <span className="lbl">¿Y si cierro más?</span>
                <span className="text-xs mut">
                  <span className="tn">{n}</span>
                  {" de "}
                  <span className="tn">{open.length}</span>
                  {" cotizaciones"}
                </span>
              </div>
              {open.length === 0 ? (
                <p className="text-sm mut mt-2">Sin viajes cotizados o bloqueados asignados.</p>
              ) : (
                <>
                  <input type="range" min="0" max={open.length} value={n} onChange={(e) => setSimN(+e.target.value)} className="w-full mt-2" style={{ accentColor: "#14140F" }} aria-label="Cotizaciones que cierras" />
                  <ul className="mt-2 bd rounded-md dv text-sm">
                    {open.map((t, k) => {
                      const on = k < n;
                      return (
                        <li key={t.pnr} className={"px-3 py-2 flex items-center justify-between gap-2 " + (on ? "sb" : "")}>
                          <span className="flex items-center gap-2">
                            <span className="flex items-center justify-center rounded" style={{ width: 16, height: 16, border: "1px solid " + (on ? "#14140F" : "#D2D2C8"), background: on ? "#14140F" : "#FFFFFF" }}>
                              {on && <Check size={11} color="#FAFAF5" strokeWidth={3} />}
                            </span>
                            <span className="nm">{t.pnr}</span>
                            <span className="mut">{clientOf(s, t.clientId)?.name}</span>
                          </span>
                          <span className="flex items-center gap-3 shrink-0">
                            <TripStatus st={t.status} />
                            <span className="tn text-right" style={{ minWidth: 52 }}>
                              +{fmt(comOf(t))}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="text-sm mt-2">
                    {n ? (
                      <>
                        {"Cerrando "}
                        {picked.map((t) => t.pnr).join(", ")}
                        {" cobras "}
                        <span className="tn font-semibold">{fmt(extra)}</span>
                        {" más"}
                        {picked.length > 1 ? (
                          <span className="mut">
                            {" ("}
                            {picked.map((t) => fmt(comOf(t))).join(" + ")})
                          </span>
                        ) : null}
                        {" y quedas en el puesto "}
                        <span className="tn font-semibold">{simPos}</span>
                        {" por comisión cobrada."}
                      </>
                    ) : (
                      "Mueve el control para cerrar cotizaciones, de mayor a menor valor."
                    )}
                  </p>
                </>
              )}
            </div>
          )}
          <div>
            <div className="px-5 pt-4 pb-2 lbl">Acciones sugeridas desde sus viajes</div>
            <ul className="dv bt">
              {coach.length === 0 && <li className="px-5 py-3 text-sm mut">Sin acciones abiertas.</li>}
              {coach.map((a) => {
                const key = me.id + a[0],
                  d = doneA[key];
                return (
                  <li key={key} className="px-5 py-3 flex gap-3 items-start" style={{ opacity: d ? 0.5 : 1 }}>
                    <div className="flex-1 text-sm">
                      <button className="text-left" onClick={() => openExp(a[4].id)}>
                        {a[0]}
                      </button>
                      <div className="text-xs mut">{a[1]}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      {a[2] > 0 && (
                        <span className="tn text-sm" style={{ color: "#047857" }}>
                          +{fmt(a[2])}
                        </span>
                      )}
                      <button
                        className={d ? "b2" : "b1"}
                        disabled={!!d}
                        onClick={() => {
                          setDoneA((x) => ({ ...x, [key]: 1 }));
                          dispatch({ type: "AUDIT", agent: "rewards", kind: "write", hitl: "prepared", summary: `Acción preparada para ${me.n}: ${a[0]}`, clientId: a[4].id });
                          toast("Acción preparada y registrada en Actividad de agentes.");
                        }}
                        style={{ padding: "5px 10px", fontSize: 12 }}
                      >
                        {d ? "Preparada" : "Preparar"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
