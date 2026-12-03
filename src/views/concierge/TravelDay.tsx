/* Día de salida: vista previa móvil que recibe el viajero. */
import { Stagger, StaggerItem } from "@/components/ui/motion";
import type { ReactNode } from "react";
import { ArrowRight, Check, Plane } from "@/components/ui/icons";
import { Dot } from "@/components/ui/primitives";
import { hm } from "@/lib/format";
import { WX } from "./constants";
import type { DepositReceipt } from "./types";

function Row({ icon, t, children }: { icon: ReactNode; t: string; children: ReactNode }) {
  return (
    <div className="px-3 py-2.5 bt">
      <div className="flex items-center gap-1.5 text-xs mut">
        {icon}
        {t}
      </div>
      {children}
    </div>
  );
}

export function TravelDay({ m }: { m: DepositReceipt }) {
  const seed = [...m.pnr].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11),
    gate = "ABC"[seed % 3] + (1 + (seed % 14)),
    cruise = /royal|crucero|cabina/i.test(m.hotel || ""),
    wx = WX[m.code] || (["Clima estable", "ok"] as const);
  const chk = cruise
    ? "Cabina " + (9100 + (seed % 300))
    : (m.hotel || "Hotel")
        .split(" ")
        .filter((w) => /^[A-ZÁÉÍÓÚ]/.test(w))
        .slice(0, 2)
        .map((w) => w[0])
        .join("") +
      "-" +
      (1000 + (seed % 9000));
  const hora = m.hora || "08:20";
  return (
    <div className="fi self-start flex flex-wrap items-start gap-5" role="group" aria-label={`Tu día de viaje · ${m.pnr}`}>
      <div className="phone" aria-hidden="false">
        <div className="pnotch" />
        <div className="tday">
          <div className="px-3 pt-3 pb-2.5">
            <div className="text-xs mut">
              {"Hoy viajas · "}
              {m.mes}
              {" 2027"}
            </div>
            <div className="text-base font-semibold" style={{ letterSpacing: "-0.02em" }}>
              {"Quito → "}
              {m.dest}
            </div>
          </div>
          <Stagger>
          <StaggerItem>
          <Row icon={<Plane size={12} />} t={m.air || "Vuelo"}>
            <div className="flex items-end justify-between mt-1">
              <div>
                <div className="text-xs mut">Puerta</div>
                <div className="nm text-xl">{gate}</div>
              </div>
              <div>
                <div className="text-xs mut">Embarque</div>
                <div className="nm text-xl">{hm(hora, -40)}</div>
              </div>
              <div className="text-right">
                <div className="text-xs mut">Sale</div>
                <div className="nm text-xl">{hora}</div>
              </div>
            </div>
          </Row>
          </StaggerItem>
          <StaggerItem>
          <Row icon={<Check size={12} />} t={cruise ? "Check-in del crucero" : "Check-in del hotel"}>
            <div className="flex items-baseline justify-between mt-1">
              <span className="nm text-base">{chk}</span>
              <span className="text-xs mut truncate" style={{ maxWidth: 110 }}>
                {cruise ? "Muelle desde 11:00" : "Desde 15:00"}
              </span>
            </div>
          </Row>
          </StaggerItem>
          <StaggerItem>
          <Row icon={<ArrowRight size={12} />} t="Traslado VIP">
            <div className="text-sm mt-0.5">
              {"Te recogemos a las "}
              <span className="nm">{hm(hora, -180)}</span>
            </div>
            <div className="text-xs mut">Conductor y placa llegan por WhatsApp</div>
          </Row>
          </StaggerItem>
          </Stagger>
          <div className="px-3 py-2.5 bt">
            <div className="flex items-start gap-2 text-xs">
              <span className="mt-1">
                <Dot k={wx[1]} />
              </span>
              <div>
                <div className="font-medium ink">{wx[0]}</div>
                <div className="mut">
                  {"Clima en "}
                  {m.dest}
                  {" · seguro activo, asistencia 24/7"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="text-sm" style={{ maxWidth: 240 }}>
        <div className="lbl">Tu día de viaje</div>
        <p className="mut mt-1">Así llega a tu celular el día de salida: puerta y horario, tu código de check-in, la hora del traslado y el clima en destino. Se actualiza solo si algo cambia.</p>
      </div>
    </div>
  );
}
