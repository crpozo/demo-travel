/* Resort & Suite: maqueta frente al mar con villas, piscina infinita, club de playa y edificio boutique. */
import { useContext, useEffect, useMemo, useRef, type ComponentRef } from "react";
import { Edges, MeshReflectorMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ZONES, type Zone, type ZoneId } from "@/views/explore3d/data";
import { AtmosCtx, C, Clones, GlowMaterial, Hotspot, Matte, Metal, NightLight, Paint, noise2, pickProps, shoreField, smooth, useShore, type Clone, type ShoreField } from "./kit";
import type { Vec3 } from "./poses";

/** Altura del terreno: meseta ajardinada, playa en pendiente y caída suave al mar. */
function groundY(x: number, z: number): number {
  let h: number;
  if (z < 1.4) h = 0.42;
  else if (z < 4.6) h = 0.42 - smooth(1.4, 4.6, z) * 0.5;
  else h = -0.08 - smooth(4.6, 7.5, z) * 0.6;
  const mask = (1 - smooth(10, 13, Math.abs(x))) * (1 - smooth(8.5, 11.5, -z));
  return -0.7 + (h + 0.7) * mask;
}

const SAND = new THREE.Color(C.sand),
  WET = new THREE.Color("#CFC4A8"),
  GARDEN = new THREE.Color("#CBCDB6"),
  LAWN = new THREE.Color("#9DB183");

function groundGeo(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(30, 24, 90, 72);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, -2);
  const pos = g.attributes.position as THREE.BufferAttribute,
    col = new Float32Array(pos.count * 3),
    c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = groundY(x, z);
    pos.setY(i, y);
    // Césped detrás de las villas y alrededor del edificio; arena clara hacia la playa.
    c.copy(LAWN).offsetHSL(0, 0, (noise2(x * 1.7, z * 1.7) - 0.5) * 0.07);
    c.lerp(GARDEN, smooth(-1.6, -0.5, z)).lerp(SAND, smooth(0.6, 1.5, z));
    c.lerp(WET, smooth(0.12, -0.05, y));
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/* ---------- palmera estilizada: tronco curvo + 7 hojas arqueadas ---------- */
function palmGeos(): { trunk: THREE.BufferGeometry; fronds: THREE.BufferGeometry } {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, 0.6, 0), new THREE.Vector3(0.22, 1.25, 0));
  const trunk = new THREE.TubeGeometry(curve, 12, 0.045, 7, false);
  const top = curve.getPoint(1);
  const leaves: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const g = new THREE.PlaneGeometry(0.72, 0.16, 10, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j) + 0.36,
        w = Math.sin((x / 0.72) * Math.PI) * 0.9 + 0.1;
      // La hoja se estrecha en los extremos y cae hacia la punta.
      pos.setXYZ(j, x, -x * x * 0.55, pos.getY(j) * w);
    }
    g.rotateX(Math.PI / 2 - 0.25);
    g.rotateY((i / 7) * Math.PI * 2 + 0.3);
    g.translate(top.x, top.y, top.z);
    g.deleteAttribute("uv");
    leaves.push(g);
  }
  const fronds = mergeGeometries(leaves) ?? leaves[0];
  fronds.computeVertexNormals();
  return { trunk, fronds };
}

const G0 = 0.42;
const VILLA_X = [-8.6, -7.1, -5.6, -4.1, -2.6, -1.1];
/* Pérgolas de teca sobre la terraza de cada villa. */
const PERGOLA_POSTS: Clone[] = [];
const PERGOLA_SLATS: Clone[] = [];
VILLA_X.forEach((x) => {
  [-0.55, 0.55].forEach((dx) => [0.95, 1.32].forEach((z) => PERGOLA_POSTS.push({ p: [x + dx, G0 + 0.33, 0.5 + z] })));
  for (let k = 0; k < 7; k++) PERGOLA_SLATS.push({ p: [x - 0.48 + k * 0.16, G0 + 0.66, 0.5 + 1.14] });
});

const PALMS: Clone[] = [
  [-9, -2.2, 1], [-7.4, -3.4, 1.2], [-5.6, -2.4, 0.9], [-3.6, -3.6, 1.15], [-1.8, -2.6, 1], [-0.4, -4.6, 1.25], [1.6, -5.4, 1], [3, -6.6, 1.2], [-6.5, -5.6, 1.1], [-4.2, -6.4, 0.95], [-8.6, -6, 1.2], [9, -1.2, 1], [9.4, -5.8, 1.15], [-2.4, -7.6, 1.05],
].map(([x, z, s], i): Clone => ({ p: [x, G0, z], s: [s, s, s], ry: i * 1.7 }));
/** Palmeras de playa entre las sombrillas. */
const BEACH_PALMS: Clone[] = [-9, -7.1, -5.3, -3.5, -1.6].map((x, i): Clone => ({ p: [x, groundY(x, 2.2), 2.2], s: [0.9, 0.9, 0.9], ry: 2 + i * 1.3 }));
const ALL_PALMS = [...PALMS, ...BEACH_PALMS];

const UMBRELLAS: Clone[] = [-8, -6.2, -4.4, -2.6, -0.6].map((x): Clone => ({ p: [x, groundY(x, 3.1), 3.1] }));
const CANOPIES: Clone[] = UMBRELLAS.map((u) => ({ p: [u.p[0], u.p[1] + 0.62, u.p[2]] }));
const POLES: Clone[] = UMBRELLAS.map((u) => ({ p: [u.p[0], u.p[1] + 0.3, u.p[2]] }));
const LOUNGERS: Clone[] = [1.15, 1.75, 2.35].flatMap((z): Clone[] => [{ p: [0.92, 0.7, z] }, { p: [7.08, 0.7, z] }]);
const COLUMNS: Clone[] = [1.6, 4.6].flatMap((x): Clone[] => [-0.3, 0.42].map((z): Clone => ({ p: [x, 0.98, z] })));

/** Dos tumbonas bajo cada sombrilla de playa. */
const BEACH_BEDS: Clone[] = UMBRELLAS.flatMap((u): Clone[] => [-0.26, 0.26].map((dx): Clone => ({ p: [u.p[0] + dx, groundY(u.p[0] + dx, 3.45) + 0.07, 3.45] })));
const BEACH_PADS: Clone[] = BEACH_BEDS.map((b) => ({ p: [b.p[0], b.p[1] + 0.035, b.p[2] - 0.03] }));

/* Muelle de teca con pabellón sobre el agua. */
const PIER_X = 4.3;
const PIER_Y = 0.24;
const PIER_POSTS: Clone[] = [3.9, 4.9, 5.9, 6.9, 7.7, 9.3].flatMap((z): Clone[] => [-1, 1].map((sg): Clone => ({ p: [PIER_X + sg * (z > 7.5 ? 0.85 : 0.3), PIER_Y - 0.5, z] })));
const PAV_POSTS: Clone[] = [-0.8, 0.8].flatMap((dx): Clone[] => [7.75, 9.25].map((z): Clone => ({ p: [PIER_X + dx, PIER_Y + 0.5, z] })));
const SHRUBS: Clone[] = [
  [-9.4, -0.6], [-7.85, -0.5], [-6.35, -0.55], [-4.85, -0.5], [-3.35, -0.55], [-1.85, -0.5], [-0.3, -0.6], [3.6, -5.6], [4.4, -6], [8.6, -3], [8.8, -4.2], [8.5, -5.4], [-1.2, -1.6], [0.4, -2.6], [2, -3.4], [-9.6, -4], [-5, -4.6], [-7.6, -7.4],
].map(([x, z], i): Clone => ({ p: [x, G0 + 0.09, z], s: [1 + (i % 3) * 0.25, 0.8 + (i % 2) * 0.2, 1 + ((i + 1) % 3) * 0.2], ry: i }));
/** Celosía de teca en la fachada del edificio. */
const FINS: Clone[] = Array.from({ length: 7 }, (_, i): Clone => ({ p: [1.02 + i * 0.11, 0, 0] }));

const FLOORS = 5;
const FLOOR_H = 0.62;
const BQ: Vec3 = [6.2, G0, -4.2];
const BQ_W = 3.6;
const BQ_D = 2.2;
const SIDE_WIN: Clone[] = Array.from({ length: FLOORS }, (_, f) => [-0.6, 0.1, 0.8].flatMap((z): Clone[] => [-1, 1].map((sg): Clone => ({ p: [sg * (BQ_W / 2 + 0.006), f * FLOOR_H + 0.34, z] })))).flat();

/** Lámina de la piscina infinita con reflejo real del entorno; brilla al anochecer. */
function PoolMirror() {
  const ref = useRef<ComponentRef<typeof MeshReflectorMaterial>>(null);
  const atm = useContext(AtmosCtx);
  useFrame(() => {
    const m = ref.current as unknown as THREE.MeshStandardMaterial | null;
    if (m) m.emissiveIntensity = 0.08 + atm.current.night * 0.9;
  });
  return (
    <mesh position={[4, 0.645, 1.55]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[5.52, 2.1]} />
      <MeshReflectorMaterial ref={ref} resolution={512} mirror={0.55} mixStrength={1.6} mixBlur={0.6} blur={[180, 60]} roughness={0.15} metalness={0.2} color={C.pool} emissive={C.poolGlow} emissiveIntensity={0.08} />
    </mesh>
  );
}

let SHORE: ShoreField | null = null;
const resortShore = () => (SHORE ??= shoreField([-15, -14, 30, 24], (x, z) => groundY(x, z) / 0.24, 1.9, 160));

interface Props {
  zone: ZoneId;
  pickZone: (z: Zone) => void;
}

const zoneById = (id: ZoneId): Zone => ZONES.find((z) => z.id === id) ?? ZONES[0];

export default function ResortScene3D({ zone, pickZone }: Props) {
  const ground = useMemo(groundGeo, []);
  // La playa para el mar: bajío turquesa y espuma que rompe en la orilla.
  useShore(resortShore());
  const palm = useMemo(palmGeos, []);
  useEffect(
    () => () => {
      ground.dispose();
      palm.trunk.dispose();
      palm.fronds.dispose();
    },
    [ground, palm],
  );
  const outline = (id: ZoneId) => zone === id && <Edges threshold={20} color={C.pick} lineWidth={1.8} />;
  const pick = (id: ZoneId) => pickProps(() => pickZone(zoneById(id)));
  return (
    <group>
      <mesh geometry={ground} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.95} metalness={0} />
      </mesh>

      {/* Villas frente al mar */}
      <group {...pick("villas")}>
        {VILLA_X.map((x) => (
          <group key={x} position={[x, G0, 0.5]}>
            <mesh position={[0, 0.33, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.2, 0.62, 1.05]} />
              <Matte color={C.white} />
              {outline("villas")}
            </mesh>
            <mesh position={[0, 0.67, 0.12]} castShadow>
              <boxGeometry args={[1.36, 0.06, 1.42]} />
              <Matte color={C.stone} />
            </mesh>
            <mesh position={[0, 0.31, 0.531]}>
              <boxGeometry args={[0.98, 0.46, 0.02]} />
              <GlowMaterial max={2.6} />
            </mesh>
            <mesh position={[0, 0.03, 0.95]} receiveShadow castShadow>
              <boxGeometry args={[1.2, 0.06, 0.8]} />
              <Matte color={C.teak} />
            </mesh>
            <mesh position={[0.32, 0.075, 1.02]}>
              <boxGeometry args={[0.42, 0.04, 0.5]} />
              <GlowMaterial color={C.pool} glow={C.poolGlow} max={1.2} roughness={0.06} metalness={0.25} />
            </mesh>
          </group>
        ))}
        <NightLight position={[-6.4, 1.3, 1.6]} max={5} distance={6} />
        <NightLight position={[-2.4, 1.3, 1.6]} max={5} distance={6} />
      </group>

      {/* Piscina infinita y club de playa */}
      <group {...pick("piscina")}>
        {/* Terraza en U: el borde hacia el mar queda abierto */}
        <mesh position={[4, 0.33, -0.2]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 0.66, 1.4]} />
          <Matte color={C.stone} />
          {outline("piscina")}
        </mesh>
        <mesh position={[0.92, 0.33, 1.55]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.66, 2.1]} />
          <Matte color={C.stone} />
        </mesh>
        <mesh position={[7.08, 0.33, 1.55]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.66, 2.1]} />
          <Matte color={C.stone} />
        </mesh>
        <mesh position={[4, 0.2, 1.55]} receiveShadow>
          <boxGeometry args={[5.52, 0.4, 2.1]} />
          <Matte color="#BFD9D8" />
        </mesh>
        <PoolMirror />
        <mesh position={[4, 0.5, 2.62]}>
          <boxGeometry args={[5.52, 0.3, 0.04]} />
          <meshPhysicalMaterial color="#CFE3E3" roughness={0.04} metalness={0.1} clearcoat={1} transparent opacity={0.55} />
        </mesh>
        <Clones items={LOUNGERS}>
          <boxGeometry args={[0.42, 0.06, 0.2]} />
          <Matte color={C.white} />
        </Clones>
        {/* Club de playa: pabellón sobre columnas */}
        <mesh position={[3.1, 1.33, 0.06]} castShadow>
          <boxGeometry args={[3.5, 0.07, 1.25]} />
          <Matte color={C.white} />
          {outline("piscina")}
        </mesh>
        <Clones items={COLUMNS}>
          <cylinderGeometry args={[0.035, 0.035, 0.64, 10]} />
          <Matte color={C.white} />
        </Clones>
        <mesh position={[3.1, 0.84, -0.42]} castShadow>
          <boxGeometry args={[2.2, 0.36, 0.3]} />
          <Matte color={C.teak} />
        </mesh>
        <mesh position={[3.1, 1.28, 0.06]}>
          <boxGeometry args={[3.3, 0.02, 1.1]} />
          <GlowMaterial color={C.white} max={1.4} roughness={0.7} />
        </mesh>
        <NightLight position={[4, 1.2, 1.5]} color={C.poolGlow} max={7} distance={6} />
      </group>

      {/* Edificio boutique */}
      <group position={BQ} {...pick("boutique")}>
        <mesh position={[0, (FLOORS * FLOOR_H) / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[BQ_W, FLOORS * FLOOR_H, BQ_D]} />
          <Matte color={C.white} />
          {outline("boutique")}
        </mesh>
        {Array.from({ length: FLOORS }, (_, f) => (
          <group key={f} position={[0, f * FLOOR_H, BQ_D / 2]}>
            <mesh position={[0, 0.33, 0.006]}>
              <boxGeometry args={[BQ_W - 0.3, 0.44, 0.02]} />
              <GlowMaterial max={f % 2 ? 2.6 : 1.7} />
            </mesh>
            <mesh position={[0, 0.03, 0.24]} castShadow receiveShadow>
              <boxGeometry args={[BQ_W, 0.05, 0.5]} />
              <Matte color={C.stone} />
            </mesh>
            <mesh position={[0, 0.17, 0.48]}>
              <boxGeometry args={[BQ_W, 0.22, 0.014]} />
              <meshPhysicalMaterial color="#CFE0E2" roughness={0.04} metalness={0.1} clearcoat={1} transparent opacity={0.45} />
            </mesh>
          </group>
        ))}
        <Clones items={SIDE_WIN}>
          <boxGeometry args={[0.02, 0.34, 0.4]} />
          <GlowMaterial max={2} />
        </Clones>
        <mesh position={[0, FLOORS * FLOOR_H + 0.05, 0.1]} castShadow>
          <boxGeometry args={[BQ_W + 0.16, 0.1, BQ_D + 0.5]} />
          <Matte color={C.stone} />
        </mesh>
        <mesh position={[-1.05, FLOORS * FLOOR_H + 0.3, -0.45]} castShadow>
          <boxGeometry args={[1, 0.4, 0.9]} />
          <Matte color={C.white} />
        </mesh>
        {/* Azotea: piscina, deck de teca y baranda de vidrio */}
        <mesh position={[0.55, FLOORS * FLOOR_H + 0.115, 0.25]} receiveShadow>
          <boxGeometry args={[2.3, 0.03, 1.5]} />
          <Matte color={C.teak} />
        </mesh>
        <mesh position={[0.7, FLOORS * FLOOR_H + 0.135, 0.5]}>
          <boxGeometry args={[1.6, 0.03, 0.7]} />
          <GlowMaterial color={C.pool} glow={C.poolGlow} max={1.6} base={0.06} roughness={0.05} metalness={0.25} />
        </mesh>
        <mesh position={[0.55, FLOORS * FLOOR_H + 0.25, 1.02]}>
          <boxGeometry args={[2.3, 0.26, 0.014]} />
          <meshPhysicalMaterial color="#CFE0E2" roughness={0.04} metalness={0.1} clearcoat={1} transparent opacity={0.4} />
        </mesh>
        <group position={[0, (FLOORS * FLOOR_H) / 2, BQ_D / 2 + 0.5]}>
          <Clones items={FINS}>
            <boxGeometry args={[0.045, FLOORS * FLOOR_H, 0.05]} />
            <Matte color={C.teak} />
          </Clones>
        </group>
        {/* Marquesina de la entrada */}
        <mesh position={[-1.15, 0.5, BQ_D / 2 + 0.75]} castShadow>
          <boxGeometry args={[1.1, 0.05, 0.9]} />
          <Matte color={C.teak} />
        </mesh>
        <NightLight position={[0, 1.4, 2.4]} max={6} distance={7} />
      </group>

      {/* Jardín y playa */}
      <Clones items={ALL_PALMS}>
        <primitive object={palm.trunk} attach="geometry" />
        <Matte color="#9C8C74" roughness={0.85} coat={0} />
      </Clones>
      <Clones items={ALL_PALMS}>
        <primitive object={palm.fronds} attach="geometry" />
        <meshStandardMaterial color="#6F8A5C" roughness={0.7} side={THREE.DoubleSide} />
      </Clones>
      <Clones items={PERGOLA_POSTS}>
        <boxGeometry args={[0.04, 0.6, 0.04]} />
        <Matte color={C.teak} />
      </Clones>
      <Clones items={PERGOLA_SLATS}>
        <boxGeometry args={[0.05, 0.035, 0.5]} />
        <Matte color={C.teak} />
      </Clones>
      <Clones items={CANOPIES}>
        <coneGeometry args={[0.46, 0.16, 20]} />
        <Matte color={C.white} />
      </Clones>
      <Clones items={POLES}>
        <cylinderGeometry args={[0.014, 0.014, 0.6, 6]} />
        <Metal color="#8B9096" />
      </Clones>

      <Clones items={BEACH_BEDS}>
        <boxGeometry args={[0.24, 0.06, 0.62]} />
        <Matte color={C.teak} />
      </Clones>
      <Clones items={BEACH_PADS}>
        <boxGeometry args={[0.2, 0.035, 0.54]} />
        <Matte color={C.white} />
      </Clones>
      <Clones items={SHRUBS}>
        <icosahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#6F8A5C" roughness={0.85} />
      </Clones>

      {/* Muelle con pabellón sobre el agua y lancha del resort */}
      <group position={[0, 0, -1.2]}>
        <mesh position={[PIER_X, PIER_Y, 5.55]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.06, 4.1]} />
          <Matte color={C.teak} />
        </mesh>
        <mesh position={[PIER_X, PIER_Y, 8.5]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.06, 1.8]} />
          <Matte color={C.teak} />
        </mesh>
        <Clones items={PIER_POSTS}>
          <cylinderGeometry args={[0.04, 0.04, 1, 8]} />
          <Matte color="#8E7B62" roughness={0.85} coat={0} />
        </Clones>
        <Clones items={PAV_POSTS}>
          <boxGeometry args={[0.05, 1, 0.05]} />
          <Matte color={C.teak} />
        </Clones>
        <mesh position={[PIER_X, PIER_Y + 1.22, 8.5]} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[1.5, 0.5, 4]} />
          <Matte color="#CDB991" roughness={0.9} coat={0} />
        </mesh>
        <mesh position={[PIER_X, PIER_Y + 0.1, 8.5]} castShadow>
          <boxGeometry args={[0.9, 0.14, 0.7]} />
          <Matte color={C.white} />
        </mesh>
        <mesh position={[PIER_X, PIER_Y + 0.99, 8.5]}>
          <boxGeometry args={[1.5, 0.02, 1.4]} />
          <GlowMaterial color={C.white} max={1.6} roughness={0.7} />
        </mesh>
        <NightLight position={[PIER_X, PIER_Y + 0.8, 8.5]} max={5} distance={5} />
        <group position={[PIER_X + 1.5, 0.06, 6.4]} rotation-y={Math.PI / 2 - 0.12}>
          <mesh rotation-z={Math.PI / 2} scale={[0.55, 1, 1]} castShadow>
            <capsuleGeometry args={[0.24, 0.9, 6, 14]} />
            <Paint />
          </mesh>
          <mesh position={[-0.05, 0.13, 0]}>
            <boxGeometry args={[0.95, 0.03, 0.36]} />
            <Matte color={C.teak} />
          </mesh>
          <mesh position={[0.2, 0.23, 0]} rotation-z={-0.35}>
            <boxGeometry args={[0.03, 0.18, 0.34]} />
            <meshPhysicalMaterial color="#CFE0E2" roughness={0.04} clearcoat={1} transparent opacity={0.5} />
          </mesh>
        </group>
      </group>

      {/* Hotspots por encima de los techos para que nunca tapen las villas ni otras etiquetas. */}
      <Hotspot drop={1.5} position={[-4.85, 2.7, 0.3]} on={zone === "villas"} onPick={() => pickZone(zoneById("villas"))}>
        Villas frente al mar
      </Hotspot>
      <Hotspot drop={2.1} position={[4.4, 2.3, 1.9]} on={zone === "piscina"} onPick={() => pickZone(zoneById("piscina"))}>
        Piscina infinita y club de playa
      </Hotspot>
      <Hotspot drop={1.2} position={[BQ[0], FLOORS * FLOOR_H + 1.25, BQ[2]]} on={zone === "boutique"} onPick={() => pickZone(zoneById("boutique"))}>
        Edificio Boutique
      </Hotspot>
    </group>
  );
}
