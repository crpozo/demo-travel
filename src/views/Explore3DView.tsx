/* Explorar en 3D: maqueta CSS-3D (perspective/transform) de tres escenas con configuración y precio en vivo.
   Se reemplazará por Three.js / React Three Fiber en una entrega posterior. */
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { LineItem } from "@/types/agency";
import { SEM } from "@/data/seed";
import { li, sum } from "@/lib/agency";
import { fmt, reducedMotion } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import { AN } from "@/components/ui/AnimatedNumber";
import { Check, MessageSquare } from "@/components/ui/icons";
import { Stepper } from "@/components/ui/primitives";
import { SegPill } from "@/components/ui/SegmentedControl";
import { SCENES, explorePkg, type ExploreFilters, type SceneKey } from "@/views/explore/catalog";
import { useArmar } from "@/views/explore/useArmar";
import { CruisePanel, CruiseScene } from "./explore3d/CruiseScene";
import { GalapagosPanel, GalapagosScene } from "./explore3d/GalapagosScene";
import { ResortPanel, ResortScene } from "./explore3d/ResortScene";
import { ADDON_DECKS, AMBS, CABINS, CAM0, DECKS, GAL_CABINS, GAL_STOPS, VIEWS3, ZONES, isSceneKey, legPt, type Addons, type Amb, type CabinKey, type Cam, type ClickGuard, type Deck, type DeckId, type GalCabinKey, type Pt, type RoomViewKey, type Zone, type ZoneId } from "./explore3d/data";

const SCENE_KEYS = Object.keys(SCENES) as SceneKey[];

/** Elemento que cumple la condición; las claves son uniones cerradas, así que siempre existe. */
const pick = <T,>(arr: readonly T[], pred: (x: T) => boolean): T => arr.find(pred) ?? arr[0];

export default function Explore3DView() {
  const { state: s, dispatch, go } = useAgency();
  const armar = useArmar();
  const scene: SceneKey = isSceneKey(s.ui.scene) ? s.ui.scene : "crucero";
  const [amb, setAmb] = useState<Amb>("dia");
  const [cam, setCam] = useState<Cam>(CAM0[scene]);
  const camRef = useRef<Cam>(cam);
  camRef.current = cam;
  const [live, setLive] = useState(false);
  const [auto, setAuto] = useState(false);
  const [sc, setSc] = useState(1);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; c: Cam } | null>(null);
  const moved = useRef(false);
  const [F, setF] = useState({ ad: 2, ni: 0 });
  const [exploded, setExploded] = useState(false);
  const [deck, setDeck] = useState<DeckId>(9);
  const [cabin, setCabin] = useState<CabinKey>("balcon");
  const [addons, setAddons] = useState<Addons>({});
  const [day, setDay] = useState(0);
  const [playing, setPlaying] = useState(false);
  const yRef = useRef<HTMLDivElement>(null);
  /** Id del frame o del temporizador en curso del recorrido. */
  const legRef = useRef(0);
  const [galCab, setGalCab] = useState<GalCabinKey>("doble");
  const [zone, setZone] = useState<ZoneId>("villas");
  const [view, setView] = useState<RoomViewKey>("mar");

  useEffect(() => {
    setCam(CAM0[scene]);
    setAuto(false);
    setPlaying(false);
  }, [scene]);
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setSc(Math.max(0.5, Math.min(1.05, e.contentRect.width / 980))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || reducedMotion()) return;
    let raf: number;
    setLive(true);
    const step = () => {
      setCam((c) => ({ ...c, rz: (c.rz + 0.18) % 360 }));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      setLive(false);
    };
  }, [auto]);

  const focus = (c: Cam) => {
    setAuto(false);
    setLive(false);
    setCam(c);
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== undefined && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, c: camRef.current };
    moved.current = false;
    setAuto(false);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!moved.current && Math.hypot(dx, dy) < 4) return;
    if (!moved.current) {
      moved.current = true;
      setLive(true);
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {
        /* puntero ya liberado */
      }
    }
    setCam({ rz: d.c.rz + dx * 0.35, rx: Math.max(0, Math.min(78, d.c.rx - dy * 0.3)) });
  };
  const onUp = () => {
    drag.current = null;
    setTimeout(() => setLive(false), 0);
  };
  const click: ClickGuard = (fn) => () => {
    if (moved.current) return;
    fn();
  };

  /* ---- precios y configuración ---- */
  const destKey = scene === "crucero" ? "crucero" : scene === "galapagos" ? "galapagos" : "cancun";
  const baseF: ExploreFilters = { ...F, style: "boutique", hint: null };
  const cabinOpt = pick(CABINS, (c) => c[0] === cabin),
    galOpt = pick(GAL_CABINS, (c) => c[0] === galCab),
    zoneOpt = pick(ZONES, (x) => x.id === zone),
    viewOpt = pick(VIEWS3, (x) => x[0] === view);
  const hIdx = scene === "crucero" ? cabinOpt[2] : scene === "galapagos" ? 2 : 1;
  const o = explorePkg(destKey, baseF, hIdx),
    pax = F.ad + F.ni,
    rooms = o.r.rooms,
    noches = o.r.noches;
  const extras: LineItem[] = [];
  if (scene === "crucero")
    DECKS.forEach((dk) => {
      if (dk.addon && addons[dk.addon.id]) {
        const sell = dk.addon.per === "persona" ? dk.addon.price * pax : dk.addon.price;
        extras.push(li("extra", dk.addon.n + " · " + dk.n, "Royal Caribbean", Math.round(sell * 0.75), sell));
      }
    });
  if (scene === "galapagos") {
    if (galOpt[2]) extras.push(li("extra", galOpt[1], "Yate Anahí", Math.round(galOpt[2] * pax * 0.78), galOpt[2] * pax));
  }
  if (scene === "resort") {
    const sell = (zoneOpt.delta + viewOpt[2]) * noches * rooms;
    if (sell) extras.push(li("extra", `${zoneOpt.n} · ${viewOpt[1].toLowerCase()} · ${noches} noches`, o.hotel.n, Math.round(sell * 0.8), sell));
  }
  const lineBy = (k: string): number => o.items.find((l) => l.kind === k)?.sellPrice ?? 0,
    extraSum = sum(extras, (l) => l.sellPrice),
    total = o.tot + extraSum;
  const config: [string, string][] =
    scene === "crucero"
      ? [["Barco", "Royal Caribbean · 8 noches desde Miami"], ["Cabina", cabinOpt[1] + " · cubierta 9"], ["Ruta", "Miami → Cozumel → Gran Caimán → Nassau"], ...extras.map((e): [string, string] => ["Añadido", e.desc])]
      : scene === "galapagos"
        ? [
            ["Yate", "Yate Anahí · 5 noches"],
            ["Cabina", galOpt[1]],
            ["Recorrido", GAL_STOPS.map((x) => x.isla).join(" → ")],
          ]
        : [
            ["Resort", o.hotel.n + " · Cancún"],
            ["Ubicación", zoneOpt.n],
            ["Vista", viewOpt[1]],
            ["Estancia", `${noches} noches · ${rooms} habitación${rooms > 1 ? "es" : ""}`],
          ];
  const fare: [string, number][] = [
    ["Vuelos desde Quito", lineBy("vuelo")],
    [scene === "crucero" ? "Crucero y cabina" : scene === "galapagos" ? "Yate y pensión completa" : "Hotel", lineBy("hotel")],
    ...(extras.length ? [["Mejoras elegidas", extraSum] as [string, number]] : []),
    ["Traslados", lineBy("traslados")],
    ["Seguro de viaje", lineBy("seguro")],
  ];
  const reserve = () => armar({ ...o, items: o.items.concat(extras), tot: total }, { ...baseF, style: scene === "resort" ? "todo" : "boutique" }, s.ui.profile !== undefined ? s.ui.profile : "sofia", extras);

  /* ---- Galápagos: recorrido ---- */
  const placeYacht = useCallback((p: Pt) => {
    const el = yRef.current;
    if (!el) return;
    const c = camRef.current;
    el.style.transform = `translate3d(${p.x}px, ${p.y}px, 14px) rotateZ(${-c.rz}deg) rotateX(${-c.rx}deg)`;
  }, []);
  // Sin dependencias a propósito: mantiene el yate orientado a cámara en cada render.
  useEffect(() => {
    if (scene === "galapagos") placeYacht(GAL_STOPS[day]);
  });
  const sail = useCallback(
    (from: number, to: number, then?: () => void) => {
      if (reducedMotion()) {
        setDay(to);
        placeYacht(GAL_STOPS[to]);
        then?.();
        return;
      }
      const t0 = performance.now(),
        dur = 2200;
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / dur),
          e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        placeYacht(legPt(from, e));
        if (t < 1) {
          legRef.current = requestAnimationFrame(step);
        } else {
          setDay(to);
          then?.();
        }
      };
      legRef.current = requestAnimationFrame(step);
    },
    [placeYacht],
  );
  useEffect(() => () => cancelAnimationFrame(legRef.current), []);
  const playFrom = useCallback(
    (i: number) => {
      setPlaying(true);
      const next = (k: number) => {
        if (k >= GAL_STOPS.length - 1) {
          setPlaying(false);
          return;
        }
        sail(k, k + 1, () => {
          legRef.current = window.setTimeout(() => next(k + 1), 700);
        });
      };
      next(i);
    },
    [sail],
  );
  const stop = () => {
    cancelAnimationFrame(legRef.current);
    clearTimeout(legRef.current);
    setPlaying(false);
    placeYacht(GAL_STOPS[day]);
  };
  const jump = (i: number) => {
    stop();
    if (i === day) return;
    if (i === day + 1) sail(day, i);
    else {
      setDay(i);
      placeYacht(GAL_STOPS[i]);
    }
  };
  const togglePlay = () => {
    if (playing) {
      stop();
      return;
    }
    if (day >= 4) {
      setDay(0);
      placeYacht(GAL_STOPS[0]);
      playFrom(0);
    } else playFrom(day);
  };

  /* ---- escenas ---- */
  const camT = `rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg) scale(${sc})`;
  const pickDeck = (dk: Deck) => {
    setDeck(dk.id);
    if (dk.id !== 0 && dk.id !== 12 && dk.id !== 6) setExploded(true);
    focus(dk.cam);
    const ad = dk.addon;
    if (ad) setAddons((a) => ({ ...a, [ad.id]: true }));
  };
  const pickCabin = (k: CabinKey) => {
    setCabin(k);
    setDeck(9);
    setExploded(true);
    focus({ rx: 58, rz: k === "interior" ? -10 : k === "vista" ? -48 : 30 });
  };
  const pickZone = (z: Zone) => {
    setZone(z.id);
    focus(z.cam);
  };

  return (
    <div>
      <div className="px-6 md:px-8 py-3 sf bb flex flex-wrap items-center justify-between gap-3">
        <div className="seg" role="tablist" aria-label="Experiencia 3D">
          <SegPill />
          {SCENE_KEYS.map((k) => (
            <button key={k} role="tab" aria-selected={scene === k} aria-pressed={scene === k} onClick={() => dispatch({ type: "UI", ui: { scene: k, sceneDest: SCENES[k].dest } })} style={{ padding: "7px 14px" }}>
              {SCENES[k].n}
            </button>
          ))}
        </div>
      </div>
      <div className="p-6 md:p-8 x3d">
        <div className="flex flex-col gap-4 min-w-0">
          <div className="sf bd rounded-lg overflow-hidden">
            <div className="px-3 py-2 bb flex flex-wrap items-center gap-2">
              <div className="seg" role="group" aria-label={"Cámara"}>
                <button onClick={() => focus({ rx: 56, rz: -32 })}>Isométrica</button>
                <button onClick={() => focus({ rx: 0, rz: 0 })}>Superior</button>
                <button aria-pressed={auto} onClick={() => setAuto((a) => !a)}>
                  Auto-rotar
                </button>
                <button
                  onClick={() => {
                    focus(CAM0[scene]);
                    setExploded(false);
                  }}
                >
                  Reiniciar
                </button>
              </div>
              <div className="seg ml-auto" role="group" aria-label="Ambiente">
                <SegPill />
                {AMBS.map(([k, l]) => (
                  <button key={k} aria-pressed={amb === k} onClick={() => setAmb(k)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div
              ref={stageRef}
              className={"s3d amb-" + amb + (drag.current && moved.current ? " drag" : "")}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onPointerLeave={() => {
                if (drag.current) onUp();
              }}
              aria-label={`Maqueta 3D de ${SCENES[scene].n}. Arrastra para girar.`}
              role="application"
            >
              <div key={scene} className={"cam" + (live ? " live" : "")} style={{ transform: camT }}>
                {scene === "crucero" ? (
                  <CruiseScene cam={cam} deck={deck} cabin={cabin} addons={addons} exploded={exploded} click={click} pickDeck={pickDeck} />
                ) : scene === "galapagos" ? (
                  <GalapagosScene cam={cam} day={day} click={click} jump={jump} yachtRef={yRef} />
                ) : (
                  <ResortScene cam={cam} zone={zone} click={click} pickZone={pickZone} />
                )}
              </div>
              <div className="absolute text-xs px-2 py-1 rounded hint3d" style={{ left: 12, bottom: 12 }}>
                Arrastra para girar · toca una zona
              </div>
              {scene === "crucero" && (
                <button
                  className="b2 absolute"
                  style={{ right: 12, bottom: 12 }}
                  aria-pressed={exploded}
                  onClick={() => {
                    setExploded((x) => !x);
                    focus({ rx: 62, rz: -30 });
                  }}
                >
                  {exploded ? "Juntar cubiertas" : "Separar cubiertas"}
                </button>
              )}
            </div>
          </div>
          {scene === "crucero" && <CruisePanel deck={deck} cabin={cabin} addons={addons} filters={baseF} pickDeck={pickDeck} pickCabin={pickCabin} />}
          {scene === "galapagos" && <GalapagosPanel day={day} playing={playing} onToggle={togglePlay} jump={jump} />}
          {scene === "resort" && <ResortPanel zone={zone} pickZone={pickZone} />}
        </div>
        <aside className="sf bd rounded-lg flex flex-col">
          <div className="px-5 pt-5 pb-3 bb">
            <div className="lbl">Tu configuración</div>
            <div className="ed text-2xl mt-1">{SCENES[scene].n}</div>
          </div>
          <dl className="px-5 py-3 flex flex-col gap-2 text-sm bb">
            {config.map(([k, v], i) => (
              <div key={k + i} className="flex justify-between gap-3">
                <dt className="mut shrink-0">{k}</dt>
                <dd className="font-medium text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="px-5 py-3 flex flex-col gap-2 bb">
            <Stepper label="Adultos" value={F.ad} min={1} max={6} onChange={(v) => setF((f) => ({ ...f, ad: v }))} />
            <Stepper label={"Niños"} value={F.ni} min={0} max={4} onChange={(v) => setF((f) => ({ ...f, ni: v }))} />
            {scene === "galapagos" && (
              <div className="seg mt-1" role="group" aria-label="Cabina del yate">
                <SegPill />
                {GAL_CABINS.map(([k, l]) => (
                  <button key={k} aria-pressed={galCab === k} onClick={() => setGalCab(k)}>
                    {l.replace("Cabina ", "")}
                  </button>
                ))}
              </div>
            )}
            {scene === "resort" && (
              <div className="seg mt-1" role="group" aria-label="Tipo de vista">
                <SegPill />
                {VIEWS3.map(([k, l]) => (
                  <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>
                    {l}
                  </button>
                ))}
              </div>
            )}
            {scene === "crucero" &&
              ADDON_DECKS.map((dk) => (
                <label key={dk.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2">
                    <input type="checkbox" checked={!!addons[dk.addon.id]} onChange={(e) => setAddons((a) => ({ ...a, [dk.addon.id]: e.target.checked }))} style={{ accentColor: "#14140F" }} />
                    {dk.addon.n}
                  </span>
                  <span className="tn mut text-xs">+{fmt(dk.addon.per === "persona" ? dk.addon.price * pax : dk.addon.price)}</span>
                </label>
              ))}
          </div>
          <div className="px-5 py-3 flex flex-col gap-1.5 text-sm bb">
            <div className="lbl mb-1">Desglose de tarifa</div>
            {fare.map(([l, v]) => (
              <div key={l} className="flex justify-between gap-3">
                <span className="mut">{l}</span>
                <span className="tn">{fmt(v)}</span>
              </div>
            ))}
            <div className="flex justify-between gap-3 bt pt-2 mt-1">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-semibold">
                <AN v={total} f={fmt} />
              </span>
            </div>
            <div className="flex justify-between gap-3 text-xs mut">
              <span>
                <span className="tn">{pax}</span>
                {" viajeros · "}
                <span className="tn">{noches}</span>
                {" noches"}
              </span>
              <span>
                <AN v={Math.round(total / pax)} f={fmt} />
                {" por persona"}
              </span>
            </div>
          </div>
          <div className="px-5 py-3 text-sm flex flex-col gap-1.5">
            <div className="flex gap-2">
              <Check size={15} color={SEM.ok} style={{ marginTop: 2 }} />
              <span>
                {"Cancelación gratuita hasta "}
                <span className="tn">{o.par.cancel}</span>
                {" días antes de la salida."}
              </span>
            </div>
            <div className="flex gap-2">
              <Check size={15} color={SEM.ok} style={{ marginTop: 2 }} />
              <span>
                {"Reservas con "}
                <span className="tn">{fmt(total * 0.3)}</span>; el saldo se paga hasta 30 días antes.
              </span>
            </div>
          </div>
          <div className="px-5 pb-5 mt-auto flex flex-col gap-2">
            <button className="b1 justify-center py-2.5" onClick={reserve}>
              <MessageSquare size={14} />
              Reservar esta configuración
            </button>
            <button className="b2 justify-center" onClick={() => go("explorar")}>
              Volver a Explorar y Cotizar
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
