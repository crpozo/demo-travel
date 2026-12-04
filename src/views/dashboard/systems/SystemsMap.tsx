/* Conexión de sistemas · maqueta 3D con panel explicativo y «recorrido de una reserva». */
import { Suspense, lazy, useEffect, useState } from "react";
import { Lock, Pause, Play, Search } from "@/components/ui/icons";
import { LINKS, MODE_LABEL, NODES, STORY, TIER_LABEL, linksOf, nodeOf } from "./arch";

const SystemsScene3D = lazy(() => import("@/scenes3d/SystemsScene3D"));

const AGENTS = NODES.filter((x) => x.tier === "agente");

const KIND = { canal: "Canal", agente: "Agente de IA", sistema: "Sistema" } as const;

export function SystemsMap() {
  const [sel, setSel] = useState<string | null>(null);
  /** Paso del recorrido en marcha, o -1 si está detenido. */
  const [step, setStep] = useState(-1);
  useEffect(() => {
    if (step < 0) return;
    const t = setTimeout(() => setStep((x) => (x + 1 < STORY.length ? x + 1 : -1)), 3400);
    return () => clearTimeout(t);
  }, [step]);
  /** Presentación: mientras nadie toca nada, se ilumina un agente a la vez para que sus conexiones se lean solas. */
  const [auto, setAuto] = useState(0);
  useEffect(() => {
    if (auto < 0 || step >= 0) return;
    const t = setTimeout(() => setAuto((x) => (x < 0 ? x : (x + 1) % AGENTS.length)), 3600);
    return () => clearTimeout(t);
  }, [auto, step]);
  const shown = step >= 0 ? STORY[step][0] : auto >= 0 ? AGENTS[auto].id : sel;
  const n = shown ? nodeOf(shown) : undefined;
  const pick = (id: string | null) => {
    setStep(-1);
    setAuto(-1);
    setSel((x) => (x === id && auto < 0 ? null : id));
  };
  return (
    <section className="sf bd rounded-lg overflow-hidden" aria-label="Cómo se conectan los agentes con los sistemas">
      <div className="px-4 py-3 bb flex flex-wrap items-center justify-between gap-3">
        <h2 className="ed text-base">Cómo trabajan juntos</h2>
        <div className="flex flex-wrap items-center gap-4 text-xs mut">
          <span className="inline-flex items-center gap-1.5">
            <span style={{ width: 18, borderTop: "2px solid #14140F" }} />
            Con aprobación del equipo
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span style={{ width: 18, borderTop: "2px dashed #6E6E64" }} />
            Solo consulta
          </span>
          <button className={step >= 0 ? "b2" : "b1"} onClick={() => (step >= 0 ? setStep(-1) : (setSel(null), setAuto(-1), setStep(0)))}>
            {step >= 0 ? <Pause size={14} /> : <Play size={14} />}
            {step >= 0 ? "Detener" : "Ver el recorrido de una reserva"}
          </button>
        </div>
      </div>
      <div className="arch">
        <div className="arch-stage">
          <Suspense fallback={<div className="w-full h-full sk" />}>
            <SystemsScene3D sel={shown} onPick={pick} />
          </Suspense>
          {step >= 0 && (
            <div className="arch-cap" role="status">
              <span className="nm text-xs mut">
                {step + 1}/{STORY.length}
              </span>
              <span>{STORY[step][1]}</span>
            </div>
          )}
        </div>
        <aside className="arch-side">
          {n ? (
            <>
              <p className="text-xs mut flex items-center gap-1.5">
                {n.c && <span className="inline-block rounded-full" style={{ width: 8, height: 8, background: n.c }} />}
                {KIND[n.tier]}
              </p>
              <h3 className="ed text-lg" style={{ lineHeight: 1.2 }}>
                {n.n}
              </h3>
              <p className="text-sm mt-2" style={{ lineHeight: 1.55 }}>
                {n.d}
              </p>
              <p className="text-xs mut mt-5 mb-1">Se conecta con</p>
              <ul className="dv text-sm">
                {linksOf(n.id).map((l) => {
                  const o = nodeOf(l.a === n.id ? l.b : l.a);
                  if (!o) return null;
                  return (
                    <li key={o.id}>
                      <button className="w-full text-left py-2.5 flex items-start gap-2.5 hv rounded-md px-1" onClick={() => pick(o.id)}>
                        {l.mode === "aprobacion" ? <Lock size={14} className="mt-0.5 shrink-0" /> : <Search size={14} className="mt-0.5 shrink-0 mut" />}
                        <span className="min-w-0">
                          <span className="block font-medium">{o.n}</span>
                          <span className="block text-xs mut">{MODE_LABEL[l.mode]}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <>
              <h3 className="ed text-lg">Tres pisos, un solo flujo</h3>
              <ol className="dv text-sm mt-2">
                {(["canal", "agente", "sistema"] as const).map((t, i) => (
                  <li key={t} className="py-3 flex gap-3">
                    <span className="nm mut">{i + 1}</span>
                    <span>
                      <span className="block font-medium">{TIER_LABEL[t]}</span>
                      <span className="block text-xs mut" style={{ lineHeight: 1.5 }}>
                        {t === "canal" ? "Por donde llegan los clientes y trabaja el equipo." : t === "agente" ? "Siete agentes que atienden, buscan, concilian y facturan sin descanso." : "Donde vive la información: nunca se cambia nada sin aprobación del equipo."}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="text-xs mut mt-4" style={{ lineHeight: 1.5 }}>
                Toca cualquier pieza para ver con qué se conecta. <span className="tn">{NODES.filter((x) => x.tier === "agente").length}</span> agentes · <span className="tn">{LINKS.length}</span> conexiones.
              </p>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
