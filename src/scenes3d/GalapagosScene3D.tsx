/* Galápagos en yate: islas volcánicas en relieve, la ruta dibujada sobre el agua con una boya
   en cada fondeadero y un yate que navega tramo a tramo hasta la parada elegida. */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { reducedMotion } from "@/lib/format";
import { GAL_STOPS, ISLANDS, type Island } from "@/views/explore3d/data";
import { C, GlowMaterial, Hotspot, Matte, NightLight, Paint, extrudeUp, noise2, shoreField, smooth, useShore, type ShoreField } from "./kit";
import { GalapagosFauna, type Spot } from "./GalapagosFauna";
import { GAL_ANCHORS, GAL_LEGS, gx, gz } from "./poses";

type P2 = [number, number];

/** Altura máxima de cada isla. */
const PEAK: Record<string, number> = { Isabela: 1.55, Santiago: 0.85, "Bartolomé": 0.42, "Santa Cruz": 1.05, Baltra: 0.2 };

const parsePath = (d: string): P2[] => {
  const n = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const out: P2[] = [];
  for (let i = 0; i + 1 < n.length; i += 2) out.push([gx(n[i]), gz(n[i + 1])]);
  return out;
};

/** Suaviza el contorno (Chaikin). */
const chaikin = (pts: P2[], times: number): P2[] => {
  let p = pts;
  for (let k = 0; k < times; k++) {
    const q: P2[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length];
      q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    p = q;
  }
  return p;
};

/** Distancia con signo al contorno: positiva dentro de la isla. */
function signedDist(x: number, z: number, poly: P2[]): number {
  let inside = false,
    best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[i],
      [bx, bz] = poly[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    const dx = bx - ax,
      dz = bz - az,
      t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))),
      d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) best = d;
  }
  return inside ? best : -best;
}

const WET = new THREE.Color("#CDBF9C"),
  SHORE = new THREE.Color("#EADFC2"),
  SCRUB = new THREE.Color("#93996C"),
  MID = new THREE.Color("#6F6B58"),
  LAVA = new THREE.Color("#433D38"),
  ASH = new THREE.Color("#5E5650");

/** Ruido fractal (3 octavas) en [0, 1]. */
const fbm = (x: number, z: number): number => noise2(x, z) * 0.55 + noise2(x * 2.1 + 7, z * 2.1 + 3) * 0.3 + noise2(x * 4.3 + 1, z * 4.3 + 11) * 0.15;

/** Contorno suavizado de cada isla y distancia máxima de su interior a la costa. */
const POLYS: Record<string, P2[]> = Object.fromEntries(ISLANDS.map((isl) => [isl.n, chaikin(parsePath(isl.d), 2)]));
const MAX_D: Record<string, number> = {};

/** Altura del terreno a la distancia `s` de la costa (positiva en tierra): [altura, relieve 0–1]. */
function terrain(isla: string, x: number, z: number, s: number): [number, number] {
  if (s <= 0) return [Math.max(-0.55, s * 0.7), 0];
  const u = Math.min(1, s / (MAX_D[isla] || 1)),
    n = fbm(x * 1.3 + 3, z * 1.3 + 9),
    // Quebradas radiales: crestas de lava que bajan desde la cumbre.
    ridge = 1 - Math.abs(2 * noise2(x * 2.6 + 5, z * 2.6 + 2) - 1),
    cone = Math.pow(u, 1.35),
    caldera = u > 0.82 ? (u - 0.82) * 2.4 : 0,
    f = Math.max(0, cone * (0.7 + 0.55 * n) + ridge * u * (1 - u) * 0.45 - caldera);
  return [0.02 + smooth(0, 0.2, s) * 0.06 + f * (PEAK[isla] ?? 0.6), f];
}

/** Distancia con signo a la costa más cercana del archipiélago (positiva en tierra). */
const landDist = (x: number, z: number): number => ISLANDS.reduce((m, isl) => Math.max(m, signedDist(x, z, POLYS[isl.n])), -Infinity);

/** Punto de la isla hacia el rumbo `deg` (0 = este, 90 = sur), a `inset` de la orilla. */
function findSpot(isla: string, deg: number, inset: number): Spot {
  const poly = POLYS[isla],
    a = (deg * Math.PI) / 180,
    cx = poly.reduce((m, p) => m + p[0], 0) / poly.length,
    cz = poly.reduce((m, p) => m + p[1], 0) / poly.length;
  let x = cx,
    z = cz,
    s = signedDist(x, z, poly);
  for (let r = 0.04; r < 8 && s > inset; r += 0.04) {
    x = cx + Math.cos(a) * r;
    z = cz + Math.sin(a) * r;
    s = signedDist(x, z, poly);
  }
  return { p: [x, terrain(isla, x, z, s)[0], z], a };
}

/** Relieve de una isla: campo de alturas a partir de la distancia a la costa, con caldera y ruido. */
function islandGeo(isl: Island): THREE.BufferGeometry {
  const poly = POLYS[isl.n],
    xs = poly.map((p) => p[0]),
    zs = poly.map((p) => p[1]),
    pad = 0.7,
    x0 = Math.min(...xs) - pad,
    x1 = Math.max(...xs) + pad,
    z0 = Math.min(...zs) - pad,
    z1 = Math.max(...zs) + pad,
    w = x1 - x0,
    d = z1 - z0,
    seg = Math.max(36, Math.min(120, Math.round(Math.max(w, d) / 0.07)));
  const g = new THREE.PlaneGeometry(w, d, seg, seg);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pos = g.attributes.position as THREE.BufferAttribute,
    sd = new Float32Array(pos.count);
  let maxD = 0.001;
  for (let i = 0; i < pos.count; i++) {
    sd[i] = signedDist(pos.getX(i), pos.getZ(i), poly);
    if (sd[i] > maxD) maxD = sd[i];
  }
  MAX_D[isl.n] = maxD;
  const col = new Float32Array(pos.count * 3),
    c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      s = sd[i],
      [y, f] = terrain(isl.n, x, z, s);
    pos.setY(i, y);
    const v = (noise2(x * 6.5, z * 6.5) - 0.5) * 0.12;
    if (s <= 0.05) c.copy(WET);
    else if (f < 0.08) c.copy(WET).lerp(SHORE, smooth(0.05, 0.16, s));
    else if (f < 0.42) c.copy(SHORE).lerp(SCRUB, smooth(0.08, 0.2, f)).lerp(MID, smooth(0.25, 0.42, f));
    else c.copy(MID).lerp(LAVA, Math.min(1, (f - 0.42) / 0.38));
    if (f > 0.72) c.lerp(ASH, smooth(0.72, 1, f) * 0.6);
    c.offsetHSL(0, 0, v);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/* El relieve y la costa se calculan una sola vez: al volver a la pestaña la escena monta al instante. */
let ISLAND_GEOS: { n: string; geo: THREE.BufferGeometry }[] | null = null;
const islandGeos = () => (ISLAND_GEOS ??= ISLANDS.map((isl) => ({ n: isl.n, geo: islandGeo(isl) })));
let SHORE_FIELD: ShoreField | null = null;
const shore = () => (SHORE_FIELD ??= shoreField([-9.5, -6, 19, 12.5], landDist, 0.9, 176));

const anchor = (i: number, y = 0): THREE.Vector3 => new THREE.Vector3(gx(GAL_ANCHORS[i][0]), y, gz(GAL_ANCHORS[i][1]));

/** Etiqueta de cada parada: [texto, altura del pin]. */
const PINS: [string, number][] = [
  ["1 · Baltra", 0.95],
  ["2 · Bartolomé", 0.8],
  ["3 · Santa Cruz", 0.95],
  ["4 · Isabela", 1.1],
];

function Yacht() {
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.42, -0.13);
    s.lineTo(0.16, -0.13);
    s.quadraticCurveTo(0.42, -0.1, 0.52, 0);
    s.quadraticCurveTo(0.42, 0.1, 0.16, 0.13);
    s.lineTo(-0.42, 0.13);
    s.closePath();
    return extrudeUp(s, 0.14);
  }, []);
  return (
    <group scale={1.6}>
      <mesh geometry={hull} position={[0, -0.03, 0]} castShadow>
        <Paint />
      </mesh>
      <mesh position={[-0.08, 0.17, 0]} castShadow>
        <boxGeometry args={[0.46, 0.11, 0.2]} />
        <Matte color={C.white} />
      </mesh>
      <mesh position={[-0.07, 0.175, 0]}>
        <boxGeometry args={[0.4, 0.05, 0.21]} />
        <GlowMaterial max={2.6} />
      </mesh>
      <mesh position={[-0.14, 0.265, 0]} castShadow>
        <boxGeometry args={[0.26, 0.07, 0.16]} />
        <Matte color={C.stone} />
      </mesh>
      <mesh position={[-0.14, 0.43, 0]}>
        <cylinderGeometry args={[0.008, 0.012, 0.28, 6]} />
        <Matte color={C.charcoal} />
      </mesh>
      <NightLight position={[0, 0.45, 0]} max={1.6} distance={2.6} />
    </group>
  );
}

interface Props {
  /** Día del recorrido (0 a 4). */
  day: number;
  jump: (i: number) => void;
  /** El yate llegó (o fue colocado) en la parada del día `i`. */
  onArrive: (i: number) => void;
  /** La cámara acompaña al yate (recorrido en marcha). */
  follow?: boolean;
}

/** Paradas del circuito: el día 4 vuelve a la parada 0 (Baltra). */
const STOPS = GAL_LEGS.length;
const ROUTE_Y = 0.045;

interface Sail {
  /** Tramo de `GAL_LEGS` que se recorre. */
  leg: number;
  /** 1: en el sentido del itinerario; -1: de regreso por el mismo tramo. */
  dir: 1 | -1;
  t: number;
  dur: number;
}

export default function GalapagosScene3D({ day, jump, onArrive, follow }: Props) {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const camera = useThree((s) => s.camera);
  const yacht = useRef<THREE.Group>(null);
  // `node`: parada donde está el yate (o de la que zarpó); `goal`: día pedido; `sail`: tramo en curso.
  const nav = useRef<{ node: number; goal: number; told: number; sail: Sail | null }>({ node: -1, goal: 0, told: -1, sail: null });
  const arriveRef = useRef(onArrive);
  const followRef = useRef(!!follow);
  useEffect(() => {
    arriveRef.current = onArrive;
    followRef.current = !!follow;
  });

  const islands = islandGeos();
  // La costa del archipiélago para el mar: bajío turquesa y espuma alrededor de cada isla.
  useShore(shore());
  const legs = useMemo(() => GAL_LEGS.map((pts) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(gx(x), 0, gz(y))), false, "centripetal")), []);
  // La ruta se dibuja sobre el agua, por el mismo rumbo que sigue el yate.
  const routes = useMemo(
    () =>
      legs.map((c) => {
        const g = new THREE.TubeGeometry(c, 96, 0.03, 8, false);
        g.translate(0, ROUTE_Y, 0);
        return g;
      }),
    [legs],
  );
  useEffect(() => () => routes.forEach((a) => a.dispose()), [routes]);

  const place = (p: THREE.Vector3, tan?: THREE.Vector3, back?: boolean) => {
    const y = yacht.current;
    if (!y) return;
    y.position.set(p.x, y.position.y, p.z);
    if (tan) y.rotation.y = Math.atan2(back ? tan.z : -tan.z, back ? -tan.x : tan.x);
  };

  /** Siguiente tramo hacia la parada pedida, por el lado más corto del circuito. */
  const nextSail = (): Sail | null => {
    const n = nav.current,
      fwd = (((n.goal - n.node) % STOPS) + STOPS) % STOPS;
    if (!fwd) return null;
    const back = STOPS - fwd,
      dir: 1 | -1 = fwd <= back ? 1 : -1,
      leg = dir > 0 ? n.node : (n.node + STOPS - 1) % STOPS,
      left = Math.min(fwd, back),
      base = Math.max(2.4, Math.min(5.5, legs[leg].getLength() * 0.5));
    return { leg, dir, t: 0, dur: left > 1 ? base * 0.55 : base };
  };

  // Cambio de día: el yate navega siempre, tramo a tramo, hasta la parada pedida.
  useEffect(() => {
    const n = nav.current;
    n.goal = day;
    if (n.node < 0 || reducedMotion()) {
      // Primera colocación (o movimiento reducido): directo al fondeadero.
      n.sail = null;
      n.node = day % STOPS;
      const out = legs[n.node];
      place(out.getPointAt(0), out.getTangentAt(0.001));
      n.told = day;
      arriveRef.current(day);
      return;
    }
    if (n.sail) return; // termina el tramo en curso y sigue hacia la nueva parada
    n.sail = nextSail();
    if (!n.sail && n.told !== day) {
      n.told = day;
      arriveRef.current(day);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, legs]);

  useFrame(({ clock }, dt) => {
    const y = yacht.current,
      n = nav.current;
    if (!y) return;
    if (!reducedMotion()) {
      y.position.y = 0.05 + Math.sin(clock.elapsedTime * 1.3) * 0.015;
      y.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.02;
    }
    const sl = n.sail;
    if (!sl) return;
    sl.t = Math.min(1, sl.t + Math.min(Math.max(dt, 0), 0.1) / sl.dur);
    const e = sl.t < 0.5 ? 2 * sl.t * sl.t : 1 - Math.pow(-2 * sl.t + 2, 2) / 2,
      u = sl.dir > 0 ? e : 1 - e,
      curve = legs[sl.leg],
      p = curve.getPointAt(u),
      dx = p.x - y.position.x,
      dz = p.z - y.position.z;
    place(p, curve.getTangentAt(Math.min(0.999, Math.max(0.001, u))), sl.dir < 0);
    // Con el recorrido en marcha, la cámara acompaña al yate sin cambiar el ángulo elegido.
    if (controls && followRef.current) {
      controls.target.x += dx;
      controls.target.z += dz;
      camera.position.x += dx;
      camera.position.z += dz;
    }
    if (sl.t >= 1) {
      n.node = (sl.dir > 0 ? sl.leg + 1 : sl.leg) % STOPS;
      n.sail = nextSail();
      if (!n.sail) {
        n.told = n.goal;
        arriveRef.current(n.goal);
      }
    }
  });

  return (
    <group>
      {islands.map((isl) => (
        <mesh key={isl.n} geometry={isl.geo} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.94} metalness={0} envMapIntensity={0.6} />
        </mesh>
      ))}
      <GalapagosFauna spot={findSpot} />
      {routes.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color={i < day ? C.pick : "#FBFAF5"} roughness={0.5} emissive={i < day ? C.pick : "#FBFAF5"} emissiveIntensity={i < day ? 0.55 : 0.2} transparent opacity={i < day ? 1 : 0.7} />
        </mesh>
      ))}
      {PINS.map(([label, h], i) => {
        const a = anchor(i),
          on = day === i || (i === 0 && day === 4);
        return (
          <group key={i} position={[a.x, 0, a.z]}>
            {/* Boya del fondeadero, sobre el agua, con el mástil que sostiene la etiqueta. */}
            <mesh position={[0, 0.06, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.15, 0.1, 24]} />
              <Paint color={i <= day || day === 4 ? C.pick : C.white} />
            </mesh>
            <mesh position={[0, h / 2 + 0.05, 0]}>
              <cylinderGeometry args={[0.012, 0.012, h - 0.1, 8]} />
              <Matte color={C.charcoal} />
            </mesh>
            <Hotspot position={[0, h, 0]} on={on} onPick={() => jump(i)} label={`Día ${i + 1}: ${GAL_STOPS[i].isla}`}>
              {label}
            </Hotspot>
          </group>
        );
      })}
      <group ref={yacht} position={[anchor(0).x, 0.05, anchor(0).z]}>
        <Yacht />
      </group>
    </group>
  );
}
