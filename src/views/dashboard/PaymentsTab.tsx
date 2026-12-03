import { useState, type CSSProperties } from "react";
import type { BankTransaction, SemKey, TxStatus } from "@/types/agency";
import { SEM } from "@/data/seed";
import { dShort, fmt, fmt2, money, pct0, sleep } from "@/lib/format";
import { balOf, clientOf, isQuote, paidOf, sum, tripOf, tTotal } from "@/lib/agency";
import { useAgency } from "@/store/useAgencyStore";
import { AN } from "@/components/ui/AnimatedNumber";
import { Check, Search, X } from "@/components/ui/icons";
import { Bar, Dot, MetricStrip, Status } from "@/components/ui/primitives";
import { SegPill } from "@/components/ui/SegmentedControl";
import { CashChart } from "./payments/CashChart";

type TxFilter = "all" | TxStatus;
type Alert = [sem: SemKey, title: string, text: string];

const FILTERS: [TxFilter, string][] = [
  ["all", "Todos"],
  ["sug", "Por aprobar"],
  ["none", "Sin identificar"],
  ["auto", "Conciliados"],
  ["rejected", "Rechazados"],
];
const sm: CSSProperties = { padding: "3px 8px", fontSize: 12 };

/** Dashboard · Pagos y SRI: conciliación bancaria, facturación y liquidez. */
export function PaymentsTab() {
  const { state: s, dispatch, toast, openExp } = useAgency();
  const [f, setF] = useState<TxFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const payPnr = s.ui.payPnr;
  const tx = s.bankTransactions,
    auto = tx.filter((t) => t.status === "auto"),
    sug = tx.filter((t) => t.status === "sug"),
    none = tx.filter((t) => t.status === "none");
  async function investigate(t: BankTransaction) {
    setBusyId(t.id);
    await sleep(900);
    const target = s.trips.find((x) => isQuote(x.status) && Math.round(tTotal(x) * 0.3) === Math.round(t.amount));
    if (target) dispatch({ type: "TX_SUGGEST", id: t.id, pnr: target.pnr, conf: 88, why: `Es exactamente el 30% de ${target.pnr} (${clientOf(s, target.clientId)?.name}); link de pago enviado tras la llamada` });
    else dispatch({ type: "TX_SUGGEST", id: t.id, pnr: null, conf: 0, why: "Sin coincidencia con viajes abiertos; comprobante pedido al banco" });
    setBusyId(null);
    toast(target ? "Coincidencia encontrada. Revisa y aprueba." : "Sin coincidencia: se pidió el comprobante al banco.");
  }
  const fees = sum(
    tx.filter((t) => t.fee && t.status === "auto"),
    (t) => t.fee ?? 0,
  );
  const sriPend = auto.filter((t) => t.sriStatus === "pendiente").length;
  const cobrar = s.trips.filter((t) => ["deposited", "ticketed", "in_travel"].includes(t.status) && balOf(s, t) > 0);
  const alerts: Alert[] = [
    ...tx.filter((t) => t.flag === "duplicate" && t.status === "sug").map((t): Alert => ["bad", "Posible pago duplicado", `${t.ref}: mismo pagador y monto con 4 min de diferencia en ${t.pnr}.`]),
    ...tx
      .filter((t) => t.flag === "retention" && t.status === "sug")
      .map((t): Alert => ["warn", "Retención pendiente", `${clientOf(s, tripOf(s, t.pnr)?.clientId)?.name} retuvo ${fmt(t.retention ?? 0)}; falta el comprobante para el SRI.`]),
    ...tx.filter((t) => t.flag === "fee" && t.status === "sug").map((t): Alert => ["warn", "Diferencia por comisión Datafast", `${t.ref} llegó ${fmt2(t.fee ?? 0)} por debajo de la cuota (4,2%).`]),
    ...s.trips
      .filter((t) => t.lineItems.some((l) => l.rateParity === "higher"))
      .map((t): Alert => ["warn", "Tarifa sobre mercado", `${t.pnr}: ${t.lineItems.find((l) => l.rateParity === "higher")?.supplier} está más caro que en portales públicos.`]),
  ];
  return (
    <div>
      <MetricStrip
        items={[
          { n: (auto.length / tx.length) * 100, f: pct0, l: "Conciliado" },
          { n: sug.length, l: "Por aprobar" },
          { n: none.length, l: "Sin identificar" },
          { n: sriPend, l: "Por facturar al SRI" },
          { n: fees, f: fmt2, l: "Comisiones Datafast" },
        ]}
      />
      <div className="p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="seg" role="group" aria-label="Filtro">
            <SegPill />
            {FILTERS.map(([k, l]) => (
              <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>
                {l}
              </button>
            ))}
          </div>
          {payPnr && (
            <button className="b2" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => dispatch({ type: "UI", ui: { payPnr: null } })} aria-label="Quitar filtro de viaje">
              {"Viaje "}
              <span className="nm">{payPnr}</span>
              <X size={12} />
            </button>
          )}
        </div>
        <div className="sf bd rounded-lg overflow-x-auto scr w-full">
          <table className="tbl" style={{ minWidth: 880 }}>
            <thead>
              <tr>
                <th>Banco · referencia</th>
                <th>Pagador</th>
                <th className="r">Monto</th>
                <th>Viaje y motivo</th>
                <th>SRI</th>
                <th className="min-w-[170px]" style={{ minWidth: 170 }}>
                  Estado
                </th>
              </tr>
            </thead>
            <tbody>
              {tx
                .filter((t) => (f === "all" || t.status === f) && (!payPnr || t.pnr === payPnr))
                .map((t) => {
                  const tr = t.pnr ? tripOf(s, t.pnr) : undefined,
                    c = tr && clientOf(s, tr.clientId);
                  return (
                    <tr key={t.id}>
                      <td className="whitespace-nowrap">
                        {t.bank}
                        <div className="text-xs mut">
                          <span className="nm">{t.ref}</span>
                          {" · "}
                          <span className="tn">{t.date}</span>
                        </div>
                      </td>
                      <td className="text-xs" style={{ maxWidth: 150 }}>
                        {t.payer}
                      </td>
                      <td className="r tn font-medium whitespace-nowrap">
                        {money(t.amount)}
                        {t.gross && (
                          <div className="text-xs mut font-normal">
                            {"bruto "}
                            {fmt(t.gross)}
                          </div>
                        )}
                      </td>
                      <td style={{ minWidth: 220 }}>
                        {tr && c ? (
                          <button className="text-left" onClick={() => openExp(c.id)}>
                            <span className="nm">{t.pnr}</span>
                            {" · "}
                            <span className="font-medium">{c.name}</span>
                            <div className="text-xs mut">
                              {"Saldo del viaje "}
                              <span className="tn">{fmt(balOf(s, tr))}</span>
                            </div>
                          </button>
                        ) : (
                          <span className="mut">—</span>
                        )}
                        <div className="text-xs mut mt-0.5">{t.why}</div>
                      </td>
                      <td className="whitespace-nowrap">
                        {t.sriStatus === "facturado" ? (
                          <Status k="ok">Facturado</Status>
                        ) : (
                          <>
                            <Status k="off">Pendiente</Status>
                            {t.status === "auto" && (
                              <div className="mt-1.5">
                                <button
                                  className="b2 whitespace-nowrap"
                                  style={sm}
                                  onClick={() => {
                                    dispatch({ type: "TX_INVOICE", id: t.id });
                                    toast(`Factura SRI emitida para ${t.ref}.`);
                                  }}
                                >
                                  Emitir SRI
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </td>
                      <td className="min-w-[170px] whitespace-nowrap" style={{ minWidth: 170 }}>
                        {t.status === "auto" ? (
                          <>
                            <Status k="ok">Conciliado</Status>
                            <div className="tn text-xs mut">
                              {t.conf}% confianza
                            </div>
                          </>
                        ) : t.status === "rejected" ? (
                          <Status k="bad">Rechazado</Status>
                        ) : t.status === "sug" ? (
                          <>
                            <Status k="warn">
                              {"Sugerencia "}
                              <span className="tn">
                                {t.conf}%
                              </span>
                            </Status>
                            <div className="flex flex-nowrap gap-1 mt-1.5">
                              <button
                                className="b1 whitespace-nowrap"
                                style={{ ...sm, gap: 4 }}
                                onClick={() => {
                                  dispatch({ type: "TX_APPROVE", id: t.id });
                                  toast(`Aprobado: saldo de ${t.pnr} y liquidez actualizados.`);
                                }}
                              >
                                <Check size={12} />
                                Aprobar
                              </button>
                              <button
                                className="b2"
                                style={{ padding: "3px 7px", fontSize: 12 }}
                                aria-label={"Rechazar " + t.ref}
                                title="Rechazar"
                                onClick={() => {
                                  dispatch({ type: "TX_REJECT", id: t.id });
                                  // El prototipo usaba el tipo "info"; el aviso neutro del proyecto es "warn" (mismo aspecto).
                                  toast("Movimiento rechazado.", "warn");
                                }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <Status k="bad">Sin identificar</Status>
                            <div className="mt-1.5">
                              <button className="b2 whitespace-nowrap" style={sm} disabled={busyId === t.id || t.investigated} onClick={() => investigate(t)}>
                                <Search size={12} />
                                {busyId === t.id ? "Investigando…" : t.investigated ? "Investigado" : "Investigar"}
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="sf bd rounded-lg px-5 py-4">
            <CashChart s={s} />
          </div>
          <div className="sf bd rounded-lg overflow-hidden">
            <div className="px-5 pt-4 pb-2 lbl">Saldos por cobrar</div>
            <ul className="dv bt">
              {cobrar.length === 0 && <li className="px-5 py-3 text-sm mut">Todo cobrado.</li>}
              {cobrar.map((t) => {
                const tot = tTotal(t),
                  p = paidOf(s, t.pnr);
                return (
                  <li key={t.pnr} className="px-5 py-3 text-sm">
                    <div className="flex justify-between gap-2">
                      <span>
                        <span className="nm">{t.pnr}</span>{" "}
                        <span className="mut">
                          {"· "}
                          {clientOf(s, t.clientId)?.name}
                        </span>
                      </span>
                      <span className="font-medium">
                        <AN v={tot - p} f={fmt} />
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <Bar pct={(p / tot) * 100} color={SEM.ok} />
                    </div>
                    <div className="text-xs mut mt-1">
                      <span className="tn">{Math.round((p / tot) * 100)}%</span>
                      {" pagado"}
                      {t.departs ? (
                        <>
                          {" · sale el "}
                          <span className="tn">{dShort(t.departs)}</span>
                        </>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="sf bd rounded-lg overflow-hidden">
            <div className="px-5 pt-4 pb-2 lbl">Lo que el agente detectó</div>
            <ul className="dv bt text-sm">
              {alerts.length === 0 && <li className="px-5 py-3 mut">Sin alertas.</li>}
              {alerts.map((a, k) => (
                <li key={k} className="px-5 py-3 flex gap-2.5">
                  <span className="pt-1.5">
                    <Dot k={a[0]} />
                  </span>
                  <div>
                    <div className="font-semibold">{a[1]}</div>
                    <div className="mut">{a[2]}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
