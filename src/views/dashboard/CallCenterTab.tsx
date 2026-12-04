/* Dashboard · Call Center: llamada en vivo con copiloto, ficha autocompletada y sala de supervisión. */
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import type { SemKey } from "@/types/agency";
import { SEM, agentName } from "@/data/seed";
import { fmt } from "@/lib/format";
import { clientOf, tMargin, tNet, tTotal, tripOf } from "@/lib/agency";
import { useAgency } from "@/store/useAgencyStore";
import { ArrowRight, Check, PanelRightClose, PanelRightOpen, Pause, Play, RotateCcw } from "@/components/ui/icons";
import { Dot, KV, ParBadge, Section, Status, TripStatus, Waveform } from "@/components/ui/primitives";
import { BackToCalls, CallSummary, CallsBoard, LIVE_ID } from "./callcenter/CallsBoard";
import { CALL, CHK, CONF_MIN, FKEYS, PAOLA_CASE, SEC_AT, mmss, type CallLine, type ChkKey, type FieldFill, type FieldKey } from "./callcenter/script";

type Confirmed = Partial<Record<FieldKey, boolean>>;

/** Call Center: tablero de llamadas; al abrir una, su detalle. */
export function CallCenterTab() {
  const [open, setOpen] = useState<string | null>(null);
  if (!open) return <CallsBoard onOpen={setOpen} />;
  return open === LIVE_ID ? <LiveCall onBack={() => setOpen(null)} /> : <CallSummary id={open} onBack={() => setOpen(null)} />;
}

function LiveCall({ onBack }: { onBack: () => void }) {
  const { state: s, dispatch, toast } = useAgency();
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [tick, setTick] = useState(0);
  const [side, setSide] = useState(true);
  const [okF, setOkF] = useState<Confirmed>({});
  const [exp, setExp] = useState(false);
  const trRef = useRef<HTMLDivElement>(null);
  const done = i >= CALL.length;

  useEffect(() => {
    if (!play) return;
    const t = setInterval(() => setI((x) => (x >= CALL.length ? x : x + 1)), 2200);
    return () => clearInterval(t);
  }, [play]);
  useEffect(() => {
    if (done) setPlay(false);
  }, [done]);
  useEffect(() => {
    if (trRef.current) trRef.current.scrollTop = trRef.current.scrollHeight;
  }, [i]);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const c = clientOf(s, "roberto"),
    trip = tripOf(s, "MV-0426");
  if (!c || !trip) return null;

  const saved = trip.lineItems.some((l) => l.kind === "extra");
  /* El reloj de la llamada depende solo de cuántas líneas se han dicho. */
  const sec = SEC_AT[i];
  const lines = CALL.slice(0, i);
  const fill = lines.reduce<FieldFill>((acc, l) => Object.assign(acc, l.fill), {});
  const chk = new Set<ChkKey>(lines.flatMap((l) => (l.chk ? [l.chk] : [])));
  const tip = [...lines].reverse().find((l) => l.tip)?.tip;
  const sent = [0, ...lines.map((l) => l.s)];
  const last = sent[sent.length - 1];
  const isLowField = (k: FieldKey): boolean => {
    const f = fill[k];
    return !!f && f[1] < CONF_MIN;
  };
  const low = FKEYS.filter(isLowField),
    pending = low.filter((k) => !okF[k]);

  const start = () => {
    if (play) {
      setPlay(false);
      return;
    }
    if (i === 0) setI(1);
    setPlay(true);
    setSide(true);
  };
  const restart = () => {
    setPlay(false);
    setI(0);
    setOkF({});
  };
  const sc: SemKey = last < -0.2 ? "bad" : last > 0.3 ? "ok" : "warn";
  const pts = sent.map((v, k) => `${(k / CALL.length) * 300},${32 - v * 26}`).join(" ");
  const hl = (l: CallLine): ReactNode => {
    if (!l.hl) return l.t;
    const [a, b] = l.t.split(l.hl);
    return (
      <>
        {a}
        <span style={{ borderBottom: "2px solid " + SEM.warn }}>{l.hl}</span>
        {b}
      </>
    );
  };
  const history = s.auditLog.filter((a) => a.clientId === "roberto").slice(0, 5);
  const confirmField = (k: FieldKey) => {
    const f = fill[k];
    if (!f) return;
    setOkF((x) => ({ ...x, [k]: true }));
    dispatch({ type: "AUDIT", agent: "callcenter", kind: "write", hitl: "confirmed", summary: `Gabriela R. confirmó el campo «${k}» de MV-0426 (confianza ${f[1]}%)`, clientId: "roberto" });
  };
  const canSave = done && pending.length === 0 && !saved;
  const speaking = play && !done && i > 0;

  return (
    <div className="flex flex-col min-h-full">
      <div className="px-6 md:px-8 py-3 bb sf flex flex-wrap items-center gap-4">
        <BackToCalls onBack={onBack} />
        <div className="flex-1" style={{ minWidth: 260 }}>
          <div className="flex flex-wrap items-center gap-2 text-xs mut">
            <span className="nm ink">MV-0426</span>
            <span className="nm">UIO → MIA</span>
            <TripStatus st={trip.status} />
            <span>· Asesora Gabriela R.</span>
          </div>
          <h2 className="ed text-xl">{c.name}</h2>
          <p className="text-sm mut">
            {c.city}
            {" · "}
            {c.source}
            {" · "}
            {c.prefs}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 bd rounded-md px-3 py-1.5 text-sm sf">
            <Waveform active={speaking} color={i > 0 && CALL[i - 1].w === "ag" ? "#3B82F6" : "#14140F"} />
            <span className="text-xs mut whitespace-nowrap" style={{ minWidth: 92 }}>
              {speaking ? (CALL[i - 1].w === "ag" ? "Habla Gabriela R." : "Habla Roberto J.") : "Sin audio"}
            </span>
            <Dot k={play ? "bad" : done ? "ok" : "off"} />
            <span>{done ? "Llamada finalizada" : play ? "En llamada" : i ? "En pausa" : "Sin iniciar"}</span>
            <span className="nm">{mmss(sec)}</span>
          </span>
          <button className="b1" onClick={start} disabled={done}>
            {play ? <Pause size={14} /> : <Play size={14} />}
            {done ? "Finalizada" : play ? "Pausar" : i ? "Continuar" : "Reproducir"}
          </button>
          <button className="b2" onClick={restart} aria-label="Reiniciar llamada">
            <RotateCcw size={14} />
          </button>
          <button className="b2" onClick={() => setSide((x) => !x)} aria-pressed={side} aria-label={side ? "Ocultar transcripción" : "Mostrar transcripción"}>
            {side ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
            <span className="hidden md:inline">Transcripción</span>
          </button>
        </div>
      </div>
      <div className="cc flex-1">
        <div className="cq flex-1 min-w-0 p-6 md:p-8 flex flex-col gap-5">
          <div className="cgrid">
            <div>
              <Section
                title={"Ficha ERP · autocompletado"}
                sub={`Campos con confianza menor a ${CONF_MIN}% requieren confirmación antes de guardar`}
                right={
                  <span className="text-xs mut whitespace-nowrap">
                    <span className="tn">{Object.keys(fill).length}</span>
                    {"/"}
                    <span className="tn">{FKEYS.length}</span>
                    {" campos"}
                  </span>
                }
                pad={false}
              >
                <dl className="dv">
                  {FKEYS.map((k) => {
                    const f = fill[k],
                      isLow = isLowField(k),
                      conf = okF[k];
                    return (
                      <div
                        key={k}
                        className="grid gap-3 items-center px-4 py-2.5 text-sm"
                        style={{ gridTemplateColumns: "100px minmax(0,1fr) 48px 128px", background: isLow && !conf ? "rgba(245,158,11,.08)" : undefined, boxShadow: isLow && !conf ? "inset 2px 0 0 #F59E0B" : "none" }}
                      >
                        <dt className="mut">{k}</dt>
                        <dd className={f ? "font-medium" : "mut"}>{f ? f[0] : "—"}</dd>
                        <span className="tn text-xs text-right" style={{ color: f ? (isLow ? "#B45309" : "#047857") : "#6E6E64" }}>
                          {f ? f[1] + "%" : ""}
                        </span>
                        <span className="text-right">
                          {isLow && !conf && (
                            <button className="b2 whitespace-nowrap" style={{ padding: "3px 8px", fontSize: 12, borderColor: "#F59E0B" }} onClick={() => confirmField(k)}>
                              Confirmar campo
                            </button>
                          )}
                          {isLow && conf && <Status k="ok">Confirmado</Status>}
                        </span>
                      </div>
                    );
                  })}
                </dl>
                <div className="bt px-4 py-3 flex flex-wrap items-center gap-3 sb">
                  <button
                    className="b1"
                    disabled={!canSave}
                    onClick={() => {
                      dispatch({ type: "CALL_SAVED", pnr: "MV-0426", confirmed: low.length });
                      toast("Ficha guardada en MV-0426 y link de pago preparado.");
                    }}
                  >
                    {saved ? (
                      <>
                        <Check size={14} />
                        Guardado en el ERP
                      </>
                    ) : (
                      "Guardar en el ERP"
                    )}
                  </button>
                  <span className="text-xs mut">
                    {saved ? (
                      "Cena de celebración añadida al viaje."
                    ) : !done ? (
                      "Disponible al terminar la llamada."
                    ) : pending.length ? (
                      <>
                        {"Falta confirmar: "}
                        <span className="font-medium" style={{ color: "#B45309" }}>
                          {pending.join(", ")}
                        </span>
                      </>
                    ) : (
                      "Todo verificado. Listo para guardar."
                    )}
                  </span>
                </div>
              </Section>
            </div>
            <div className="flex flex-col gap-5">
              <Section title="Cliente" sub="Datos del ERP" pad={false}>
                <div className="px-4 py-1">
                  <KV
                    rows={[
                      ["Ciudad", c.city],
                      ["Origen", c.source],
                      ["Viaja con", c.travelsWith],
                      ["Prefiere", c.prefs],
                      ["Asesor", s.sellers.find((x) => x.id === c.seller)?.n ?? c.seller],
                    ]}
                  />
                </div>
              </Section>
              <Section title="Historial" sub="Actividad de agentes con este cliente" pad={false}>
                <ol className="dv">
                  {history.length === 0 && <li className="px-4 py-3 text-sm mut">Sin acciones todavía.</li>}
                  {history.map((a) => (
                    <li key={a.id} className="px-4 py-2.5 text-sm">
                      <div className="flex justify-between gap-2 text-xs">
                        <span className="font-semibold">{agentName(a.agent)}</span>
                        <span className="nm mut">{a.ts}</span>
                      </div>
                      <div className="mt-0.5">{a.summary}</div>
                    </li>
                  ))}
                </ol>
              </Section>
            </div>
          </div>
          <Section title="Partidas de MV-0426" sub="Se actualizan al guardar la ficha" pad={false}>
            <div className="overflow-x-auto scr">
              <table className="tbl" style={{ minWidth: 560 }}>
                <thead>
                  <tr>
                    <th>Proveedor</th>
                    <th>Partida</th>
                    <th className="r">Costo neto</th>
                    <th className="r">Venta</th>
                    <th className="r">Margen</th>
                    <th>Paridad</th>
                  </tr>
                </thead>
                <tbody>
                  {trip.lineItems.map((l) => (
                    <tr key={l.id} className={l.kind === "extra" ? "fi" : ""}>
                      <td className="font-medium whitespace-nowrap">{l.supplier}</td>
                      <td className="mut">{l.desc}</td>
                      <td className="r tn">{fmt(l.netCost)}</td>
                      <td className="r tn">{fmt(l.sellPrice)}</td>
                      <td className="r tn">
                        {l.marginPct}%
                      </td>
                      <td>
                        <ParBadge p={l.rateParity} />
                      </td>
                    </tr>
                  ))}
                  <tr className="sb">
                    <td className="font-semibold">Total</td>
                    <td />
                    <td className="r tn">{fmt(tNet(trip))}</td>
                    <td className="r tn font-semibold">{fmt(tTotal(trip))}</td>
                    <td className="r tn font-semibold">
                      {((tMargin(trip) / tTotal(trip)) * 100).toFixed(1)}%
                    </td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>
          <Section title={"Sala de supervisión"} sub="Alerta cuando una llamada se complica" pad={false}>
            <div className="overflow-x-auto scr">
              <table className="tbl" style={{ minWidth: 620 }}>
                <thead>
                  <tr>
                    <th style={{ width: 28 }} />
                    <th>Asesor</th>
                    <th>Estado</th>
                    <th>Tema</th>
                    <th className="r">Tiempo</th>
                  </tr>
                </thead>
                <tbody>
                  {s.floor.map((f) => {
                    const n = s.sellers.find((x) => x.id === f.id)?.n ?? f.id,
                      t = f.id === "gabriela" ? sec : f.st === "call" ? f.secs + (f.resolved ? 0 : tick) : f.secs,
                      isP = f.id === "paola",
                      open = isP && exp;
                    return (
                      <Fragment key={f.id}>
                        <tr className={isP ? "cursor-pointer" : ""} onClick={isP ? () => setExp((x) => !x) : undefined} style={f.alert ? { background: "rgba(239,68,68,.06)", boxShadow: "inset 2px 0 0 #EF4444" } : undefined}>
                          <td>
                            {isP && (
                              <button
                                aria-expanded={open}
                                aria-label={open ? "Contraer detalle" : "Ver causa raíz"}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExp((x) => !x);
                                }}
                                className="mut inline-flex"
                                style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform .3s ease-out" }}
                              >
                                <ArrowRight size={14} />
                              </button>
                            )}
                          </td>
                          <td className="font-semibold whitespace-nowrap">{n}</td>
                          <td>
                            <Status k={f.alert ? "bad" : f.resolved ? "ok" : f.st === "call" ? "act" : f.st === "wrap" ? "warn" : "ok"}>
                              {f.alert ? "Alerta" : f.resolved ? "Resuelta" : f.st === "call" ? "En llamada" : f.st === "wrap" ? "Post-llamada" : "Libre"}
                            </Status>
                          </td>
                          <td>{f.topic}</td>
                          <td className="r nm text-xs">{f.st === "call" ? mmss(t) : "—"}</td>
                        </tr>
                        {open && (
                          <tr className="fi">
                            <td />
                            <td colSpan={4} style={{ paddingTop: 4 }}>
                              <div className="grid gap-4 md:grid-cols-2 bd rounded-md p-4 sf">
                                <div>
                                  <div className="lbl mb-1">Causa raíz</div>
                                  <p className="text-sm">{PAOLA_CASE.cause}</p>
                                  <div className="text-xs mut mt-2">
                                    {PAOLA_CASE.client}
                                    {" · "}
                                    <span className="nm">{PAOLA_CASE.ref}</span>
                                    {" · penalidad "}
                                    <span className="tn">{fmt(PAOLA_CASE.penalty)}</span>
                                  </div>
                                </div>
                                <div>
                                  <div className="lbl mb-1">Política y recomendación</div>
                                  <p className="text-sm">{PAOLA_CASE.policy}</p>
                                  <div className="mt-3">
                                    {f.alert ? (
                                      <button
                                        className="b1"
                                        onClick={() => {
                                          dispatch({ type: "ALERT_RESOLVE", id: "paola", penalty: PAOLA_CASE.penalty, client: PAOLA_CASE.client });
                                          toast("Exoneración aprobada y registrada en Actividad de agentes.");
                                        }}
                                      >
                                        <Check size={14} />
                                        Intervenir y aprobar exoneración
                                      </button>
                                    ) : (
                                      <Status k="ok">Exoneración aprobada por supervisión</Status>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Section>
        </div>
        <aside className={"cc-side sf " + (side ? "" : "off")} aria-label={"Transcripción y copiloto"} aria-hidden={!side}>
          <div className="cc-in dv">
            <div className="px-5 py-3 flex items-center justify-between">
              <span className="text-sm font-semibold">Transcripción en vivo</span>
              <span className="nm text-xs mut">{mmss(sec)}</span>
            </div>
            <div ref={trRef} className="overflow-y-auto scr dv" style={{ height: 320 }}>
              {i === 0 && <p className="px-5 py-4 text-sm mut">Pulsa Reproducir: la transcripción aparece línea por línea.</p>}
              {lines.map((l, k) => (
                <div key={k} className="fi px-5 py-2 text-sm">
                  <div className={"text-xs font-semibold " + (l.w === "ag" ? "ink" : "mut")}>{l.w === "ag" ? "Asesora" : "Cliente"}</div>
                  {hl(l)}
                </div>
              ))}
            </div>
            <div className="px-5 py-4">
              <div className="lbl mb-2">Sugerencia en vivo</div>
              {tip && !done ? (
                <div className="fi pl-3" style={{ borderLeft: "2px solid " + SEM.act }}>
                  <div className="text-sm font-semibold">{tip[0]}</div>
                  <p className="text-sm mut mt-0.5">{tip[1]}</p>
                </div>
              ) : (
                <p className="text-sm mut">{done ? "Llamada finalizada." : "Sin sugerencias todavía."}</p>
              )}
            </div>
            <div className="px-5 py-4">
              <div className="flex justify-between items-center mb-2">
                <span className="lbl">Ánimo del cliente</span>
                <Status k={sc}>{last < -0.2 ? "Dudando" : last > 0.5 ? "Entusiasmado" : last > 0.15 ? "Interesado" : "Neutral"}</Status>
              </div>
              <svg viewBox="0 0 300 64" width="100%" height="64" preserveAspectRatio="none" aria-label={"Ánimo del cliente durante la llamada"}>
                <line x1="0" y1="32" x2="300" y2="32" stroke="#E5E7EB" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
                <polyline points={pts} fill="none" stroke={SEM[sc]} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <div className="px-5 py-4">
              <div className="lbl mb-2">Guion y cumplimiento</div>
              <ul className="flex flex-col gap-1.5 text-sm">
                {CHK.map(([k, t]) => (
                  <li key={k} className={"flex items-center gap-2 " + (chk.has(k) ? "ink" : "mut")}>
                    <span className="flex items-center justify-center rounded-full" style={{ width: 16, height: 16, border: "1px solid " + (chk.has(k) ? SEM.ok : "#E5E7EB"), background: chk.has(k) ? SEM.ok : "transparent" }}>
                      {chk.has(k) && <Check size={11} color="#fff" strokeWidth={3} />}
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            {done && (
              <div className="px-5 py-4 fi">
                <div className="lbl mb-2">Resumen al colgar</div>
                <p className="text-sm">Roberto quiere el crucero por el Caribe de octubre de 2027 por el cumpleaños 60 de su esposa. Objetó el precio; aceptó al ver lo incluido y el pago en 12 cuotas. Pidió cena de celebración a bordo.</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
