/* Expediente del viaje: estado, cobro y partidas, en un panel deslizante. */
import { useEffect, useState, type ReactNode } from "react";
import type { CSSVars } from "@/components/ui/primitives";
import { Bar, Status, TripStatus } from "@/components/ui/primitives";
import { AN } from "@/components/ui/AnimatedNumber";
import { SplitFlap } from "@/components/ui/SplitFlapText";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Landmark, MessageSquare, X } from "@/components/ui/icons";
import { DEST, PARITY, SEM } from "@/data/seed";
import { clientOf, paidOf, route, tMargin, tNet, tTotal, tripOf } from "@/lib/agency";
import { dShort, fmt, money } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import { RequestDetail } from "./Requests";
import { TripJourney } from "./TripJourney";

interface Props {
  /** Viaje abierto; `null` cierra el panel. */
  pnr: string | null;
  onClose: () => void;
  /** Solicitud abierta desde «Ver en Panel Agencia»: se resaltan su cabina y su total. */
  litFolio?: string | null;
}

export function TripDrawer({ pnr, onClose, litFolio = null }: Props) {
  const { state: s, go, setFocus, dispatch } = useAgency();
  /* Conserva el último viaje mostrado mientras el panel se desliza al cerrar. */
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    if (pnr) setShown(pnr);
  }, [pnr]);
  const sp = pnr || shown,
    t = sp ? tripOf(s, sp) : undefined,
    c = t ? clientOf(s, t.clientId) : undefined;
  const tot = t ? tTotal(t) : 0,
    paid = t ? paidOf(s, t.pnr) : 0,
    txs = t ? s.bankTransactions.filter((x) => x.pnr === t.pnr) : [];
  const facts: [string, ReactNode][] = t
    ? [
        ["Estado", <TripStatus key="st" st={t.status} />],
        [
          "Salida",
          t.departs ? (
            <span key="dep" className="tn">
              {dShort(t.departs)}
            </span>
          ) : (
            "Por definir"
          ),
        ],
        [
          "Viajeros",
          <span key="pax" className="tn">
            {t.pax}
          </span>,
        ],
      ]
    : [];
  const amounts: [string, number][] = [
    ["Venta", tot],
    ["Pagado", paid],
    ["Saldo", Math.max(0, tot - paid)],
  ];
  return (
    <SlideOverDrawer open={!!pnr} onClose={onClose} label={t ? "Expediente " + t.pnr : "Expediente"}>
      {t && c && (
        <>
          <div className="px-5 py-4 bb flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <SplitFlap text={t.pnr} className="nm text-sm" />
                <SplitFlap text={route(t)} className="nm text-sm mut" />
              </div>
              <div className="ed text-xl mt-1">{c.name}</div>
              <div className="text-xs mut">
                {DEST[t.destKey].n}
                {" · "}
                {c.city}
              </div>
            </div>
            <button onClick={onClose} aria-label="Cerrar expediente" className="mut hv rounded-md p-1.5">
              <X size={16} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto scr">
            {s.requests
              .filter((r) => r.pnr === t.pnr)
              .map((r) => (
                <RequestDetail key={r.folio} s={s} r={r} lit={r.folio === litFolio} />
              ))}
            <div className="ms bb" style={{ "--n": 3 } as CSSVars}>
              {facts.map(([l, v]) => (
                <div key={l} className="sf px-4 py-3">
                  <div className="text-xs mut">{l}</div>
                  <div className="text-sm font-medium mt-0.5">{v}</div>
                </div>
              ))}
            </div>
            <TripJourney s={s} t={t} c={c} />
            <div className="px-5 py-4 bb">
              <div className="flex items-center justify-between pr-2">
                <span className="lbl">Estado de cobro</span>
                <span className="text-xs mut">
                  <span className="tn">{tot ? Math.round((paid / tot) * 100) : 0}%</span>
                  {" pagado"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {amounts.map(([l, v]) => (
                  <div key={l}>
                    <div className="text-xs mut">{l}</div>
                    <div className="text-lg font-semibold">
                      <AN v={v} f={fmt} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2">
                <Bar pct={tot ? (paid / tot) * 100 : 0} color={SEM.ok} />
              </div>
              {txs.length > 0 && (
                <ul className="mt-3 dv bd rounded-md text-xs">
                  {txs.map((x) => (
                    <li key={x.id} className="px-3 py-2 flex items-center justify-between gap-2">
                      <span className="nm">{x.ref}</span>
                      <span className="tn">{money(x.gross || x.amount)}</span>
                      <span className="flex items-center gap-2">
                        <Status k={x.status === "auto" ? "ok" : x.status === "sug" ? "warn" : "bad"}>{x.status === "auto" ? "Conciliado" : x.status === "sug" ? "Por aprobar" : x.status === "rejected" ? "Rechazado" : "Sin identificar"}</Status>
                        <Status k={x.sriStatus === "facturado" ? "ok" : "off"}>
                          {"SRI "}
                          {x.sriStatus}
                        </Status>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="px-5 py-4">
              <div className="lbl mb-2">Partidas del viaje</div>
              {t.lineItems.length ? (
                <div className="bd rounded-md overflow-x-auto scr">
                  <table className="tbl" style={{ fontSize: 12.5 }}>
                    <thead>
                      <tr>
                        <th>Proveedor</th>
                        <th className="r">Costo neto</th>
                        <th className="r">Venta</th>
                        <th className="r">Margen</th>
                        <th>Paridad</th>
                      </tr>
                    </thead>
                    <tbody className="stg">
                      {t.lineItems.map((l, li2) => (
                        <tr key={l.id} style={{ "--i": li2 } as CSSVars}>
                          <td style={{ padding: "8px 10px", minWidth: 150 }}>
                            <div className="font-medium">{l.supplier}</div>
                            <div className="text-xs mut">{l.desc}</div>
                          </td>
                          <td className="r tn" style={{ padding: "8px 10px" }}>
                            {fmt(l.netCost)}
                          </td>
                          <td className="r tn" style={{ padding: "8px 10px" }}>
                            {fmt(l.sellPrice)}
                          </td>
                          <td className="r tn" style={{ padding: "8px 10px" }}>
                            {l.marginPct}%
                          </td>
                          <td style={{ padding: "8px 10px" }}>
                            <span title={PARITY[l.rateParity][0]} className="inline-flex">
                              <Status k={PARITY[l.rateParity][1]}>{l.rateParity === "parity" ? "Igual" : l.rateParity === "undercut" ? "Menor" : "Mayor"}</Status>
                            </span>
                          </td>
                        </tr>
                      ))}
                      <tr className="sb">
                        <td className="font-semibold" style={{ padding: "8px 10px" }}>
                          Total
                        </td>
                        <td className="r tn" style={{ padding: "8px 10px" }}>
                          {fmt(tNet(t))}
                        </td>
                        <td className="r tn font-semibold" style={{ padding: "8px 10px" }}>
                          {fmt(tot)}
                        </td>
                        <td className="r tn font-semibold" style={{ padding: "8px 10px" }}>
                          {((tMargin(t) / tot) * 100).toFixed(1)}%
                        </td>
                        <td />
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm mut">
                  {"Sin cotizar todavía. Interés: "}
                  {DEST[t.destKey].n}
                  {c.prize ? " · premio del kiosco: " + c.prize : ""}.
                </p>
              )}
            </div>
          </div>
          <div className="bt px-5 py-3 flex gap-2 sb">
            <button
              className="b1"
              onClick={() => {
                setFocus(c.id);
                onClose();
                go("concierge");
              }}
            >
              <MessageSquare size={14} />
              Ir a Concierge
            </button>
            <button
              className="b2"
              onClick={() => {
                dispatch({ type: "UI", ui: { payPnr: t.pnr } });
                onClose();
                go("pagos");
              }}
            >
              <Landmark size={14} />
              Ir a Pagos
            </button>
          </div>
        </>
      )}
    </SlideOverDrawer>
  );
}
