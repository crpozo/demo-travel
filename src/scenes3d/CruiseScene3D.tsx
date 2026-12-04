/* Crucero Caribe: casco esculpido y tres cubiertas arquitectónicas separables en el eje Y. */
import { useMemo, useRef, type ReactNode } from "react";
import { Edges } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { reducedMotion } from "@/lib/format";
import { DECKS, cabinsOnDeck, type Addons, type CabinKey, type Deck, type DeckId } from "@/views/explore3d/data";
import { C, Clones, GlowMaterial, Hotspot, Matte, Metal, NightLight, Paint, extrudeUp, pickProps, type Clone } from "./kit";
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
const LABEL_Y: Record<6 | 9 | 12, number> = { 12: 0.78, 9: 0.66, 6: 0.62 };
/** Con las cubiertas separadas, la etiqueta de la 9 se va hacia proa y sube: deja libres las categorías de cabina. */
const LABEL9_OPEN: [x: number, y: number] = [2.3, 0.98];

/* ---------- mobiliario (instancias estables) ---------- */
const row = (n: number, x0: number, dx: number, f: (x: number, i: number) => Clone[]): Clone[] => Array.from({ length: n }, (_, i) => f(x0 + i * dx, i)).flat();

const B6 = B / 2 - PLANS[6].inset;
const B9 = B / 2 - PLANS[9].inset;
const B12 = B / 2 - PLANS[12].inset;

const TABLES_MAIN: Clone[] = row(6, -5.05, 0.42, (x) => [-0.42, 0, 0.42].map((z): Clone => ({ p: [x, 0.14, z] })));
const TABLES_SPEC: Clone[] = row(5, -1.95, 0.5, (x) => [-0.36, 0.36].map((z): Clone => ({ p: [x, 0.14, z] })));
const LIFEBOATS: Clone[] = row(6, -4.6, 1.15, (x) => [-1, 1].map((sg): Clone => ({ p: [x, 0.3, sg * (B6 + 0.13)] })));

const CAB_X0 = -4.85;
const CAB_DX = 0.5;
const cabRow = (from: number, to: number): Clone[] => row(to - from, CAB_X0 + from * CAB_DX, CAB_DX, (x) => [-1, 1].map((sg): Clone => ({ p: [x, 0.19, sg * (B9 - 0.26)] })));
const CAB_VISTA = cabRow(0, 6);
const CAB_BALCON = cabRow(6, 13);
const CAB_INTERIOR: Clone[] = row(11, CAB_X0 + 0.5, CAB_DX, (x) => [{ p: [x, 0.19, 0] }]);
const BALCONIES: Clone[] = row(7, CAB_X0 + 6 * CAB_DX, CAB_DX, (x) => [-1, 1].map((sg): Clone => ({ p: [x, 0.05, sg * (B9 + 0.11)] })));
const BALCONY_RAILS: Clone[] = BALCONIES.map((c) => ({ p: [c.p[0], 0.14, c.p[2] + Math.sign(c.p[2]) * 0.1] }));

/** Postes de barandal a lo largo del borde de una cubierta abierta. */
const railPosts = (pl: Plan, n: number, y: number): Clone[] =>
  plan(pl)
    .getSpacedPoints(n)
    .slice(0, n)
    .map((v): Clone => ({ p: [v.x, y, -v.y] }));
const POSTS_12 = railPosts(grow(PLANS[12], 0.03), 84, 0.13);

const LOUNGERS: Clone[] = row(8, -1.75, 0.3, (x) => [-1, 1].map((sg): Clone => ({ p: [x, 0.1, sg * (B12 - 0.16)] })));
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
      glass: extrudeUp(plan(grow(pl, -0.006), grow(pl, 0.02)), open ? 0.1 : 0.17),
      lip: extrudeUp(plan(pl, grow(pl, 0.42, 1.7)), 0.035),
      rail: extrudeUp(plan(grow(pl, 0.012), grow(pl, 0.042)), 0.022),
    };
  }, [pl, open]);
  return (
    <group {...pickProps(onPick)}>
      <mesh geometry={geo.floor} receiveShadow castShadow>
        <Matte color={open ? C.teak : C.stone} />
      </mesh>
      <mesh geometry={geo.wall} castShadow receiveShadow>
        <Matte color={selected ? C.pickTint : C.white} />
        {selected && <Edges threshold={35} color={C.pick} lineWidth={2.2} />}
      </mesh>
      <mesh geometry={geo.glass} position={[0, open ? 0.05 : 0.2, 0]}>
        {open ? <meshPhysicalMaterial color="#D5E4E7" roughness={0.05} metalness={0.1} clearcoat={1} transparent opacity={0.4} /> : <GlowMaterial />}
      </mesh>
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
  exploded: boolean;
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

export default function CruiseScene3D({ deck, cabin, addons, exploded, pickDeck, pickCabin }: Props) {
  const groups = useRef<Record<number, THREE.Group | null>>({});
  const hull = useMemo(() => {
    // Ventanas del casco: una franja del propio casco apenas inflada hacia fuera.
    const win = (y0: number, y1: number) => {
      const g = hullGeo(y0, y1);
      g.scale(1.002, 1, 1.014);
      return g;
    };
    return { low: hullGeo(HULL_Y0, 0.08), stripe: hullGeo(0.08, 0.16), high: hullGeo(0.16, HULL_Y1), win1: win(0.4, 0.46), win2: win(0.6, 0.66) };
  }, []);
  useFrame((_, dt) => {
    const k = reducedMotion() ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 4.2);
    IDS.forEach((id) => {
      const g = groups.current[id];
      if (g) g.position.y += (deckY(id, exploded) - g.position.y) * k;
    });
  });
  const cabColor = (k: CabinKey) => (cabin === k ? "#A9C4F2" : C.white);
  // Cabina elegida en azul; las demás se encienden en tono cálido al anochecer.
  const cabMat = (k: CabinKey) => (cabin === k ? <meshPhysicalMaterial color={cabColor(k)} roughness={0.5} clearcoat={0.4} emissive={C.pick} emissiveIntensity={0.32} /> : <GlowMaterial color={C.white} glow={C.warm} max={0.9} roughness={0.55} metalness={0} />);
  const spot = (id: 6 | 9 | 12) => (
    <Hotspot position={[id === 9 && exploded ? LABEL9_OPEN[0] : LABEL_X[id], id === 9 && exploded ? LABEL9_OPEN[1] : LABEL_Y[id], id === 6 ? 0.3 : B / 2 - 0.2]} on={deck === id} onPick={() => pickDeck(deckById(id))} label={LABEL[id][1]}>
      {/* Con las categorías de cabina a la vista, la cubierta 9 se nombra en corto: primero la cubierta, luego las cabinas. */}
      {LABEL[id][exploded && !(id === 9 && deck === 9) ? 1 : 0]}
    </Hotspot>
  );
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
          <GlowMaterial color="#5C6B75" max={1.8} roughness={0.08} />
        </mesh>
        <mesh geometry={hull.win2}>
          <GlowMaterial color="#5C6B75" max={2.2} roughness={0.08} />
        </mesh>
      </group>

      {/* Cubierta 6 · restaurantes y teatro */}
      <group
        ref={(g) => {
          groups.current[6] = g;
        }}
        position={[0, deckY(6, false), 0]}
      >
        <DeckShell id={6} selected={deck === 6} onPick={() => pickDeck(deckById(6))}>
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
            <capsuleGeometry args={[0.085, 0.5, 6, 12]} />
            <Paint color="#D9822B" roughness={0.4} />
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
        position={[0, deckY(9, false), 0]}
      >
        <DeckShell id={9} selected={deck === 9} onPick={() => pickDeck(deckById(9))}>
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
          <Clones items={BALCONIES}>
            <boxGeometry args={[0.46, 0.035, 0.22]} />
            <Matte color={C.white} />
          </Clones>
          <Clones items={BALCONY_RAILS}>
            <boxGeometry args={[0.46, 0.15, 0.014]} />
            <GlowMaterial color="#C9DADD" max={1.6} roughness={0.1} transparent opacity={0.7} />
          </Clones>
          <mesh position={[2.35, 0.2, 0]} castShadow>
            <boxGeometry args={[1.1, 0.3, 1.0]} />
            <Matte color={C.stone} />
          </mesh>
          <NightLight position={[-1.5, 0.5, 0]} max={3} distance={5} />
          {spot(9)}
          {/* Con la cubierta 9 abierta, cada categoría disponible es un punto explorable. */}
          {exploded &&
            cabinsOnDeck(deck).map(([k, l]) => (
              <Hotspot key={k} position={CAB_SPOT[k]} on={cabin === k} onPick={() => pickCabin(k)} label={"Cabina " + l}>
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
        position={[0, deckY(12, false), 0]}
      >
        <DeckShell id={12} open selected={deck === 12} onPick={() => pickDeck(deckById(12))}>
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
          <NightLight position={[-0.55, 0.6, 0]} color={C.poolGlow} max={4} distance={4.5} />
          {spot(12)}
        </DeckShell>
      </group>
    </group>
  );
}
