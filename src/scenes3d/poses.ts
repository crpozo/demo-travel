/* Cámaras, alturas y recorridos de las escenas 3D. Sin dependencias de Three.js:
   la vista puede importarlo sin arrastrar el chunk de WebGL. */
import type { SceneKey } from "@/views/explore/catalog";
import type { CabinKey, DeckId, ZoneId } from "@/views/explore3d/data";

export type Vec3 = [x: number, y: number, z: number];

/** Posición de la cámara y punto al que mira. */
export interface CamPose {
  pos: Vec3;
  target: Vec3;
}

export type PresetKey = "inicio" | "iso" | "top";

export const PRESETS: Record<SceneKey, Record<PresetKey, CamPose>> = {
  crucero: {
    inicio: { pos: [6.3, 3.9, 9.5], target: [0.25, 1.1, 0] },
    iso: { pos: [13.2, 11.6, 13.2], target: [0, 1.3, 0] },
    top: { pos: [0.01, 23, 0.02], target: [0, 1, 0] },
  },
  galapagos: {
    inicio: { pos: [1.5, 12, 14.5], target: [0.6, 0, 0.6] },
    iso: { pos: [12, 11.5, 12], target: [0.6, 0, 0.6] },
    top: { pos: [0.6, 25, 0.62], target: [0.6, 0, 0.6] },
  },
  resort: {
    inicio: { pos: [-8, 8.8, 19], target: [0.3, 0.6, 0.4] },
    iso: { pos: [13, 11, 13], target: [0, 0.8, -1] },
    top: { pos: [0.01, 25, -0.98], target: [0, 0.5, -1] },
  },
};

/* ---------- Crucero ---------- */
/** Altura de la base de cada cubierta con el barco armado. */
const DECK_BASE: Record<DeckId, number> = { 0: 0, 6: 0.85, 9: 1.35, 12: 1.85 };
/** Elevación extra al separar las cubiertas. */
const DECK_LIFT: Record<DeckId, number> = { 0: 0, 6: 0.75, 9: 1.75, 12: 2.75 };

/** Al inspeccionar una cubierta con el barco armado, solo suben las que la tapan. */
const REVEAL_LIFT = 1.5;

/** Altura de una cubierta: todas separadas (`exploded`) o solo las que tapan a `reveal`. */
export const deckY = (id: DeckId, exploded: boolean, reveal: DeckId | null = null): number => DECK_BASE[id] + (exploded ? DECK_LIFT[id] : reveal !== null && reveal !== 0 && id > reveal ? REVEAL_LIFT : 0);

export function deckPose(id: DeckId, exploded: boolean, reveal: DeckId | null = null): CamPose {
  const y = deckY(id, exploded, reveal);
  if (id === 9 && !exploded) return { pos: [-6.4, y + 4.9, 8.4], target: [-1.3, y + 0.15, 0] };
  if (id === 12) return { pos: [-5.6, y + 6.2, 9.6], target: [-0.6, y + 0.1, 0] };
  if (id === 9) return { pos: [-7.6, y + 5.6, 9.8], target: [-1, y + 0.1, 0] };
  if (id === 6) return { pos: [7.4, y + 6, 10.6], target: [0, y + 0.1, 0] };
  return { pos: [3, 3.4, 15.5], target: [0, 0.8, 0] };
}

export function cabinPose(k: CabinKey, y: number = deckY(9, true)): CamPose {
  if (k === "interior") return { pos: [-2, y + 6, 4.2], target: [-1.8, y, 0] };
  if (k === "vista") return { pos: [-8.5, y + 3.4, 5.6], target: [-3.8, y, 0.2] };
  return { pos: [3.4, y + 3.2, 6.4], target: [-0.6, y, 0.3] };
}

/** Cámara general con las cubiertas separadas: encuadra hasta la chimenea de la cubierta 12. */
export const EXPLODED_POSE: CamPose = { pos: [10.2, 7.6, 14.8], target: [0.3, 2.75, 0] };
/** Punto de partida de la entrada desde Explorar: el barco armado, visto de lejos. */
export const CRUISE_ENTRY_FROM: CamPose = { pos: [12.5, 7.4, 17.5], target: [0.2, 1.15, 0] };
/** Isométrica con las cubiertas separadas. */
export const EXPLODED_ISO: CamPose = { pos: [14.6, 12.2, 14.6], target: [0.4, 2.6, 0] };

/* ---------- Resort ---------- */
export const ZONE_POSE: Record<ZoneId, CamPose> = {
  villas: { pos: [-10, 4.8, 9.6], target: [-4.8, 0.7, 0.4] },
  boutique: { pos: [13.5, 6.6, 5.6], target: [6.2, 1.8, -3.8] },
  piscina: { pos: [4.2, 6.2, 11.6], target: [4, 0.5, 0.8] },
};

/* ---------- Galápagos ---------- */
/** Del plano 900 × 560 del archipiélago a coordenadas de escena (x, z). */
export const gx = (x: number): number => (x - 450) / 45;
export const gz = (y: number): number => (y - 280) / 45;

/** Fondeadero de cada día (plano 900 × 560), siempre en el mar. */
export const GAL_ANCHORS: [number, number][] = [
  [690, 226],
  [560, 212],
  [620, 432],
  [316, 452],
  [690, 226],
];

/** Derrota del yate por tramo, rodeando las islas (plano 900 × 560). */
export const GAL_LEGS: [number, number][][] = [
  [[690, 226], [690, 180], [622, 148], [566, 178], [560, 212]],
  [[560, 212], [522, 252], [500, 340], [540, 422], [620, 432]],
  [[620, 432], [480, 492], [316, 452]],
  [[316, 452], [480, 502], [690, 470], [762, 340], [690, 226]],
];

export function galStopPose(i: number): CamPose {
  const [x, y] = GAL_ANCHORS[i];
  return { pos: [gx(x) + 1.5, 7.5, gz(y) + 9.5], target: [gx(x), 0, gz(y)] };
}
