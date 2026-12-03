/* Resort & Suite: maqueta frente al mar con villas, piscina infinita, club de playa y edificio boutique. */
import { useMemo } from "react";
import { Edges } from "@react-three/drei";
import * as THREE from "three";
import { ZONES, type Zone, type ZoneId } from "@/views/explore3d/data";
import { C, Clones, GlowMaterial, Hotspot, Matte, NightLight, pickProps, smooth, type Clone } from "./kit";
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
  GARDEN = new THREE.Color("#CBCDB6");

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
    c.copy(GARDEN).lerp(SAND, smooth(0.6, 1.5, z));
    c.lerp(WET, smooth(0.12, -0.05, y));
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

const G0 = 0.42;
const VILLA_X = [-8.6, -7.1, -5.6, -4.1, -2.6, -1.1];

const TREES: Clone[] = [
  [-9, -2.2, 1], [-7.4, -3.4, 1.2], [-5.6, -2.4, 0.9], [-3.6, -3.6, 1.15], [-1.8, -2.6, 1], [-0.4, -4.6, 1.25], [1.6, -5.4, 1], [3, -6.6, 1.2], [-6.5, -5.6, 1.1], [-4.2, -6.4, 0.95], [-8.6, -6, 1.2], [9, -1.2, 1], [9.4, -5.8, 1.15], [-2.4, -7.6, 1.05],
].map(([x, z, s]): Clone => ({ p: [x, G0 + 0.5, z], s: [s, s * 0.85, s] }));
const TRUNKS: Clone[] = TREES.map((t) => ({ p: [t.p[0], G0 + 0.2, t.p[2]] }));
const UMBRELLAS: Clone[] = [-8, -6.2, -4.4, -2.6, -0.6].map((x): Clone => ({ p: [x, groundY(x, 3.1), 3.1] }));
const CANOPIES: Clone[] = UMBRELLAS.map((u) => ({ p: [u.p[0], u.p[1] + 0.62, u.p[2]] }));
const POLES: Clone[] = UMBRELLAS.map((u) => ({ p: [u.p[0], u.p[1] + 0.3, u.p[2]] }));
const LOUNGERS: Clone[] = [1.15, 1.75, 2.35].flatMap((z): Clone[] => [{ p: [0.92, 0.7, z] }, { p: [7.08, 0.7, z] }]);
const COLUMNS: Clone[] = [1.6, 4.6].flatMap((x): Clone[] => [-0.3, 0.42].map((z): Clone => ({ p: [x, 0.98, z] })));

const FLOORS = 5;
const FLOOR_H = 0.62;
const BQ: Vec3 = [6.2, G0, -4.2];
const BQ_W = 3.6;
const BQ_D = 2.2;
const SIDE_WIN: Clone[] = Array.from({ length: FLOORS }, (_, f) => [-0.6, 0.1, 0.8].flatMap((z): Clone[] => [-1, 1].map((sg): Clone => ({ p: [sg * (BQ_W / 2 + 0.006), f * FLOOR_H + 0.34, z] })))).flat();

interface Props {
  zone: ZoneId;
  pickZone: (z: Zone) => void;
}

const zoneById = (id: ZoneId): Zone => ZONES.find((z) => z.id === id) ?? ZONES[0];

export default function ResortScene3D({ zone, pickZone }: Props) {
  const ground = useMemo(groundGeo, []);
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
        <mesh position={[4, 0.62, 1.55]}>
          <boxGeometry args={[5.52, 0.04, 2.1]} />
          <GlowMaterial color={C.pool} glow={C.poolGlow} max={1.5} roughness={0.04} metalness={0.3} />
        </mesh>
        <mesh position={[4, 0.5, 2.62]}>
          <boxGeometry args={[5.52, 0.3, 0.04]} />
          <meshStandardMaterial color="#CFE3E3" roughness={0.08} metalness={0.2} transparent opacity={0.6} />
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
              <meshStandardMaterial color="#CFE0E2" roughness={0.1} metalness={0.2} transparent opacity={0.5} />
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
        <mesh position={[-0.9, FLOORS * FLOOR_H + 0.3, -0.3]} castShadow>
          <boxGeometry args={[1.2, 0.4, 1]} />
          <Matte color={C.white} />
        </mesh>
        <NightLight position={[0, 1.4, 2.4]} max={6} distance={7} />
      </group>

      {/* Jardín y playa */}
      <Clones items={TREES}>
        <sphereGeometry args={[0.42, 14, 10]} />
        <Matte color={C.sage} roughness={0.95} />
      </Clones>
      <Clones items={TRUNKS}>
        <cylinderGeometry args={[0.035, 0.05, 0.5, 6]} />
        <Matte color="#8A8273" />
      </Clones>
      <Clones items={CANOPIES}>
        <coneGeometry args={[0.46, 0.16, 20]} />
        <Matte color={C.white} />
      </Clones>
      <Clones items={POLES}>
        <cylinderGeometry args={[0.014, 0.014, 0.6, 6]} />
        <Matte color={C.charcoal} />
      </Clones>

      <Hotspot position={[-4.85, 1.75, 0.6]} on={zone === "villas"} onPick={() => pickZone(zoneById("villas"))}>
        Villas frente al mar
      </Hotspot>
      <Hotspot position={[4.6, 1.9, 1.3]} on={zone === "piscina"} onPick={() => pickZone(zoneById("piscina"))}>
        Piscina infinita y club
      </Hotspot>
      <Hotspot position={[BQ[0], FLOORS * FLOOR_H + 1.25, BQ[2]]} on={zone === "boutique"} onPick={() => pickZone(zoneById("boutique"))}>
        Edificio Boutique
      </Hotspot>
    </group>
  );
}
