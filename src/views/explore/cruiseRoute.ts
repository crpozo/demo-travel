/* Ruta del Crucero por el Caribe para el mapa: tramo aéreo Quito → Miami y tramo marítimo
   por las escalas de la opción elegida, en el orden en que las nombra el catálogo. */
import type { LngLat, MapTour } from "@/components/map/TravelMap3D";
import { DEST } from "@/data/seed";

interface Port {
  n: string;
  re: RegExp;
  lngLat: LngLat;
  side: "left" | "right" | "top";
}

const PORTS: Port[] = [
  { n: "Cozumel", re: /cozumel/i, lngLat: [-86.95, 20.51], side: "left" },
  {
    n: "Gran Caimán",
    re: /gran caim[aá]n/i,
    lngLat: [-81.38, 19.29],
    side: "left",
  },
  { n: "Nassau", re: /nassau/i, lngLat: [-77.34, 25.08], side: "right" },
];

// Solo se importan tipos del mapa: MapLibre se sigue cargando bajo demanda.
const QUITO: LngLat = [-78.4678, -0.1807];
const MIAMI: LngLat = [DEST.crucero.lng, DEST.crucero.lat];

/** Puntos de paso en mar abierto para que la línea rodee Cuba y los cayos. */
const SEA: Record<string, LngLat[]> = {
  "Miami>Cozumel": [
    [-80.5, 24.3],
    [-83.4, 23.7],
    [-85.7, 22.1],
  ],
  "Cozumel>Miami": [
    [-85.7, 22.1],
    [-83.4, 23.7],
    [-80.5, 24.3],
  ],
  "Gran Caimán>Nassau": [
    [-78.4, 19.2],
    [-75.4, 19.5],
    [-73.95, 20.1],
    [-74.5, 21.5],
    [-75.7, 23.1],
    [-76.6, 24.4],
  ],
  "Nassau>Gran Caimán": [
    [-76.6, 24.4],
    [-75.7, 23.1],
    [-74.5, 21.5],
    [-73.95, 20.1],
    [-75.4, 19.5],
    [-78.4, 19.2],
  ],
  "Nassau>Miami": [
    [-78.0, 25.7],
    [-79.3, 25.85],
  ],
  "Miami>Nassau": [
    [-79.3, 25.85],
    [-78.0, 25.7],
  ],
  "Cozumel>Nassau": [
    [-85.7, 22.1],
    [-83.4, 23.7],
    [-80.6, 24.2],
    [-79.2, 24.6],
  ],
  "Miami>Gran Caimán": [
    [-80.5, 24.3],
    [-83.4, 23.7],
    [-85.5, 21.9],
    [-84.2, 20.2],
  ],
  "Gran Caimán>Miami": [
    [-84.2, 20.2],
    [-85.5, 21.9],
    [-83.4, 23.7],
    [-80.5, 24.3],
  ],
};

/** Escalas en el orden en que aparecen en la descripción de la opción (o del barco). */
export function cruisePorts(hotelIdx = 0): string[] {
  const hot = DEST.crucero.hot;
  const texts = [hot[hotelIdx]?.[3] ?? "", ...hot.map((h) => h[3])];
  for (const t of texts) {
    const found = PORTS.map((p) => ({ p, i: t.search(p.re) }))
      .filter((x) => x.i >= 0)
      .sort((a, b) => a.i - b.i)
      .map((x) => x.p.n);
    if (found.length >= 2) return found;
  }
  return PORTS.map((p) => p.n);
}

/** Texto de la ruta marítima: "Miami → Cozumel → Gran Caimán → Nassau". */
export const cruiseRouteText = (hotelIdx = 0): string => ["Miami", ...cruisePorts(hotelIdx)].join(" → ");

/** Recorrido completo para el mapa: Quito → Miami en avión y Miami → escalas → Miami en barco. */
export function cruiseTour(hotelIdx = 0): MapTour {
  const ports = cruisePorts(hotelIdx).map((n) => PORTS.find((p) => p.n === n) ?? PORTS[0]);
  const stops: MapTour["stops"] = [
    { id: "uio", lngLat: QUITO, label: "Quito", marker: false },
    { id: "mia", lngLat: MIAMI, label: "Miami", marker: false },
    ...ports.map((p, i) => ({
      id: "p" + i,
      lngLat: p.lngLat,
      label: p.n,
      side: p.side,
      marker: true,
    })),
    { id: "mia2", lngLat: MIAMI, label: "Regreso", marker: false },
  ];
  /** Puertos del tramo marítimo, en orden, con el regreso al puerto de salida. */
  const sea = ["Miami", ...ports.map((p) => p.n), "Miami"];
  const legs: MapTour["legs"] = [{ kind: "aire" }, ...sea.slice(1).map((b, i): MapTour["legs"][number] => ({ kind: "mar", via: SEA[sea[i] + ">" + b] ?? [] }))];
  return { id: "crucero", stops, legs };
}
