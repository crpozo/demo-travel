/* Mapa 3D interactivo (MapLibre GL + Turf) con rutas geodésicas desde Quito.
   Estilos vectoriales públicos sin token: CARTO Positron, con respaldo a OpenFreeMap Positron. */
import { useEffect, useRef } from "react";
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource, type LngLatBoundsLike } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// Vite empaqueta el worker de MapLibre y entrega su URL relativa (compatible con `base: './'`).
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { along, bearing, greatCircle, length, lineString } from "@turf/turf";
import type { Feature, FeatureCollection, LineString } from "geojson";
import { reducedMotion } from "@/lib/format";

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
  ariaLabel?: string;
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
  ariaLabel: string;
}

const PLANE_SVG =
  '<svg width="22" height="22" viewBox="-7 -7 14 14" aria-hidden="true"><path d="M5.5 0 L-0.8 -1.1 L-2.8 -4.6 L-4 -4.6 L-2.6 -1.1 L-4.7 -0.9 L-5.5 -2.3 L-6.1 -2.3 L-5.6 0 L-6.1 2.3 L-5.5 2.3 L-4.7 0.9 L-2.6 1.1 L-4 4.6 L-2.8 4.6 L-0.8 1.1 Z" fill="#14140F" stroke="#FFFFFF" stroke-width=".5" stroke-linejoin="round"/></svg>';

/** Arco de círculo máximo Quito → destino como una sola línea [lng, lat]. */
function arc(to: LngLat): LngLat[] {
  const g = greatCircle(QUITO, to, { npoints: 72 }).geometry;
  const coords = g.type === "LineString" ? g.coordinates : g.coordinates.flat();
  return coords.map((c) => [c[0], c[1]] as LngLat);
}

function routes(points: MapPoint[], activeId: string | null, hoverId: string | null): FeatureCollection<LineString> {
  const hot = hoverId || activeId;
  return {
    type: "FeatureCollection",
    features: points.map(
      (p): Feature<LineString> => ({
        type: "Feature",
        properties: { id: p.id, color: p.color || INK, dashed: !!p.dashed, on: p.id === hot, dim: !!hot && p.id !== hot },
        geometry: { type: "LineString", coordinates: arc(p.lngLat) },
      }),
    ),
  };
}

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

export default function TravelMap3D({ points, activeId, hoverId = null, onPick, onHover, fit = null, fitKey = "", flyOnActive = true, ariaLabel }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const ready = useRef(false);
  const markers = useRef(new Map<string, { m: Marker; el: HTMLButtonElement }>());
  const plane = useRef<{ m: Marker; raf: number } | null>(null);
  // Últimos valores para los manejadores creados una sola vez.
  const live = useRef({ points, activeId, hoverId, onPick, onHover, fit, flyOnActive });
  live.current = { points, activeId, hoverId, onPick, onHover, fit, flyOnActive };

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
    m.fitBounds(b, { padding: padding(), pitch: PITCH, bearing: BEARING, duration: animate && !reducedMotion() ? 900 : 0, maxZoom: 5, essential: true });
  };

  const flyToRoute = (id: string) => {
    const m = map.current;
    const p = live.current.points.find((x) => x.id === id);
    if (!m || !p) return;
    const cam = m.cameraForBounds(boundsOf(arc(p.lngLat)), { padding: padding() + 24, pitch: PITCH, bearing: BEARING, maxZoom: 4.6 });
    if (!cam || !cam.center) return;
    m.flyTo({ center: cam.center, zoom: cam.zoom, pitch: PITCH, bearing: BEARING, duration: reducedMotion() ? 0 : 1100, essential: true });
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
    if (!m || !p || reducedMotion()) return;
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
      const t = ((now - t0) % dur) / dur;
      const a = along(line, total * t).geometry.coordinates;
      const b = along(line, Math.min(total, total * t + total * 0.01)).geometry.coordinates;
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
      mk.setOffset(p.offset || [0, 0]);
      el.style.setProperty("--tm", p.color || INK);
      el.dataset.side = p.side || "right";
      el.dataset.badge = p.badge ? "1" : "0";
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
  };

  const syncRoutes = () => {
    const m = map.current;
    if (!m || !ready.current) return;
    const { points: pts, activeId: a, hoverId: h } = live.current;
    (m.getSource("tm-routes") as GeoJSONSource | undefined)?.setData(routes(pts, a, h));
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
        pitch: PITCH,
        bearing: BEARING,
        maxPitch: 60,
        minZoom: 0.6,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        renderWorldCopies: false,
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
      m.on("load", () => {
        if (dead) return;
        const { points: pts, activeId: a, hoverId: h } = live.current;
        m.addSource("tm-routes", { type: "geojson", data: routes(pts, a, h) });
        const color = ["get", "color"] as unknown as string;
        const width = ["case", ["get", "on"], 3.2, 1.7] as unknown as number;
        const opacity = ["case", ["get", "dim"], 0.22, 0.95] as unknown as number;
        m.addLayer({ id: "tm-routes-halo", type: "line", source: "tm-routes", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#FFFFFF", "line-width": 5, "line-opacity": ["case", ["get", "on"], 0.9, 0] as unknown as number } });
        m.addLayer({ id: "tm-routes-solid", type: "line", source: "tm-routes", filter: ["!", ["get", "dashed"]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": width, "line-opacity": opacity } });
        m.addLayer({ id: "tm-routes-dash", type: "line", source: "tm-routes", filter: ["get", "dashed"], layout: { "line-join": "round" }, paint: { "line-color": color, "line-width": width, "line-opacity": opacity, "line-dasharray": [1.4, 1.6] } });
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
      });
    };

    const tryCreate = () => {
      if (!map.current && el.clientWidth > 40 && el.clientHeight > 40) void create();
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

  // Encuadre pedido por la vista (Ajustar / Américas / Mundo).
  useEffect(() => {
    if (!ready.current) return;
    frame(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  return <div ref={box} className="tm absolute inset-0" role="application" aria-label={ariaLabel} />;
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] || c);
}
