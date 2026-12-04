/* Mapa 3D interactivo (MapLibre GL + Turf) con rutas geodésicas desde Quito.
   Estilos vectoriales públicos sin token: CARTO Positron, con respaldo a OpenFreeMap Positron. */
import { useEffect, useRef, useState } from "react";
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource, type LngLatBoundsLike } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// Vite empaqueta el worker de MapLibre y entrega su URL relativa (compatible con `base: './'`).
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { along, bearing, bezierSpline, greatCircle, length, lineSliceAlong, lineString } from "@turf/turf";
import type { Feature, FeatureCollection, LineString } from "geojson";
import { reducedMotion } from "@/lib/format";
import { MapLoading, MapOff } from "./MapFallback";
import { BRAND, MAP_SEA, ROUTE, SAND } from "@/lib/brand";

/** GeoJSON: siempre [lng, lat]. */
export type LngLat = [lng: number, lat: number];
export type MapBounds = [southWest: LngLat, northEast: LngLat];

export const QUITO: LngLat = [-78.4678, -0.1807];

setWorkerUrl(workerUrl);

const STYLE_PRIMARY = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const STYLE_FALLBACK = "https://tiles.openfreemap.org/styles/positron";
const PITCH = 38;
const BEARING = -8;
const INK = "#14140F";
const SEA = BRAND;

export interface MapPoint {
  id: string;
  lngLat: LngLat;
  /** Texto principal junto al marcador (p. ej. "Madrid" o "DXB"). Vacío = sin etiqueta. */
  label?: string;
  /** Segunda línea (p. ej. "desde $2.186"). */
  sub?: string;
  /** Texto dentro del marcador (p. ej. número de viaje). */
  badge?: string;
  /** Color de la ruta y del marcador. */
  color?: string;
  /** Ruta punteada (p. ej. leads). */
  dashed?: boolean;
  /** Lado de la etiqueta respecto al marcador. */
  side?: "left" | "right" | "top";
  /** Desplazamiento del marcador en px para separar puntos que comparten destino. */
  offset?: [x: number, y: number];
  /** Reservas que agrupa el punto: agranda el marcador y engrosa su ruta. */
  weight?: number;
  ariaLabel?: string;
}

/** Recorrido opcional por etapas: paradas en orden y un tramo entre cada par. */
export interface MapTour {
  /** Punto del mapa al que pertenece: su arco simple se sustituye por el recorrido. */
  id: string;
  stops: { id: string; lngLat: LngLat; label: string; side?: "left" | "right" | "top"; /** Marcador propio en el mapa. */ marker?: boolean }[];
  /** `legs[i]` une `stops[i]` con `stops[i + 1]`. El tramo marítimo puede llevar puntos de paso. */
  legs: { kind: "aire" | "mar"; via?: LngLat[] }[];
}

interface Props {
  points: MapPoint[];
  /** Punto seleccionado: ruta resaltada, avión y vuelo de cámara. */
  activeId: string | null;
  /** Punto resaltado al pasar el cursor (sin mover la cámara). */
  hoverId?: string | null;
  onPick: (id: string) => void;
  onHover?: (id: string | null) => void;
  /** Encuadre pedido por la vista. Cambia cuando cambia `fitKey`. */
  fit?: MapBounds | null;
  fitKey?: string;
  /** Vuela a la ruta activa cuando cambia `activeId`. */
  flyOnActive?: boolean;
  /** Recorrido de la ruta activa. Sin `tourStep` se dibuja completo (vista general). */
  tour?: MapTour | null;
  /** Parada hasta la que se revela la línea; `null` = vista general. */
  tourStep?: number | null;
  /** Con el recorrido en marcha, la línea avanza animada hasta `tourStep`. */
  tourPlaying?: boolean;
  /** Cambia en cada salto pedido por la vista (para repetir un salto a la misma parada). */
  tourKey?: number;
  onTourArrive?: (step: number) => void;
  /** El usuario tomó el control del mapa durante el recorrido. */
  onTourInterrupt?: () => void;
  onTourStop?: (step: number) => void;
  /** Mapa de expedición: tierra en arena, rutas rojas punteadas que avanzan desde Quito. */
  expedition?: boolean;
  ariaLabel: string;
}

const PLANE_SVG =
  '<svg width="22" height="22" viewBox="-7 -7 14 14" aria-hidden="true"><path d="M5.5 0 L-0.8 -1.1 L-2.8 -4.6 L-4 -4.6 L-2.6 -1.1 L-4.7 -0.9 L-5.5 -2.3 L-6.1 -2.3 L-5.6 0 L-6.1 2.3 L-5.5 2.3 L-4.7 0.9 L-2.6 1.1 L-4 4.6 L-2.8 4.6 L-0.8 1.1 Z" fill="#14140F" stroke="#FFFFFF" stroke-width=".5" stroke-linejoin="round"/></svg>';

/** Arco de círculo máximo (por defecto desde Quito) como una sola línea [lng, lat]. */
function arc(to: LngLat, from: LngLat = QUITO): LngLat[] {
  const g = greatCircle(from, to, { npoints: 72 }).geometry;
  if (g.type === "LineString") return g.coordinates.map((c) => [c[0], c[1]] as LngLat);
  // El círculo máximo cruzaría el Pacífico por el borde del mapa: se dibuja hacia el este, con una curva suave al norte.
  const out: LngLat[] = [];
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    out.push([from[0] + (to[0] - from[0]) * t, Math.min(72, from[1] + (to[1] - from[1]) * t + Math.sin(Math.PI * t) * 24)]);
  }
  return out;
}

function routes(points: MapPoint[], activeId: string | null, hoverId: string | null, skip: string | null = null): FeatureCollection<LineString> {
  const hot = hoverId || activeId;
  return {
    type: "FeatureCollection",
    features: points
      .filter((p) => p.id !== skip)
      .map(
        (p): Feature<LineString> => ({
          type: "Feature",
          properties: { id: p.id, color: p.id === hot ? BRAND : p.color || INK, dashed: !!p.dashed, on: p.id === hot, dim: !!hot && p.id !== hot, w: 1.2 + Math.min(1.8, Math.log2(Math.max(1, p.weight || 1)) * 0.22) },
          geometry: { type: "LineString", coordinates: arc(p.lngLat) },
        }),
      ),
  };
}

/** Línea de cada tramo del recorrido: arco aéreo o derrota suavizada por mar. */
function tourLines(t: MapTour): Feature<LineString>[] {
  return t.legs.map((leg, i) => {
    const a = t.stops[i].lngLat,
      b = t.stops[i + 1].lngLat;
    if (leg.kind === "aire") return lineString(arc(b, a));
    const raw = lineString([a, ...(leg.via || []), b]);
    return raw.geometry.coordinates.length > 2 ? bezierSpline(raw, { sharpness: 0.7, resolution: 6000 }) : raw;
  });
}

const EMPTY: FeatureCollection<LineString> = { type: "FeatureCollection", features: [] };

function boundsOf(coords: LngLat[]): LngLatBounds {
  const b = new LngLatBounds(coords[0], coords[0]);
  coords.forEach((c) => b.extend(c));
  return b;
}

async function pickStyle(): Promise<string> {
  try {
    const ctl = new AbortController();
    const t = window.setTimeout(() => ctl.abort(), 4000);
    const r = await fetch(STYLE_PRIMARY, { signal: ctl.signal });
    window.clearTimeout(t);
    if (r.ok) return STYLE_PRIMARY;
  } catch {
    /* sin red hacia CARTO: se usa el respaldo */
  }
  return STYLE_FALLBACK;
}

export default function TravelMap3D({ points, activeId, hoverId = null, onPick, onHover, fit = null, fitKey = "", flyOnActive = true, tour = null, tourStep = null, tourPlaying = false, tourKey = 0, onTourArrive, onTourInterrupt, onTourStop, expedition = false, ariaLabel }: Props) {
  const box = useRef<HTMLDivElement>(null);
  /** El mapa no pudo crearse (sin gráficos acelerados o sin estilo): se muestra el aviso. */
  const [failed, setFailed] = useState(false);
  /** El mapa ya dibujó su primera vista completa; hasta entonces se muestra el fondo de espera. */
  const [drawn, setDrawn] = useState(false);
  const map = useRef<MapLibreMap | null>(null);
  const ready = useRef(false);
  const markers = useRef(new Map<string, { m: Marker; el: HTMLButtonElement }>());
  const plane = useRef<{ m: Marker; raf: number } | null>(null);
  // El mapa de expedición va plano y con el mundo repetido para que nunca asome el borde vacío.
  const tilt = expedition ? [0, 0] : [PITCH, BEARING];
  // Últimos valores para los manejadores creados una sola vez.
  const live = useRef({ points, activeId, hoverId, onPick, onHover, fit, flyOnActive, tour, tourStep, tourPlaying, tourKey, onTourArrive, onTourInterrupt, onTourStop });
  live.current = { points, activeId, hoverId, onPick, onHover, fit, flyOnActive, tour, tourStep, tourPlaying, tourKey, onTourArrive, onTourInterrupt, onTourStop };
  /** Estado del recorrido: tramos, avance (tramos completos + fracción) y marcadores. */
  const T = useRef<{ sig: string; lines: Feature<LineString>[]; lens: number[]; prog: number; raf: number; step: number | null; key: number; head: Marker | null; headEl: HTMLDivElement | null; stops: { m: Marker; el: HTMLButtonElement; i: number }[] }>({ sig: "", lines: [], lens: [], prog: 0, raf: 0, step: null, key: -1, head: null, headEl: null, stops: [] });

  const padding = () => {
    const el = box.current;
    const w = el ? el.clientWidth : 600;
    return w < 520 ? 44 : 72;
  };

  const frame = (animate: boolean) => {
    const m = map.current;
    if (!m) return;
    const { fit: f, points: pts } = live.current;
    const b: LngLatBoundsLike = f ? [f[0], f[1]] : boundsOf([QUITO, ...pts.map((p) => p.lngLat)]);
    m.fitBounds(b, { padding: padding(), pitch: tilt[0], bearing: tilt[1], duration: animate && !reducedMotion() ? 900 : 0, maxZoom: 5, essential: true });
  };

  const flyToRoute = (id: string) => {
    const m = map.current;
    const p = live.current.points.find((x) => x.id === id);
    if (!m || !p) return;
    const cam = m.cameraForBounds(boundsOf(arc(p.lngLat)), { padding: padding() + 24, pitch: tilt[0], bearing: tilt[1], maxZoom: 4.6 });
    if (!cam || !cam.center) return;
    m.flyTo({ center: cam.center, zoom: cam.zoom, pitch: tilt[0], bearing: tilt[1], duration: reducedMotion() ? 0 : 1100, essential: true });
  };

  const stopPlane = () => {
    if (!plane.current) return;
    cancelAnimationFrame(plane.current.raf);
    plane.current.m.remove();
    plane.current = null;
  };

  const startPlane = (id: string | null) => {
    stopPlane();
    const m = map.current;
    const p = id ? live.current.points.find((x) => x.id === id) : null;
    // La ruta con recorrido propio lleva su propia cabeza de línea.
    if (!m || !p || reducedMotion() || live.current.tour?.id === id) return;
    const line = lineString(arc(p.lngLat));
    const total = length(line);
    if (total <= 0) return;
    const el = document.createElement("div");
    el.className = "tm-plane";
    el.innerHTML = PLANE_SVG;
    const mk = new Marker({ element: el, rotationAlignment: "map", pitchAlignment: "map" }).setLngLat(QUITO).addTo(m);
    const t0 = performance.now();
    const dur = Math.max(2600, Math.min(5200, total * 0.9));
    const state = { m: mk, raf: 0 };
    const step = (now: number) => {
      // La marca de tiempo del primer fotograma puede ser anterior a `t0`: sin el tope, la distancia
      // sale negativa y Turf falla con «coord is required» (y el avión se queda sin animar).
      const t = (Math.max(0, now - t0) % dur) / dur;
      const d = Math.min(total, Math.max(0, total * t));
      const a = along(line, d).geometry.coordinates;
      const b = along(line, Math.min(total, d + total * 0.01)).geometry.coordinates;
      mk.setLngLat([a[0], a[1]]);
      // El icono apunta al este: se resta 90° al rumbo geográfico.
      mk.setRotation(bearing(a, b) - 90);
      state.raf = requestAnimationFrame(step);
    };
    state.raf = requestAnimationFrame(step);
    plane.current = state;
  };

  const paint = () => {
    const { activeId: a, hoverId: h } = live.current;
    const hot = h || a;
    markers.current.forEach(({ el }, id) => {
      el.dataset.on = id === hot ? "1" : "0";
      el.dataset.dim = hot && id !== hot ? "1" : "0";
      el.style.zIndex = id === hot ? "3" : "1";
      el.setAttribute("aria-pressed", String(id === a));
    });
  };

  const syncMarkers = () => {
    const m = map.current;
    if (!m) return;
    const pts = live.current.points;
    const keep = new Set(pts.map((p) => p.id));
    markers.current.forEach((v, id) => {
      if (!keep.has(id)) {
        v.m.remove();
        markers.current.delete(id);
      }
    });
    pts.forEach((p) => {
      let entry = markers.current.get(p.id);
      if (!entry) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "tm-pin";
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          live.current.onPick(p.id);
        });
        el.addEventListener("mouseenter", () => live.current.onHover?.(p.id));
        el.addEventListener("mouseleave", () => live.current.onHover?.(null));
        el.addEventListener("focus", () => live.current.onHover?.(p.id));
        el.addEventListener("blur", () => live.current.onHover?.(null));
        const mk = new Marker({ element: el, anchor: "center" }).setLngLat(p.lngLat).addTo(m);
        entry = { m: mk, el };
        markers.current.set(p.id, entry);
      }
      const { m: mk, el } = entry;
      mk.setLngLat(p.lngLat);
      if (!expedition) mk.setOffset(p.offset || [0, 0]);
      el.style.setProperty("--tm", p.color || INK);
      if (!expedition) el.dataset.side = p.side || "right";
      el.dataset.badge = p.badge ? "1" : "0";
      if (p.weight) el.style.setProperty("--tm-s", Math.round(22 + Math.min(10, Math.log10(Math.max(1, p.weight)) * 3 + (p.badge && p.badge.length > 2 ? 3 : 0))) + "px");
      else el.style.removeProperty("--tm-s");
      el.setAttribute("aria-label", p.ariaLabel || [p.label, p.sub].filter(Boolean).join(", "));
      const html =
        `<span class="tm-dot">${p.badge ? esc(p.badge) : ""}</span>` +
        (p.label || p.sub ? `<span class="tm-lab">${p.label ? `<b>${esc(p.label)}</b>` : ""}${p.sub ? `<i>${esc(p.sub)}</i>` : ""}</span>` : "");
      if (el.dataset.html !== html) {
        el.innerHTML = html;
        el.dataset.html = html;
      }
    });
    paint();
    if (expedition) window.requestAnimationFrame(placeLabels);
  };

  /** Expedición: separa los marcadores que se pisan y pone cada etiqueta en el lado libre (o la oculta). */
  const placeLabels = () => {
    const m = map.current;
    if (!m) return;
    type R = [number, number, number, number];
    const hit = (a: R, b: R) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    const hp = m.project(QUITO);
    const boxes: R[] = [
      [hp.x - 12, hp.y - 12, hp.x + 12, hp.y + 12],
      [hp.x - 26, hp.y + 12, hp.x + 26, hp.y + 32],
    ];
    const items = live.current.points
      .flatMap((p) => {
        const e = markers.current.get(p.id);
        return e ? [{ p, e, r: (e.el.offsetWidth || 24) / 2, pos: m.project(p.lngLat) }] : [];
      })
      .sort((a, b) => (b.p.weight || 0) - (a.p.weight || 0));
    const pins: { x: number; y: number; r: number }[] = [];
    for (const it of items) {
      let { x, y } = it.pos;
      for (let n = 0; n < 6; n++) {
        const q = pins.find((c) => Math.hypot(c.x - x, c.y - y) < c.r + it.r + 3);
        if (!q) break;
        let dx = x - q.x,
          dy = y - q.y;
        if (Math.abs(dx) + Math.abs(dy) < 0.5) {
          dx = 0;
          dy = -1;
        }
        const d = Math.hypot(dx, dy),
          need = q.r + it.r + 4;
        x = q.x + (dx / d) * need;
        y = q.y + (dy / d) * need;
      }
      it.e.m.setOffset([x - it.pos.x, y - it.pos.y]);
      pins.push({ x, y, r: it.r });
      boxes.push([x - it.r, y - it.r, x + it.r, y + it.r]);
      it.pos.x = x;
      it.pos.y = y;
    }
    for (const it of items) {
      const lab = it.e.el.querySelector<HTMLElement>(".tm-lab");
      if (!lab) continue;
      const w = lab.offsetWidth + 4,
        h = lab.offsetHeight + 2,
        { x, y } = it.pos,
        g = it.r + 6;
      const opts: [string, R][] = [
        ["right", [x + g, y - h / 2, x + g + w, y + h / 2]],
        ["left", [x - g - w, y - h / 2, x - g, y + h / 2]],
        ["top", [x - w / 2, y - g - h, x + w / 2, y - g]],
        ["bottom", [x - w / 2, y + g, x + w / 2, y + g + h]],
      ];
      const self = boxes.find((b) => b[0] === x - it.r && b[1] === y - it.r);
      const ok = opts.find(([, r]) => !boxes.some((b) => b !== self && hit(r, b)));
      it.e.el.dataset.side = ok ? ok[0] : "right";
      it.e.el.dataset.lab = ok ? "1" : "0";
      if (ok) boxes.push(ok[1]);
    }
  };

  const syncRoutes = () => {
    const m = map.current;
    if (!m || !ready.current) return;
    const { points: pts, activeId: a, hoverId: h, tour: t } = live.current;
    (m.getSource("tm-routes") as GeoJSONSource | undefined)?.setData(routes(pts, a, h, t ? t.id : null));
  };

  /* ---------- recorrido por etapas ---------- */
  const clearTour = () => {
    const t = T.current;
    cancelAnimationFrame(t.raf);
    t.head?.remove();
    t.head = null;
    t.headEl = null;
    t.stops.forEach((x) => x.m.remove());
    t.stops = [];
    t.sig = "";
    t.lines = [];
    t.lens = [];
    t.prog = 0;
    t.step = null;
    (map.current?.getSource("tm-tour") as GeoJSONSource | undefined)?.setData(EMPTY);
  };

  /** Dibuja la línea hasta `prog`: el resto queda como trazo tenue. */
  const setProg = (prog: number) => {
    const m = map.current,
      t = T.current,
      def = live.current.tour;
    if (!m || !def) return;
    t.prog = prog;
    const feats: Feature<LineString>[] = [];
    t.lines.forEach((ln, i) => {
      const kind = def.legs[i].kind;
      feats.push({ ...ln, properties: { kind, ghost: true } });
      const f = Math.min(1, prog - i);
      if (f >= 0.999) feats.push({ ...ln, properties: { kind, ghost: false } });
      else if (f > 0.002) feats.push({ ...lineSliceAlong(ln, 0, t.lens[i] * f), properties: { kind, ghost: false } });
    });
    (m.getSource("tm-tour") as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features: feats });
    const cur = Math.round(prog),
      touring = live.current.tourStep !== null;
    t.stops.forEach(({ el, i }) => {
      el.dataset.on = touring && i === cur && Math.abs(prog - cur) < 0.02 ? "1" : "0";
      el.dataset.dim = touring && i > prog + 0.02 ? "1" : "0";
    });
    // Cabeza de la línea: avión en el tramo aéreo, barco en el marítimo.
    if (!touring || !t.lines.length) {
      t.head?.remove();
      t.head = null;
      t.headEl = null;
      return;
    }
    const li = Math.min(t.lines.length - 1, Math.max(0, Math.ceil(prog - 1e-6) - 1)),
      f = Math.min(1, Math.max(0, prog - li)),
      ln = t.lines[li],
      d = Math.min(t.lens[li], Math.max(0, t.lens[li] * f || 0)),
      a = along(ln, d).geometry.coordinates,
      back = along(ln, Math.max(0, d - t.lens[li] * 0.01)).geometry.coordinates,
      fwd = along(ln, Math.min(t.lens[li], d + t.lens[li] * 0.01)).geometry.coordinates,
      kind = def.legs[li].kind;
    if (!t.head || !t.headEl) {
      const el = document.createElement("div");
      t.headEl = el;
      t.head = new Marker({ element: el, rotationAlignment: "map", pitchAlignment: "map" }).setLngLat([a[0], a[1]]).addTo(m);
    }
    if (t.headEl.dataset.kind !== kind) {
      t.headEl.dataset.kind = kind;
      t.headEl.className = kind === "aire" ? "tm-plane" : "tm-ship";
      t.headEl.innerHTML = kind === "aire" ? PLANE_SVG : "<span></span>";
    }
    t.head.setLngLat([a[0], a[1]]);
    // El icono del avión apunta al este: se resta 90° al rumbo geográfico.
    t.head.setRotation(kind === "aire" ? bearing(back, fwd) - 90 : 0);
  };

  const flyTour = (coords: LngLat[], maxZoom: number) => {
    const m = map.current;
    if (!m || !coords.length) return;
    const cam = m.cameraForBounds(boundsOf(coords), { padding: padding() + 28, pitch: tilt[0], bearing: tilt[1], maxZoom });
    if (!cam || !cam.center) return;
    m.flyTo({ center: cam.center, zoom: cam.zoom, pitch: tilt[0], bearing: tilt[1], duration: reducedMotion() ? 0 : 1200, essential: true });
  };
  const lineCoords = (i: number): LngLat[] => T.current.lines[i].geometry.coordinates.map((c) => [c[0], c[1]] as LngLat);

  /** Aplica `tour`, `tourStep` y `tourPlaying`: salta, pausa o anima el tramo en curso. */
  const syncTour = () => {
    const m = map.current,
      t = T.current;
    if (!m || !ready.current) return;
    cancelAnimationFrame(t.raf);
    const { tour: def, tourStep: step, tourPlaying: playing, tourKey: key } = live.current;
    if (!def) {
      if (t.sig) clearTour();
      return;
    }
    const sig = JSON.stringify(def);
    const fresh = t.sig !== sig;
    if (fresh) {
      clearTour();
      t.sig = sig;
      t.lines = tourLines(def);
      t.lens = t.lines.map((l) => length(l));
      let n = 0;
      def.stops.forEach((st, i) => {
        if (!st.marker) return;
        n++;
        const el = document.createElement("button");
        el.type = "button";
        el.className = "tm-pin tm-stop";
        el.dataset.badge = "1";
        el.dataset.side = st.side || "right";
        el.style.setProperty("--tm", SEA);
        el.setAttribute("aria-label", `Escala ${n}: ${st.label}. Ir a esta parada`);
        el.innerHTML = `<span class="tm-dot">${n}</span><span class="tm-lab"><b>${esc(st.label)}</b></span>`;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          live.current.onTourStop?.(i);
        });
        t.stops.push({ m: new Marker({ element: el, anchor: "center" }).setLngLat(st.lngLat).addTo(m), el, i });
      });
    }
    const last = def.legs.length;
    const paused = !fresh && !playing && step === t.step && key === t.key;
    t.step = step;
    t.key = key;
    if (paused) {
      setProg(t.prog);
      return;
    }
    const target = step === null ? last : Math.max(0, Math.min(last, step));
    if (step === null || !playing || reducedMotion() || target <= t.prog) {
      setProg(target);
      if (step === null) flyTour(t.lines.flatMap((_, i) => lineCoords(i)), 5);
      else if (!playing || target === 0) m.flyTo({ center: def.stops[target].lngLat, zoom: target === 0 ? 4.4 : 5.4, pitch: tilt[0], bearing: tilt[1], duration: reducedMotion() ? 0 : 1300, essential: true });
      else flyTour(lineCoords(target - 1), 5.6);
      if (playing && step !== null) live.current.onTourArrive?.(target);
      return;
    }
    let leg = -1,
      prev = performance.now();
    const tick = (now: number) => {
      // Igual que el avión: el primer fotograma puede traer una marca de tiempo anterior a `prev`.
      const dt = Math.max(0, Math.min(120, now - prev));
      prev = Math.max(prev, now);
      const cur = Math.max(0, Math.min(last - 1, Math.floor(t.prog + 1e-6)));
      if (cur !== leg) {
        leg = cur;
        flyTour(lineCoords(leg), 5.6);
      }
      const next = Math.min(target, t.prog + dt / (def.legs[cur].kind === "aire" ? 2800 : 2200));
      setProg(next);
      if (next >= target) {
        live.current.onTourArrive?.(target);
        return;
      }
      t.raf = requestAnimationFrame(tick);
    };
    t.raf = requestAnimationFrame(tick);
  };

  // Crea el mapa cuando el contenedor ya tiene tamaño (las vistas ocultas miden 0).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let dead = false;
    let ro: ResizeObserver | null = null;

    const create = async () => {
      const style = await pickStyle();
      if (dead || map.current) return;
      const m = new MapLibreMap({
        container: el,
        style,
        center: QUITO,
        zoom: 1.6,
        pitch: tilt[0],
        bearing: tilt[1],
        maxPitch: 60,
        minZoom: 0.6,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        renderWorldCopies: expedition,
        locale: {
          "NavigationControl.ZoomIn": "Acercar",
          "NavigationControl.ZoomOut": "Alejar",
          "NavigationControl.ResetBearing": "Orientar al norte",
          "AttributionControl.ToggleAttribution": "Créditos del mapa",
          "CooperativeGesturesHandler.WindowsHelpText": "Usa Ctrl + rueda para acercar el mapa",
          "CooperativeGesturesHandler.MacHelpText": "Usa ⌘ + rueda para acercar el mapa",
          "CooperativeGesturesHandler.MobileHelpText": "Usa dos dedos para mover el mapa",
        },
      });
      map.current = m;
      m.addControl(new NavigationControl({ visualizePitch: true, showCompass: true, showZoom: true }), "bottom-right");
      // Vista lejana: marcadores más compactos para que el Caribe no se amontone.
      const far = () => el.classList.toggle("tm-far", m.getZoom() < 2.1);
      m.on("zoom", far);
      far();
      // Con mosaicos lentos el aviso no se queda para siempre: el mapa sigue cargando debajo.
      const giveUp = window.setTimeout(() => !dead && setDrawn(true), 7000);
      m.on("load", () => {
        window.clearTimeout(giveUp);
        if (dead) return;
        setDrawn(true);
        const { points: pts, activeId: a, hoverId: h } = live.current;
        m.addSource("tm-routes", { type: "geojson", data: routes(pts, a, h) });
        if (expedition) el.classList.add("tm-exp");
        {
          // Mapa con color en toda la app: tierra en arena y mar azul, sin tocar rótulos ni fronteras del estilo.
          el.classList.add("tm-tint");
          try {
            m.getStyle().layers.forEach((l) => {
              if (l.type === "background") m.setPaintProperty(l.id, "background-color", SAND);
              else if (l.type === "fill" && /water|ocean|sea/i.test(l.id)) m.setPaintProperty(l.id, "fill-color", MAP_SEA);
              else if (l.type === "fill" && /land|park|wood|grass|sand|ice|glacier/i.test(l.id)) m.setPaintProperty(l.id, "fill-opacity", 0.25);
            });
          } catch {
            /* el estilo no admite el cambio: el mapa sigue con su papel original */
          }
        }
        const color = (expedition ? ROUTE : ["get", "color"]) as unknown as string;
        // Expedición: líneas finas y continuas; solo la ruta elegida gana peso.
        const width = (expedition ? ["case", ["get", "on"], 2.6, 1.1] : ["case", ["get", "on"], 3.2, 1.7]) as unknown as number;
        const opacity = (expedition ? ["case", ["get", "on"], 1, ["get", "dim"], 0.12, 0.45] : ["case", ["get", "dim"], 0.22, 0.95]) as unknown as number;
        m.addLayer({ id: "tm-routes-halo", type: "line", source: "tm-routes", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#FFFFFF", "line-width": 5, "line-opacity": ["case", ["get", "on"], 0.9, 0] as unknown as number } });
        m.addLayer({ id: "tm-routes-solid", type: "line", source: "tm-routes", filter: expedition ? ["has", "id"] : ["!", ["get", "dashed"]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": width, "line-opacity": opacity } });
        m.addLayer({ id: "tm-routes-dash", type: "line", source: "tm-routes", filter: expedition ? ["==", ["get", "id"], ""] : ["get", "dashed"], layout: { "line-join": "round" }, paint: { "line-color": color, "line-width": width, "line-opacity": opacity, "line-dasharray": [1.4, 1.6] } });
        if (expedition) {
          m.on("moveend", placeLabels);
          m.on("zoomend", placeLabels);
        }
        m.addSource("tm-tour", { type: "geojson", data: EMPTY });
        const ghost = (a: number, b: number) => ["case", ["get", "ghost"], a, b] as unknown as number;
        m.addLayer({ id: "tm-tour-air", type: "line", source: "tm-tour", filter: ["==", ["get", "kind"], "aire"], layout: { "line-join": "round" }, paint: { "line-color": SEA, "line-width": ghost(1.4, 3), "line-opacity": ghost(0.3, 1), "line-dasharray": [1.4, 1.6] } });
        m.addLayer({ id: "tm-tour-sea", type: "line", source: "tm-tour", filter: ["==", ["get", "kind"], "mar"], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": SEA, "line-width": ghost(1.6, 3.4), "line-opacity": ghost(0.34, 1) } });
        ready.current = true;
        // Créditos plegados (siguen disponibles en el botón "i") para no tapar la leyenda.
        const att = el.querySelector(".maplibregl-ctrl-attrib");
        att?.classList.remove("maplibregl-compact-show");
        att?.removeAttribute("open");

        const home = document.createElement("div");
        home.className = "tm-home";
        home.innerHTML = '<span class="tm-home-dot"></span><span class="tm-lab"><b>Quito</b></span>';
        new Marker({ element: home, anchor: "center" }).setLngLat(QUITO).addTo(m);

        syncMarkers();
        frame(false);
        if (live.current.activeId) {
          if (live.current.flyOnActive) flyToRoute(live.current.activeId);
          startPlane(live.current.activeId);
        }
        syncRoutes();
        syncTour();
      });
      // Si el usuario mueve el mapa, el recorrido en curso se cancela (la cámara ya se detiene sola).
      const taken = (e: { originalEvent?: unknown }) => {
        if (!e.originalEvent || !live.current.tour || !live.current.tourPlaying) return;
        cancelAnimationFrame(T.current.raf);
        live.current.onTourInterrupt?.();
      };
      m.on("dragstart", taken);
      m.on("zoomstart", taken);
      m.on("rotatestart", taken);
      m.on("pitchstart", taken);
    };

    const tryCreate = () => {
      if (!map.current && el.clientWidth > 40 && el.clientHeight > 40) create().catch(() => !dead && setFailed(true));
    };
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        if (map.current) map.current.resize();
        else tryCreate();
      });
      ro.observe(el);
    }
    tryCreate();

    const pins = markers.current;
    return () => {
      dead = true;
      ro?.disconnect();
      stopPlane();
      clearTour();
      pins.forEach((v) => v.m.remove());
      pins.clear();
      ready.current = false;
      map.current?.remove();
      map.current = null;
    };
    // El mapa se crea una sola vez; los cambios posteriores llegan por los efectos de abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Puntos (etiquetas, precios, colores) y rutas.
  const sig = JSON.stringify(points);
  useEffect(() => {
    if (!ready.current) return;
    syncMarkers();
    syncRoutes();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `sig` resume `points`
  }, [sig]);

  // Resaltado (hover / selección).
  useEffect(() => {
    if (!ready.current) return;
    paint();
    syncRoutes();
  }, [activeId, hoverId]);

  // Selección: vuelo de cámara + avión sobre la ruta activa.
  useEffect(() => {
    if (!ready.current) return;
    if (activeId && flyOnActive) flyToRoute(activeId);
    startPlane(activeId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  // Recorrido por etapas de la ruta activa.
  const tourSig = tour ? JSON.stringify(tour) : "";
  useEffect(() => {
    if (!ready.current) return;
    syncRoutes();
    startPlane(live.current.activeId);
    syncTour();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `tourSig` resume `tour`
  }, [tourSig, tourStep, tourPlaying, tourKey]);

  // Encuadre pedido por la vista (Ajustar / Américas / Mundo).
  useEffect(() => {
    if (!ready.current) return;
    frame(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  return (
    <>
      <div ref={box} className="tm absolute inset-0" role="application" aria-label={ariaLabel} />
      {!failed && <MapLoading off={drawn} />}
      {failed && <MapOff />}
    </>
  );
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] || c);
}
