/* Reserva con aprobación del equipo: preparar, revisar margen y vencimiento, confirmar y emitir. */
import type { ReactNode } from "react";
import { ArrowRight, Check, CreditCard, Lock } from "@/components/ui/icons";
import { Status } from "@/components/ui/primitives";
import { SegPill } from "@/components/ui/SegmentedControl";
import { fmt } from "@/lib/format";
import type { SemKey } from "@/types/agency";
import { HOLD_H, MIN_MARGIN, expiry, payCodeFor } from "./constants";
import type { ApprovalFlow, BookingMode } from "./types";

const STEPS = ["Preparar reserva", "Revisar margen y vencimiento", "Confirmar y emitir"];
const MODES: [BookingMode, string][] = [
  ["deposit", "Depósito 30%"],
  ["hold", "Bloqueo " + HOLD_H + " h"],
];

interface Check4 {
  l: string;
  v: ReactNode;
  k?: SemKey;
  note?: string;
}

interface Props {
  hitl: ApprovalFlow;
  pnr: string;
  /** Costo neto, margen ($ y %) y venta total de la selección actual. */
  net: number;
  mg: number;
  mgp: number;
  tot: number;
  onMode: (mode: BookingMode) => void;
  onPrepare: (mode: BookingMode) => void;
  onReview: () => void;
  onConfirm: () => void;
  onBack: () => void;
}

export function ApprovalSteps({ hitl, pnr, net, mg, mgp, tot, onMode, onPrepare, onReview, onConfirm, onBack }: Props) {
  const st = hitl.step;
  const ok = mgp >= MIN_MARGIN;
  const checks: Check4[] = [
    { l: "Costo neto", v: <span className="tn">{fmt(net)}</span> },
    {
      l: "Margen",
      v: (
        <span className="tn">
          {fmt(mg)}
          {" · "}
          {mgp.toFixed(1)}%
        </span>
      ),
      k: ok ? "ok" : "warn",
      note: ok ? `Sobre el mínimo de ${MIN_MARGIN}%` : `Bajo el mínimo de ${MIN_MARGIN}%`,
    },
    {
      l: hitl.mode === "deposit" ? "Depósito a cobrar" : "Bloqueo",
      v:
        hitl.mode === "deposit" ? (
          <span className="tn">{fmt(tot * 0.3)}</span>
        ) : (
          <span className="tn">
            {HOLD_H}
            {" h"}
          </span>
        ),
    },
    { l: "Vence", v: <span className="tn">{expiry()}</span> },
  ];
  return (
    <div className="bt">
      <ol className="grid grid-cols-3 bb">
        {STEPS.map((l, i) => {
          const done = st > i,
            curS = st === i;
          return (
            <li key={l} className={"px-3 py-2.5 flex items-center gap-2 text-xs " + (i ? "bl " : "") + (curS ? "sf" : "sb")}>
              <span
                className="flex items-center justify-center rounded-full tn font-semibold shrink-0"
                style={{ width: 20, height: 20, background: done ? "#14140F" : "#FFFFFF", color: done ? "#FAFAF5" : "#14140F", border: "1px solid " + (done || curS ? "#14140F" : "#D2D2C8") }}
              >
                {done ? <Check size={11} strokeWidth={3} /> : i + 1}
              </span>
              <span className={curS ? "font-semibold ink" : done ? "ink" : "mut"}>{l}</span>
            </li>
          );
        })}
      </ol>
      <div className="px-4 py-3 flex flex-col gap-3">
        {hitl.reset && st === 0 && <Status k="warn">Cambiaste la selección: vuelve a preparar la reserva.</Status>}
        {st === 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="seg" role="group" aria-label="Tipo de reserva">
              <SegPill />
              {MODES.map(([k, l]) => (
                <button key={k} aria-pressed={hitl.mode === k} onClick={() => onMode(k)}>
                  {l}
                </button>
              ))}
            </div>
            <button className="b1" onClick={() => onPrepare(hitl.mode)}>
              Preparar reserva
              <ArrowRight size={14} />
            </button>
            <span className="text-xs mut">Queda registrada como «Preparada». Nada se cobra todavía.</span>
          </div>
        )}
        {st >= 1 && (
          <div className="grid grid-cols-2 md:grid-cols-4 bd rounded-md" style={{ gap: 1, background: "#D2D2C8" }}>
            {checks.map((m) => (
              <div key={m.l} className="sf px-3 py-2">
                <div className="text-xs mut">{m.l}</div>
                <div className="text-sm font-medium">{m.v}</div>
                {m.note && m.k && <Status k={m.k}>{m.note}</Status>}
              </div>
            ))}
          </div>
        )}
        {st >= 1 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Lock size={13} className="mut" />
            <span className="mut">Enlace de pago seguro</span>
            <span className="nm ink bd rounded-sm px-1.5">
              pay.mvevip.com/l/
              {payCodeFor(pnr)}
            </span>
            <span className="mut">El cliente paga con su banco (Datafast con verificación 3-D Secure); la tarjeta nunca pasa por el chat ni por el asesor.</span>
          </div>
        )}
        {st === 1 && (
          <div className="flex flex-wrap items-center gap-3">
            <button className="b1" onClick={onReview}>
              <Check size={14} />
              Revisar margen y vencimiento
            </button>
            <span className="text-xs mut">Deja constancia de la revisión del asesor.</span>
          </div>
        )}
        {st === 2 && (
          <div className="flex flex-wrap items-center gap-3">
            <button className="b1" onClick={onConfirm}>
              {hitl.mode === "deposit" ? <CreditCard size={14} /> : <Lock size={14} />}
              Confirmar y emitir
            </button>
            <button className="b2" onClick={onBack}>
              Volver
            </button>
            <span className="text-xs mut">{hitl.mode === "deposit" ? "Pasa el viaje a «Abonado», registra el cobro y actualiza el saldo." : "Pasa el viaje a «Bloqueado» hasta el vencimiento."}</span>
          </div>
        )}
      </div>
    </div>
  );
}
