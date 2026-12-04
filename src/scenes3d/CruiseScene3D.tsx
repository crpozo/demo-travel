/* Crucero Caribe: casco esculpido con amura, ventanas y espuma en la línea de flotación, y tres
   cubiertas arquitectónicas (ventanales, dos filas de balcones, botes con pescantes, piscina).
   Las cubiertas se separan todas («Separar cubiertas») o solo las que tapan a la cubierta elegida;
   las demás se atenúan. Todo es geometría procedural e instancias. */
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Edges } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { reducedMotion } from "@/lib/format";
import { DECKS, cabinsOnDeck, type Addons, type CabinKey, type Deck, type DeckId } from "@/views/explore3d/data";
import { AtmosCtx, C, Clones, GlowMaterial, Hotspot, Matte, Metal, NightLight, Paint, extrudeUp, pickProps, type Clone } from "./kit";
import { deckY } from "./poses";

const L = 12;
const B = 2.1;

interface Plan {
  inset: number;
  bow: number;
  stern: number;
}

/** Planta del barco: popa redondeada y proa afilada. */
function trace(p: THREE.Path, { inset, bow, stern }: Plan) {
  const b = B / 2 - inset,
    x0 = -L / 2 + inset + stern,
    x1 = L / 2 - inset * 2 - bow,
    xs = x1 - 3.6,
    r = Math.min(0.45, b * 0.6);
  p.moveTo(x0 + r, -b);
  p.lineTo(xs, -b);
  // Proa afilada: la curva cierra casi en punta.
  p.bezierCurveTo(x1 - 1.9, -b, x1 - 0.5, -b * 0.42, x1, 0);
  p.bezierCurveTo(x1 - 0.5, b * 0.42, x1 - 1.9, b, xs, b);
  p.lineTo(x0 + r, b);
  p.quadraticCurveTo(x0, b, x0, b - r);
  p.lineTo(x0, -b + r);
  p.quadraticCurveTo(x0, -b, x0 + r, -b);
}

function plan(pl: Plan, hole?: Plan): THREE.Shape {
  const s = new THREE.Shape();
  trace(s, pl);
  if (hole) {
    const h = new THREE.Path();
    trace(h, hole);
    s.holes.push(h);
  }
  return s;
}

const grow = (pl: Plan, d: number, bow = 0): Plan => ({ inset: pl.inset + d, bow: pl.bow + bow, stern: pl.stern });

const HULL_Y0 = -0.32;
const HULL_Y1 = 0.85;

/** Tramo del casco entre dos alturas, afinado hacia la quilla y con lanzamiento de proa. */
function hullGeo(y0: number, y1: number): THREE.BufferGeometry {
  const g = extrudeUp(plan({ inset: 0, bow: 0, stern: 0 }), y1 - y0, 4);
  g.translate(0, y0, 0);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const f = (pos.getY(i) - HULL_Y0) / (HULL_Y1 - HULL_Y0);
    let x = pos.getX(i);
    if (x > 1.5) x -= (1 - f) * (x - 1.5) * 0.3;
    if (x < -4.6) x += (1 - f) * (-4.6 - x) * 0.55;
    pos.setX(i, x);
    pos.setZ(i, pos.getZ(i) * (0.52 + 0.48 * Math.pow(Math.max(0, f), 0.55)));
  }
  g.computeVertexNormals();
  return g;
}

/** Deformación del casco a una altura dada (misma regla que `hullGeo`): [x, z] de la planta → casco. */
function hullAt(x: number, z: number, y: number): [number, number] {
  const f = (y - HULL_Y0) / (HULL_Y1 - HULL_Y0);
  let hx = x;
  if (hx > 1.5) hx -= (1 - f) * (hx - 1.5) * 0.3;
  if (hx < -4.6) hx += (1 - f) * (-4.6 - hx) * 0.55;
  return [hx, z * (0.52 + 0.48 * Math.pow(Math.max(0, f), 0.55))];
}

/** Semimanga del casco en el tramo recto, a la altura `y`. */
const hullHalf = (y: number): number => hullAt(0, B / 2, y)[1];

/** Espuma: banda plana alrededor de la línea de flotación, opaca junto al casco y transparente hacia fuera. */
function foamGeo(width: number): THREE.BufferGeometry {
  const pts = plan({ inset: 0, bow: 0, stern: 0 })
    .getSpacedPoints(180)
    .slice(0, 180)
    .map((v) => hullAt(v.x, -v.y, 0.02));
  const n = pts.length,
    pos: number[] = [],
    a: number[] = [],
    u: number[] = [],
    idx: number[] = [];
  let cx = 0,
    cz = 0;
  pts.forEach(([x, z]) => {
    cx += x / n;
    cz += z / n;
  });
  for (let i = 0; i <= n; i++) {
    const [x, z] = pts[i % n],
      [px, pz] = pts[(i - 1 + n) % n],
      [qx, qz] = pts[(i + 1) % n];
    let nx = qz - pz,
      nz = -(qx - px);
    const l = Math.hypot(nx, nz) || 1;
    nx /= l;
    nz /= l;
    // La normal siempre hacia fuera del casco.
    if (nx * (x - cx) + nz * (z - cz) < 0) {
      nx = -nx;
      nz = -nz;
    }
    // Más espuma en la proa (corta el agua) y en la popa (estela).
    const w = width * (x > 3.2 ? 1.5 : x < -4.8 ? 1.9 : 1);
    pos.push(x - nx * 0.03, 0, z - nz * 0.03, x + nx * w, 0, z + nz * w);
    a.push(1, 0);
    u.push(i / n, i / n);
    if (i < n) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("a", new THREE.Float32BufferAttribute(a, 1));
  g.setAttribute("u", new THREE.Float32BufferAttribute(u, 1));
  g.setIndex(idx);
  return g;
}

const FOAM_VS = `attribute float a; attribute float u; varying float va; varying float vu; varying vec3 vw;
void main(){ va = a; vu = u; vec4 w = modelMatrix * vec4(position, 1.0); vw = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FOAM_FS = `uniform float t; uniform float dim; varying float va; varying float vu; varying vec3 vw;
void main(){
  float n = sin(vu * 150.0 + t * 1.1) * 0.5 + 0.5;
  float m = sin(vw.x * 5.3 - vw.z * 3.1 - t * 0.7) * 0.5 + 0.5;
  float al = va * va * (0.42 + 0.58 * n * m) * 0.85;
  gl_FragColor = vec4(vec3(dim), al);
  #include <colorspace_fragment>
}`;

/** Espuma sutil junto al casco; se apaga de noche. */
function Foam() {
  const geo = useMemo(() => foamGeo(0.34), []);
  const uniforms = useMemo(() => ({ t: { value: 0 }, dim: { value: 1 } }), []);
  const atm = useContext(AtmosCtx);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    if (!reducedMotion()) uniforms.t.value = clock.elapsedTime;
    uniforms.dim.value = 1 - atm.current.night * 0.72;
  });
  return (
    <mesh geometry={geo} position={[0, 0.095, 0]} renderOrder={2}>
      <shaderMaterial uniforms={uniforms} vertexShader={FOAM_VS} fragmentShader={FOAM_FS} transparent depthWrite={false} fog={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

const PLANS: Record<6 | 9 | 12, Plan> = {
  6: { inset: 0.16, bow: 0.5, stern: 0.05 },
  9: { inset: 0.24, bow: 1.05, stern: 0.3 },
  12: { inset: 0.32, bow: 1.6, stern: 0.55 },
};
const WALL_H = 0.5;

const LABEL: Record<6 | 9 | 12, [short: string, long: string]> = {
  12: ["Cubierta 12", "Cubierta 12 · Piscina y solárium"],
  9: ["Cubierta 9", "Cubierta 9 · Suites con balcón"],
  6: ["Cubierta 6", "Cubierta 6 · Restaurantes y teatro"],
};
/** Etiquetas repartidas a lo largo de la eslora para que nunca se monten entre sí. */
const LABEL_X: Record<6 | 9 | 12, number> = { 12: -1.4, 9: 1.6, 6: 4.2 };
const LABEL_Y: Record<6 | 9 | 12, number> = { 12: 0.78, 9: 0.72, 6: 0.66 };
/** Con las cubiertas separadas, la etiqueta de la 9 se va hacia proa y sube: deja libres las categorías de cabina. */
const LABEL9_OPEN: [x: number, y: number] = [2.3, 0.98];

/* ---------- mobiliario (instancias estables) ---------- */
const row = (n: number, x0: number, dx: number, f: (x: number, i: number) => Clone[]): Clone[] => Array.from({ length: n }, (_, i) => f(x0 + i * dx, i)).flat();

const B6 = B / 2 - PLANS[6].inset;
const B9 = B / 2 - PLANS[9].inset;
const B12 = B / 2 - PLANS[12].inset;

const TABLES_MAIN: Clone[] = row(6, -5.05, 0.42, (x) => [-0.42, 0, 0.42].map((z): Clone => ({ p: [x, 0.14, z] })));
const TABLES_SPEC: Clone[] = row(5, -1.95, 0.5, (x) => [-0.36, 0.36].map((z): Clone => ({ p: [x, 0.14, z] })));
/** Casco del bote: cápsula tendida a lo largo de la eslora. */
const BOAT_GEO = (() => {
  const g = new THREE.CapsuleGeometry(0.075, 0.46, 6, 12);
  g.rotateZ(Math.PI / 2);
  return g;
})();

/* Botes salvavidas colgados de sus pescantes sobre el paseo de la cubierta 6. */
const BOAT_Z = B6 + 0.15;
const LIFEBOATS: Clone[] = row(7, -4.7, 0.98, (x) => [-1, 1].map((sg): Clone => ({ p: [x, 0.2, sg * BOAT_Z] })));
const BOAT_TOPS: Clone[] = LIFEBOATS.map((c) => ({ p: [c.p[0], 0.275, c.p[2]] }));
const DAVITS: Clone[] = LIFEBOATS.flatMap((c) => [-0.3, 0.3].map((dx): Clone => ({ p: [c.p[0] + dx, 0.36, c.p[2] - Math.sign(c.p[2]) * 0.06] })));

/** Puntos del contorno de una planta con su orientación: montantes de ventanal y separadores de balcón. */
function along(pl: Plan, n: number, y: number, skipStern = true): Clone[] {
  const pts = plan(pl).getSpacedPoints(n).slice(0, n),
    x0 = -L / 2 + pl.inset + pl.stern;
  return pts.flatMap((v, i): Clone[] => {
    if (skipStern && v.x < x0 + 0.04) return [];
    const a = pts[(i - 1 + n) % n],
      b = pts[(i + 1) % n];
    return [{ p: [v.x, y, -v.y], ry: Math.atan2(b.y - a.y, b.x - a.x) }];
  });
}

/* Ventanas del casco: montantes blancos que parten las dos franjas de vidrio en ventanas. */
const HULL_WIN: [number, number][] = [
  [0.4, 0.47],
  [0.59, 0.66],
];
const HULL_MULLIONS: Clone[] = HULL_WIN.flatMap(([y0, y1]) => {
  const y = (y0 + y1) / 2,
    z = hullHalf(y) * 1.014 + 0.004;
  return row(40, -4.45, 0.15, (x) => [-1, 1].map((sg): Clone => ({ p: [x, y, sg * z] })));
});

const CAB_X0 = -4.85;
const CAB_DX = 0.5;
const cabRow = (from: number, to: number): Clone[] => row(to - from, CAB_X0 + from * CAB_DX, CAB_DX, (x) => [-1, 1].map((sg): Clone => ({ p: [x, 0.19, sg * (B9 - 0.26)] })));
const CAB_VISTA = cabRow(0, 6);
const CAB_BALCON = cabRow(6, 13);
const CAB_INTERIOR: Clone[] = row(11, CAB_X0 + 0.5, CAB_DX, (x) => [{ p: [x, 0.19, 0] }]);
/* Cubierta 9: dos filas de balcones (losa, baranda de vidrio y separadores) alrededor de toda la cubierta. */
const TIERS = [0.05, 0.28];
const BALC_OUT = 0.11;
const DIVIDERS: Clone[] = TIERS.flatMap((y) => along(grow(PLANS[9], -BALC_OUT / 2), 150, y + 0.1));
/* Cubierta 6: montantes de los ventanales de restaurantes y teatro. */
const MULLIONS_6: Clone[] = along(grow(PLANS[6], -0.008), 120, 0.26);

/** Postes de barandal a lo largo del borde de una cubierta abierta. */
const railPosts = (pl: Plan, n: number, y: number): Clone[] =>
  plan(pl)
    .getSpacedPoints(n)
    .slice(0, n)
    .map((v): Clone => ({ p: [v.x, y, -v.y] }));
const POSTS_12 = railPosts(grow(PLANS[12], 0.03), 84, 0.13);

const LOUNGERS: Clone[] = row(8, -1.75, 0.3, (x) => [-1, 1].map((sg): Clone => ({ p: [x, 0.1, sg * (B12 - 0.16)] })));
const UMBRELLAS: Clone[] = row(4, -1.6, 0.62, (x) => [-1, 1].map((sg): Clone => ({ p: [x, 0.3, sg * (B12 - 0.17)] })));
const UMBRELLA_POLES: Clone[] = UMBRELLAS.map((c) => ({ p: [c.p[0], 0.18, c.p[2]] }));
const CABANAS: Clone[] = [-0.42, 0, 0.42].map((z): Clone => ({ p: [1.25, 0.2, z] }));

/* ---------- cubierta ---------- */
interface ShellProps {
  id: 6 | 9 | 12;
  selected: boolean;
  /** Cubierta abierta (sin muro alto ni tapa). */
  open?: boolean;
  onPick: () => void;
  children: ReactNode;
}

/** Piso, muro perimetral con ventanal corrido y cornisa de una cubierta. */
function DeckShell({ id, selected, open, onPick, children }: ShellProps) {
  const pl = PLANS[id];
  const geo = useMemo(() => {
    const h = open ? 0.14 : WALL_H;
    return {
      floor: extrudeUp(plan(pl), 0.06),
      wall: extrudeUp(plan(pl, grow(pl, 0.07)), h),
      glass: extrudeUp(plan(grow(pl, -0.006), grow(pl, 0.02)), open ? 0.1 : 0.15),
      lip: extrudeUp(plan(grow(pl, -0.03), grow(pl, 0.42, 1.7)), 0.035),
      rail: extrudeUp(plan(grow(pl, 0.012), grow(pl, 0.042)), 0.022),
      // Balcones: losa que vuela hacia fuera y baranda de vidrio en su borde.
      ledge: extrudeUp(plan(grow(pl, -BALC_OUT), pl), 0.018),
      brail: extrudeUp(plan(grow(pl, -BALC_OUT), grow(pl, -BALC_OUT + 0.012)), 0.1),
    };
  }, [pl, open]);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const glassY = open ? [0.05] : id === 9 ? TIERS.map((y) => y + 0.035) : [0.09, 0.31];
  return (
    <group {...pickProps(onPick)}>
      <mesh geometry={geo.floor} receiveShadow castShadow>
        <Matte color={open ? C.teak : C.stone} />
      </mesh>
      <mesh geometry={geo.wall} castShadow receiveShadow>
        <Matte color={selected ? C.pickTint : C.white} />
        {selected && <Edges threshold={35} color={C.pick} lineWidth={2.2} />}
      </mesh>
      {glassY.map((y) => (
        <mesh key={y} geometry={geo.glass} position={[0, y, 0]}>
          {open ? <meshPhysicalMaterial color="#D5E4E7" roughness={0.05} metalness={0.1} clearcoat={1} transparent opacity={0.4} /> : <GlowMaterial color={id === 6 ? "#7F99A3" : C.glass} />}
        </mesh>
      ))}
      {id === 9 &&
        TIERS.map((y) => (
          <group key={y} position={[0, y, 0]}>
            <mesh geometry={geo.ledge} castShadow receiveShadow>
              <Matte color={C.white} />
            </mesh>
            <mesh geometry={geo.brail} position={[0, 0.018, 0]}>
              <GlowMaterial color="#BFD6DB" max={1.2} roughness={0.08} transparent opacity={0.55} />
            </mesh>
          </group>
        ))}
      {id === 9 && (
        <Clones items={DIVIDERS}>
          <boxGeometry args={[0.012, 0.2, BALC_OUT]} />
          <Matte color={C.white} />
        </Clones>
      )}
      {id === 6 && (
        <Clones items={MULLIONS_6}>
          <boxGeometry args={[0.022, 0.4, 0.02]} />
          <Matte color={C.white} />
        </Clones>
      )}
      {!open && (
        <mesh geometry={geo.lip} position={[0, WALL_H, 0]} castShadow receiveShadow>
          <Matte color={selected ? C.pickTint : C.white} />
        </mesh>
      )}
      {open && (
        <>
          <mesh geometry={geo.rail} position={[0, 0.2, 0]} castShadow>
            <Metal />
          </mesh>
          <Clones items={POSTS_12}>
            <cylinderGeometry args={[0.008, 0.008, 0.14, 6]} />
            <Metal />
          </Clones>
        </>
      )}
      {children}
    </group>
  );
}

interface Props {
  deck: DeckId;
  cabin: CabinKey;
  addons: Addons;
  /** Todas las cubiertas separadas (control manual). */
  exploded: boolean;
  /** Cubierta en inspección con el barco armado: solo suben las que la tapan y las demás se atenúan. */
  reveal: DeckId | null;
  pickDeck: (dk: Deck) => void;
  pickCabin: (k: CabinKey) => void;
}

/** Punto de cada categoría sobre su grupo de cabinas (cubierta 9), repartidos para no montarse. */
const CAB_SPOT: Record<CabinKey, [number, number, number]> = {
  vista: [-4.2, 0.42, B9 - 0.26],
  interior: [-2.5, 0.9, 0],
  balcon: [-0.7, 0.42, B9 - 0.26],
};

const deckById = (id: DeckId): Deck => DECKS.find((d) => d.id === id) ?? DECKS[0];
const IDS = [6, 9, 12] as const;

/** Marco de la piscina: rectángulo con hueco (planta XY extruida hacia arriba). */
const POOL = (() => {
  const s = new THREE.Shape();
  s.moveTo(-1.2, -0.43).lineTo(1.2, -0.43).lineTo(1.2, 0.43).lineTo(-1.2, 0.43).closePath();
  const h = new THREE.Path();
  h.moveTo(-1.12, -0.35).lineTo(1.12, -0.35).lineTo(1.12, 0.35).lineTo(-1.12, 0.35).closePath();
  s.holes.push(h);
  return { rim: extrudeUp(s, 0.06) };
})();

/** Atenúa (o restaura) todos los materiales de una cubierta. Guarda los valores originales en `userData`. */
function fade(g: THREE.Object3D, f: number) {
  g.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!m || Array.isArray(m)) return;
    // Una cubierta atenuada no proyecta sombra sobre la que se inspecciona.
    const ou = o.userData as { c0?: boolean };
    if (ou.c0 === undefined) ou.c0 = o.castShadow;
    o.castShadow = ou.c0 && f > 0.9;
    const u = m.userData as { o0?: number; t0?: boolean; d0?: boolean };
    if (u.o0 === undefined) {
      u.o0 = m.opacity;
      u.t0 = m.transparent;
      u.d0 = m.depthWrite;
    }
    if (f > 0.995) {
      m.opacity = u.o0;
      m.transparent = !!u.t0;
      m.depthWrite = u.d0 !== false;
    } else {
      m.transparent = true;
      m.opacity = u.o0 * f;
      m.depthWrite = false;
    }
  });
}

/** Opacidad de las cubiertas que no se están inspeccionando. */
// Sin atenuar: volver transparentes cubiertas enteras hacía parpadear la maqueta al cambiar de opción.
const DIM = 1;
/** Espera entre la etiqueta de la cubierta y las categorías de cabina. */
const CATS_MS = 900;

export default function CruiseScene3D({ deck, cabin, addons, exploded, reveal, pickDeck, pickCabin }: Props) {
  const groups = useRef<Record<number, THREE.Group | null>>({});
  const dim = useRef<Record<number, number>>({ 6: 1, 9: 1, 12: 1 });
  const hull = useMemo(() => {
    // Ventanas del casco: una franja del propio casco apenas inflada hacia fuera.
    const win = ([y0, y1]: [number, number]) => {
      const g = hullGeo(y0, y1);
      g.scale(1.002, 1, 1.014);
      return g;
    };
    const top: Plan = { inset: 0, bow: 0, stern: 0 };
    return {
      low: hullGeo(HULL_Y0, 0.08),
      stripe: hullGeo(0.08, 0.16),
      high: hullGeo(0.16, HULL_Y1),
      win1: win(HULL_WIN[0]),
      win2: win(HULL_WIN[1]),
      // Cubierta de proa en teca y amura (borda) alrededor de todo el casco.
      foredeck: extrudeUp(plan(grow(top, 0.05, 0.1)), 0.012),
      bulwark: extrudeUp(plan(top, grow(top, 0.045, 0.09)), 0.1),
      cap: extrudeUp(plan(grow(top, -0.012), grow(top, 0.055, 0.1)), 0.014),
    };
  }, []);
  useEffect(() => () => Object.values(hull).forEach((g) => g.dispose()), [hull]);
  // El barco armado no destaca nada; al inspeccionar o separar, la cubierta elegida se resalta.
  const openView = exploded || reveal !== null;
  const lit = (id: DeckId) => openView && deck === id;
  useFrame((_, dt) => {
    const still = reducedMotion(),
      k = still ? 1 : 1 - Math.exp(-Math.min(Math.max(dt, 0), 0.1) * 4.2);
    IDS.forEach((id) => {
      const g = groups.current[id];
      if (!g) return;
      g.position.y += (deckY(id, exploded, reveal) - g.position.y) * k;
      const to = !exploded && reveal !== null && reveal !== 0 && reveal !== id ? DIM : 1,
        cur = dim.current[id];
      if (Math.abs(to - cur) < 0.002) return;
      const next = Math.abs(to - cur) < 0.01 ? to : cur + (to - cur) * (still ? 1 : 1 - Math.exp(-Math.min(Math.max(dt, 0), 0.1) * 5));
      dim.current[id] = next;
      fade(g, next);
    });
  });
  // Primero la etiqueta de la cubierta; las categorías de cabina aparecen un momento después.
  const catsFor = (exploded || reveal === 9) && deck === 9 ? (exploded ? "x" : "r") : "";
  const [cats, setCats] = useState("");
  useEffect(() => {
    if (!catsFor) return;
    const t = window.setTimeout(() => setCats(catsFor), reducedMotion() ? 0 : CATS_MS);
    return () => {
      window.clearTimeout(t);
      setCats("");
    };
  }, [catsFor]);
  const showCats = !!catsFor && cats === catsFor;
  // Cabina elegida en turquesa; las demás se encienden en tono cálido al anochecer.
  const cabMat = (k: CabinKey) => (cabin === k ? <meshPhysicalMaterial color="#35A596" roughness={0.45} clearcoat={0.5} emissive={C.pick} emissiveIntensity={0.6} /> : <GlowMaterial color={C.white} glow={C.warm} max={0.9} roughness={0.55} metalness={0} />);
  const spot = (id: 6 | 9 | 12) => {
    // Al inspeccionar una cubierta solo queda su etiqueta: las demás estorban.
    if (!exploded && reveal !== null && reveal !== 0 && reveal !== id) return null;
    const up = id === 9 && openView;
    return (
      <Hotspot position={[up ? LABEL9_OPEN[0] : LABEL_X[id], up ? LABEL9_OPEN[1] : LABEL_Y[id], id === 6 ? 0.3 : B / 2 - 0.2]} on={lit(id)} onPick={() => pickDeck(deckById(id))} label={LABEL[id][1]} drop={(up ? LABEL9_OPEN[1] : LABEL_Y[id]) - 0.2}>
        {LABEL[id][0]}
      </Hotspot>
    );
  };
  return (
    <group>
      {/* Casco */}
      <group {...pickProps(() => pickDeck(deckById(0)))}>
        <mesh geometry={hull.low} castShadow>
          <Paint color="#1E2A38" roughness={0.38} />
        </mesh>
        <mesh geometry={hull.stripe} castShadow>
          <Paint color="#2F6F8F" roughness={0.3} />
        </mesh>
        <mesh geometry={hull.high} castShadow receiveShadow>
          <Paint color="#F7F6F2" />
          {deck === 0 && <Edges threshold={35} color={C.pick} lineWidth={1.6} />}
        </mesh>
        <mesh geometry={hull.win1}>
          <GlowMaterial color="#44535E" max={1.8} roughness={0.08} />
        </mesh>
        <mesh geometry={hull.win2}>
          <GlowMaterial color="#44535E" max={2.2} roughness={0.08} />
        </mesh>
        <Clones items={HULL_MULLIONS}>
          <boxGeometry args={[0.05, 0.085, 0.012]} />
          <Paint color="#F7F6F2" />
        </Clones>
        {/* Proa: cubierta de teca, amura con tapa, helipuerto, molinetes y mástil */}
        <mesh geometry={hull.foredeck} position={[0, HULL_Y1, 0]} receiveShadow>
          <Matte color={C.teak} />
        </mesh>
        <mesh geometry={hull.bulwark} position={[0, HULL_Y1, 0]} castShadow receiveShadow>
          <Paint color="#F7F6F2" />
        </mesh>
        <mesh geometry={hull.cap} position={[0, HULL_Y1 + 0.1, 0]}>
          <Matte color={C.teak} roughness={0.5} />
        </mesh>
        <mesh position={[4.55, HULL_Y1 + 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[0.4, 0.4, 0.016, 40]} />
          <Matte color="#4E6A66" />
        </mesh>
        <mesh position={[4.55, HULL_Y1 + 0.03, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.27, 0.31, 40]} />
          <Matte color={C.white} />
        </mesh>
        {[-0.2, 0.2].map((z) => (
          <mesh key={z} position={[5.2, HULL_Y1 + 0.06, z]} rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.16, 14]} />
            <Metal color="#9AA3AA" />
          </mesh>
        ))}
        <mesh position={[5.5, HULL_Y1 + 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.02, 0.46, 8]} />
          <Metal />
        </mesh>
      </group>
      <Foam />

      {/* Cubierta 6 · restaurantes y teatro */}
      <group
        ref={(g) => {
          groups.current[6] = g;
        }}
        position={[0, deckY(6, exploded, reveal), 0]}
      >
        <DeckShell id={6} selected={lit(6)} onPick={() => pickDeck(deckById(6))}>
          <mesh position={[-4.0, 0.075, 0]} receiveShadow>
            <boxGeometry args={[2.7, 0.03, 1.5]} />
            <Matte color="#D9CFBD" />
          </mesh>
          <Clones items={TABLES_MAIN}>
            <cylinderGeometry args={[0.1, 0.1, 0.16, 14]} />
            <Matte color={C.white} />
          </Clones>
          <mesh position={[-0.95, 0.08, 0]} receiveShadow>
            <boxGeometry args={[2.7, 0.04, 1.42]} />
            <meshStandardMaterial color={addons.cena ? "#A9C4F2" : "#CFC6B6"} roughness={0.8} emissive={C.pick} emissiveIntensity={addons.cena ? 0.3 : 0} />
          </mesh>
          <Clones items={TABLES_SPEC}>
            <boxGeometry args={[0.2, 0.16, 0.2]} />
            <Matte color={C.white} />
          </Clones>
          <mesh position={[-2.42, 0.22, 0]} castShadow>
            <boxGeometry args={[0.06, 0.34, 1.5]} />
            <Matte color={C.white} />
          </mesh>
          <mesh position={[1.75, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.72, 0.72, 0.3, 40]} />
            <Matte color="#CDBFAE" />
          </mesh>
          <mesh position={[1.75, 0.36, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.03, 40]} />
            <GlowMaterial color="#B9A994" max={1.1} roughness={0.6} />
          </mesh>
          <mesh position={[2.2, 0.4, 0]} castShadow>
            <boxGeometry args={[0.16, 0.12, 0.7]} />
            <Matte color={C.charcoal} />
          </mesh>
          <Clones items={LIFEBOATS}>
            <primitive object={BOAT_GEO} attach="geometry" />
            <Paint color="#E07A1F" roughness={0.4} />
          </Clones>
          <Clones items={BOAT_TOPS}>
            <boxGeometry args={[0.44, 0.07, 0.13]} />
            <Paint color="#F7F6F2" />
          </Clones>
          <Clones items={DAVITS}>
            <boxGeometry args={[0.022, 0.2, 0.16]} />
            <Metal color="#E3E6E8" roughness={0.4} />
          </Clones>
          <NightLight position={[-1, 0.5, 0]} max={3} distance={5} />
          {spot(6)}
        </DeckShell>
      </group>

      {/* Cubierta 9 · suites con balcón y cabinas */}
      <group
        ref={(g) => {
          groups.current[9] = g;
        }}
        position={[0, deckY(9, exploded, reveal), 0]}
      >
        <DeckShell id={9} selected={lit(9)} onPick={() => pickDeck(deckById(9))}>
          <Clones items={CAB_VISTA}>
            <boxGeometry args={[0.44, 0.26, 0.36]} />
            {cabMat("vista")}
          </Clones>
          <Clones items={CAB_BALCON}>
            <boxGeometry args={[0.44, 0.26, 0.36]} />
            {cabMat("balcon")}
          </Clones>
          <Clones items={CAB_INTERIOR}>
            <boxGeometry args={[0.44, 0.26, 0.42]} />
            {cabMat("interior")}
          </Clones>
          {/* Zona de la categoría elegida, por fuera: ventanas panorámicas o balcones privados. */}
          {openView &&
            cabin !== "interior" &&
            [-1, 1].map((sg) =>
              cabin === "vista" ? (
                <mesh key={sg} position={[-3.6, TIERS[1] + 0.11, sg * (B9 + 0.012)]}>
                  <boxGeometry args={[3, 0.15, 0.014]} />
                  <meshPhysicalMaterial color={C.pickTint} roughness={0.15} clearcoat={0.8} emissive={C.pick} emissiveIntensity={0.7} />
                </mesh>
              ) : (
                <mesh key={sg} position={[-0.6, TIERS[1] + 0.024, sg * (B9 + BALC_OUT / 2)]}>
                  <boxGeometry args={[2.95, 0.014, BALC_OUT - 0.016]} />
                  <meshPhysicalMaterial color={C.pickTint} roughness={0.4} clearcoat={0.5} emissive={C.pick} emissiveIntensity={0.7} />
                </mesh>
              ),
            )}
          <mesh position={[2.35, 0.2, 0]} castShadow>
            <boxGeometry args={[1.1, 0.3, 1.0]} />
            <Matte color={C.stone} />
          </mesh>
          <NightLight position={[-1.5, 0.5, 0]} max={3} distance={5} />
          {spot(9)}
          {/* Con la cubierta 9 abierta, cada categoría disponible es un punto explorable. */}
          {showCats &&
            cabinsOnDeck(deck).map(([k, l]) => (
              <Hotspot key={k} position={CAB_SPOT[k]} drop={CAB_SPOT[k][1] - 0.14} on={cabin === k} onPick={() => pickCabin(k)} label={"Cabina " + l}>
                {l.replace("Suite con balcón", "Balcón")}
              </Hotspot>
            ))}
        </DeckShell>
      </group>

      {/* Cubierta 12 · piscina y solárium */}
      <group
        ref={(g) => {
          groups.current[12] = g;
        }}
        position={[0, deckY(12, exploded, reveal), 0]}
      >
        <DeckShell id={12} open selected={lit(12)} onPick={() => pickDeck(deckById(12))}>
          {/* Piscina hundida: marco de piedra, vaso profundo y lámina de agua bajo el borde */}
          <mesh geometry={POOL.rim} position={[-0.55, 0.06, 0]} castShadow receiveShadow>
            <Matte color={C.white} />
          </mesh>
          <mesh position={[-0.55, 0.075, 0]}>
            <boxGeometry args={[2.24, 0.02, 0.7]} />
            <meshStandardMaterial color="#2C7F8C" roughness={0.4} />
          </mesh>
          <mesh position={[-0.55, 0.112, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[2.24, 0.7]} />
            <GlowMaterial color={C.pool} glow={C.poolGlow} base={0.12} max={1.6} roughness={0.02} metalness={0.1} transparent opacity={0.82} />
          </mesh>
          {[-2.05, 0.78].map((x) => (
            <group key={x} position={[x, 0.06, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.2, 0.2, 0.08, 28]} />
                <Matte color={C.white} />
              </mesh>
              <mesh position={[0, 0.035, 0]}>
                <cylinderGeometry args={[0.16, 0.16, 0.012, 28]} />
                <GlowMaterial color={C.pool} glow={C.poolGlow} base={0.1} max={1.4} roughness={0.02} />
              </mesh>
            </group>
          ))}
          <Clones items={LOUNGERS}>
            <boxGeometry args={[0.22, 0.05, 0.1]} />
            <Matte color={C.white} />
          </Clones>
          <Clones items={UMBRELLAS}>
            <coneGeometry args={[0.13, 0.07, 10]} />
            <Matte color="#F1E2C4" />
          </Clones>
          <Clones items={UMBRELLA_POLES}>
            <cylinderGeometry args={[0.006, 0.006, 0.22, 6]} />
            <Metal />
          </Clones>
          <Clones items={CABANAS}>
            <boxGeometry args={[0.36, 0.28, 0.34]} />
            <meshStandardMaterial color={addons.cabana ? "#A9C4F2" : C.stone} roughness={0.75} emissive={C.pick} emissiveIntensity={addons.cabana ? 0.3 : 0} />
          </Clones>
          <mesh position={[1.25, 0.36, 0]} castShadow>
            <boxGeometry args={[0.46, 0.03, 1.34]} />
            <Matte color={C.white} />
          </mesh>
          {/* Chimenea */}
          <group position={[-3.4, 0.06, 0]} rotation={[0, 0, 0.1]} scale={[1.25, 1, 0.72]}>
            <mesh position={[0, 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.42, 1, 28]} />
              <Paint color="#1E2A38" />
            </mesh>
            <mesh position={[0, 0.62, 0]}>
              <cylinderGeometry args={[0.337, 0.365, 0.14, 28]} />
              <Matte color={C.white} />
            </mesh>
          </group>
          <mesh position={[-4.35, 0.2, 0]} castShadow>
            <boxGeometry args={[0.9, 0.28, 0.9]} />
            <Matte color={C.white} />
          </mesh>
          {/* Puente de mando */}
          <mesh position={[2.3, 0.22, 0]} castShadow>
            <boxGeometry args={[0.9, 0.32, 1.05]} />
            <Matte color={C.white} />
          </mesh>
          <mesh position={[2.36, 0.26, 0]}>
            <boxGeometry args={[0.82, 0.12, 1.07]} />
            <GlowMaterial max={2} />
          </mesh>
          <mesh position={[2.1, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.03, 0.75, 8]} />
            <Metal />
          </mesh>
          {/* Radares y domo de comunicaciones */}
          <mesh position={[2.1, 0.92, 0]}>
            <boxGeometry args={[0.03, 0.02, 0.42]} />
            <Metal />
          </mesh>
          {[-0.3, 0.3].map((z) => (
            <mesh key={z} position={[2.55, 0.47, z]} castShadow>
              <sphereGeometry args={[0.09, 18, 12]} />
              <Paint color="#F7F6F2" />
            </mesh>
          ))}
          <NightLight position={[-0.55, 0.6, 0]} color={C.poolGlow} max={4} distance={4.5} />
          {spot(12)}
        </DeckShell>
      </group>
    </group>
  );
}
