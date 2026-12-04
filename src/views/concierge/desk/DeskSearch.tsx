/* Concierge (Asesor) · mostrador: el asesor escribe lo que pide el cliente y ve al instante
   las mejores opciones de vuelo, alojamiento y tours de todas las fuentes, con el total armado. */
import { useEffect, useMemo, useState } from "react";
import { DEST } from "@/data/seed";
import { fmt, reducedMotion } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import { ArrowRight, Check, Search } from "@/components/ui/icons";
import {
  DESK_EXAMPLES,
  DESK_FIRST,
  dayLabel,
  defaults,
  deskSearch,
  parseDesk,
  type DeskParams,
  type FlightOpt,
} from "./search";

const MARGIN = 0.126;
const THINK = ["Entendiendo el pedido: destino, fechas, horas y viajeros", "Consultando tarifa directa y GDS de las aerolíneas", "Comparando con portales públicos (OTA)", "Revisando hoteles, cabinas y tours disponibles", "Ordenando por precio y cercanía a la hora pedida"];

function Tag({ t }: { t: string }) {
  return <span className="desk-tag">{t}</span>;
}

function Pick({ on }: { on: boolean }) {
  return (
    <span
      className="flex items-center justify-center rounded-full shrink-0 mt-0.5"
      style={{
        width: 16,
        height: 16,
        border: "1px solid " + (on ? "#14140F" : "#E5E7EB"),
        background: on ? "#14140F" : "#FFFFFF",
      }}
    >
      {on && <Check size={10} color="#FFFFFF" strokeWidth={3} />}
    </span>
  );
}

export function DeskSearch() {
  const { dispatch, toast } = useAgency();
  const [text, setText] = useState("");
  const [p, setP] = useState<DeskParams>(() =>
    parseDesk(DESK_FIRST, defaults()),
  );
  /** Selección manual por columna; null = la primera (la recomendada). */
  const [fl, setFl] = useState<string | null>(null);
  const [st, setSt] = useState<string | null>(null);
  const [tr, setTr] = useState<string[]>([]);
  /** Barrido breve de fuentes al lanzar una búsqueda nueva. */
  const [scan, setScan] = useState(0);
  /** Nada se muestra hasta que el asesor lanza la primera búsqueda. */
  const [searched, setSearched] = useState(false);
  const [ms, setMs] = useState(640);

  const r = useMemo(() => deskSearch(p), [p]);
  const run = (t: string, base: DeskParams = p) => {
    const t0 = performance.now();
    const next = parseDesk(t, base);
    deskSearch(next);
    setMs(Math.round(540 + (performance.now() - t0) + (t.length % 7) * 31));
    setP(next);
    setFl(null);
    setSt(null);
    setTr([]);
    setScan(1);
    setSearched(true);
  };
  useEffect(() => {
    if (!scan) return;
    // La IA «piensa» paso a paso y al terminar entrega la respuesta.
    const t = setTimeout(() => setScan((x) => (x >= THINK.length ? 0 : x + 1)), reducedMotion() ? 0 : 430);
    return () => clearTimeout(t);
  }, [scan]);
  const set = (patch: Partial<DeskParams>) => {
    setP((x) => {
      const n = { ...x, ...patch };
      if (n.back <= n.out) n.back = n.out;
      return n;
    });
    setFl(null);
    setSt(null);
  };

  const f: FlightOpt = r.flights.find((x) => x.id === fl) ?? r.flights[0];
  const h = r.stays.find((x) => x.id === st) ?? r.stays[0];
  const tours = r.tours.filter((x) => tr.includes(x.id));
  const total =
    f.pp * p.pax +
    (h?.total ?? 0) +
    tours.reduce((a, x) => a + x.pp * p.pax, 0);
  const otaFlight =
    [[f.src, f.pp] as const, ...f.alt].find(
      (x) => x[0] === "Portal público",
    )?.[1] ?? f.pp;
  const publicTotal =
    otaFlight * p.pax +
    (h?.ota ?? 0) +
    tours.reduce((a, x) => a + Math.round(x.pp * 1.08) * p.pax, 0);
  const save = Math.max(0, publicTotal - total);
  const over = p.max !== null && total > p.max;
  const found = r.sources.reduce((a, s) => a + s[1], 0);
  const cruise = p.dest === "crucero";
  const send = () => {
    dispatch({
      type: "AUDIT",
      agent: "web-buscador",
      kind: "read",
      hitl: "accepted",
      summary: `Buscador comparó ${found} opciones para ${DEST[p.dest].n} (${dayLabel(p.out)} – ${dayLabel(p.back)}, ${p.pax} viajeros): mejor combinación ${fmt(total)}`,
    });
    toast("Propuesta enviada al cliente por WhatsApp · " + fmt(total));
  };

  return (
    <div className="desk">
      <form
        className="desk-ask"
        onSubmit={(e) => {
          e.preventDefault();
          run(text.trim() ? text : DESK_FIRST, searched ? p : defaults());
          if (!text.trim()) setText(DESK_FIRST);
        }}
      >
        <label className="desk-box">
          <Search size={18} className="mut shrink-0" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escribe lo que pide el cliente: destino, fechas, horas, viajeros, presupuesto…"
            aria-label="Pedido del cliente"
            autoComplete="off"
          />
          <button className="b1" type="submit">
            Buscar
            <ArrowRight size={14} />
          </button>
        </label>
        <div className="desk-exs scr">
          {[DESK_FIRST, ...DESK_EXAMPLES].map((e) => (
            <button
              key={e}
              type="button"
              className="desk-ex"
              onClick={() => {
                setText(e);
              }}
            >
              {e}
            </button>
          ))}
        </div>
      </form>

      {scan > 0 && (
        <ol className="desk-think" role="status" aria-label="Buscando">
          {THINK.map((t, i) => (
            <li key={t} data-st={i + 1 < scan ? "ok" : i + 1 === scan ? "on" : "wait"}>
              <span className="desk-think-dot">{i + 1 < scan && <Check size={11} strokeWidth={3} />}</span>
              {t}
            </li>
          ))}
        </ol>
      )}
      {searched && !scan && (
        <>
          <div className="desk-params" aria-label="Parámetros de la búsqueda">
            <label>
              <span>Destino</span>
              <select
                className="inp"
                value={p.dest}
                onChange={(e) => set({ dest: e.target.value })}
              >
                {Object.keys(DEST).map((k) => (
                  <option key={k} value={k}>
                    {DEST[k].n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Salida</span>
              <span className="flex gap-1.5">
                <input
                  className="inp nm"
                  type="date"
                  value={p.out}
                  onChange={(e) =>
                    e.target.value &&
                    set({
                      out: e.target.value,
                      back: e.target.value >= p.back ? e.target.value : p.back,
                    })
                  }
                />
                <input
                  className="inp nm desk-h"
                  type="time"
                  value={p.outH}
                  onChange={(e) =>
                    e.target.value && set({ outH: e.target.value })
                  }
                  aria-label="Hora de salida"
                />
              </span>
            </label>
            <label>
              <span>Regreso</span>
              <span className="flex gap-1.5">
                <input
                  className="inp nm"
                  type="date"
                  min={p.out}
                  value={p.back}
                  onChange={(e) =>
                    e.target.value && set({ back: e.target.value })
                  }
                />
                <input
                  className="inp nm desk-h"
                  type="time"
                  value={p.backH}
                  onChange={(e) =>
                    e.target.value && set({ backH: e.target.value })
                  }
                  aria-label="Hora de regreso"
                />
              </span>
            </label>
            <label>
              <span>Viajeros</span>
              <input
                className="inp nm"
                type="number"
                min={1}
                max={9}
                value={p.pax}
                onChange={(e) =>
                  set({ pax: Math.min(9, Math.max(1, +e.target.value || 1)) })
                }
              />
            </label>
            <label>
              <span>Tope total</span>
              <input
                className="inp nm"
                type="number"
                min={0}
                step={100}
                placeholder="Sin tope"
                value={p.max ?? ""}
                onChange={(e) =>
                  set({ max: e.target.value ? +e.target.value : null })
                }
              />
            </label>
          </div>

          <div className="desk-src" role="status">
            
            {r.sources.map(([n, c]) => (
              <span key={n} className="inline-flex items-center gap-1.5">
                <Check size={13} />
                {n}
                <span className="tn mut">{c}</span>
              </span>
            ))}
            <span className="ml-auto mut">
              <span className="tn ink font-semibold">{found}</span> opciones
              comparadas en{" "}
              <span className="nm ink">
                {(ms / 1000).toFixed(2).replace(".", ",")} s
              </span>
            </span>
          </div>

          <div className="desk-grid">
            <section className="desk-col" aria-label="Vuelos">
              <h2>
                Vuelos{" "}
                <span className="mut font-normal">
                  UIO → {DEST[p.dest].c} · por persona, ida y vuelta
                </span>
              </h2>
              <ul>
                {r.flights.map((x) => (
                  <li key={x.id}>
                    <button
                      className={"desk-row" + (x.id === f.id ? " on" : "")}
                      onClick={() => setFl(x.id)}
                      aria-pressed={x.id === f.id}
                    >
                      <Pick on={x.id === f.id} />
                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-semibold">{x.air}</span>
                          {x.tags.map((t) => (
                            <Tag key={t} t={t} />
                          ))}
                        </span>
                        <span className="block text-xs mut mt-0.5">
                          Ida <span className="nm ink">{x.dep}</span> →{" "}
                          <span className="nm">{x.arr}</span> · Vuelta{" "}
                          <span className="nm ink">{x.backDep}</span> ·{" "}
                          {x.stops ? "1 escala" : "Directo"}
                        </span>
                        <span className="block text-xs mut">
                          <span className="ink">{x.src}</span>
                          {x.alt.map(([n, v]) => (
                            <span key={n}>
                              {" · "}
                              {n} <span className="nm">{fmt(v)}</span>
                            </span>
                          ))}
                        </span>
                      </span>
                      <span className="nm font-semibold">{fmt(x.pp)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section
              className="desk-col"
              aria-label={cruise ? "Cabinas" : "Alojamiento"}
            >
              <h2>
                {cruise ? "Cabinas" : "Alojamiento"}{" "}
                <span className="mut font-normal">
                  <span className="tn">{r.nights}</span> noches · total
                </span>
              </h2>
              <ul>
                {r.stays.map((x) => (
                  <li key={x.id}>
                    <button
                      className={"desk-row" + (x.id === h?.id ? " on" : "")}
                      onClick={() => setSt(x.id)}
                      aria-pressed={x.id === h?.id}
                    >
                      <Pick on={x.id === h?.id} />
                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-semibold">{x.n}</span>
                          {x.tags.map((t) => (
                            <Tag key={t} t={t} />
                          ))}
                        </span>
                        <span className="block text-xs mut mt-0.5">
                          <span className="tn">{x.stars}</span> estrellas ·{" "}
                          {x.perk}
                        </span>
                        <span className="block text-xs mut">
                          Portales públicos{" "}
                          <span className="nm">{fmt(x.ota)}</span>
                          {x.ota > x.total && (
                            <>
                              {" · "}
                              <span className="ink">
                                directa{" "}
                                <span className="nm">
                                  {fmt(x.ota - x.total)}
                                </span>{" "}
                                menos
                              </span>
                            </>
                          )}
                        </span>
                      </span>
                      <span className="nm font-semibold">{fmt(x.total)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <h2 className="mt-5">
                Tours y actividades{" "}
                <span className="mut font-normal">por persona</span>
              </h2>
              <ul>
                {r.tours.map((x) => {
                  const on = tr.includes(x.id);
                  return (
                    <li key={x.id}>
                      <button
                        className={"desk-row" + (on ? " on" : "")}
                        onClick={() =>
                          setTr((a) =>
                            on ? a.filter((y) => y !== x.id) : [...a, x.id],
                          )
                        }
                        aria-pressed={on}
                      >
                        <Pick on={on} />
                        <span className="flex-1 min-w-0">
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-semibold">{x.n}</span>
                            {x.tags.map((t) => (
                              <Tag key={t} t={t} />
                            ))}
                          </span>
                          <span className="block text-xs mut mt-0.5">
                            {x.dur}
                          </span>
                        </span>
                        <span className="nm font-semibold">{fmt(x.pp)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <aside className="desk-best" aria-label="Mejor combinación">
              <p className="text-xs mut">Mejor combinación</p>
              <h2 className="ed text-lg" style={{ lineHeight: 1.2 }}>
                {DEST[p.dest].n}
              </h2>
              <p className="text-sm mut">
                {dayLabel(p.out)} <span className="nm">{p.outH}</span> –{" "}
                {dayLabel(p.back)} <span className="nm">{p.backH}</span> ·{" "}
                <span className="tn">{p.pax}</span>{" "}
                {p.pax === 1 ? "viajero" : "viajeros"}
              </p>
              <dl className="dv text-sm mt-3">
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="min-w-0">
                    <span className="block font-medium">{f.air}</span>
                    <span className="block text-xs mut">
                      <span className="nm">{f.dep}</span> /{" "}
                      <span className="nm">{f.backDep}</span> · {f.src}
                    </span>
                  </dt>
                  <dd className="nm">{fmt(f.pp * p.pax)}</dd>
                </div>
                {h && (
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="min-w-0">
                      <span className="block font-medium">{h.n}</span>
                      <span className="block text-xs mut">
                        <span className="tn">{r.nights}</span> noches · Tarifa
                        directa
                      </span>
                    </dt>
                    <dd className="nm">{fmt(h.total)}</dd>
                  </div>
                )}
                {tours.map((x) => (
                  <div key={x.id} className="py-2.5 flex justify-between gap-3">
                    <dt className="min-w-0 font-medium">{x.n}</dt>
                    <dd className="nm">{fmt(x.pp * p.pax)}</dd>
                  </div>
                ))}
              </dl>
              <div className="desk-total">
                <span className="text-sm">Total</span>
                <span className="nm text-2xl font-semibold">{fmt(total)}</span>
              </div>
              <dl className="text-sm flex flex-col gap-1.5 mt-3">
                <div className="flex justify-between">
                  <dt className="mut">Por persona</dt>
                  <dd className="nm">{fmt(Math.round(total / p.pax))}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="mut">Mismo viaje en portales públicos</dt>
                  <dd className="nm">{fmt(publicTotal)}</dd>
                </div>
                {save > 0 && (
                  <div className="flex justify-between font-medium">
                    <dt>El cliente ahorra</dt>
                    <dd className="nm">{fmt(save)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="mut">Margen de la agencia</dt>
                  <dd className="nm">{fmt(Math.round(total * MARGIN))}</dd>
                </div>
                {p.max !== null && (
                  <div className="flex justify-between">
                    <dt className="mut">Tope del cliente</dt>
                    <dd
                      className="nm"
                      style={over ? { color: "#EF4444" } : undefined}
                    >
                      {over
                        ? `${fmt(total - p.max)} sobre el tope`
                        : `${fmt(p.max - total)} de holgura`}
                    </dd>
                  </div>
                )}
              </dl>
              <button className="b1 w-full justify-center mt-4" onClick={send}>
                Enviar propuesta al cliente
              </button>
              <p className="text-xs mut mt-2">
                Precios y disponibilidad de ejemplo. La reserva se confirma con
                aprobación del equipo.
              </p>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
