/* Conexión de sistemas en 3D: tres pisos (canales, agentes, sistemas) unidos por enlaces por los que viaja la información. */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, Line, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BRAND, PICK_TINT, SKY } from "@/lib/brand";
import { reducedMotion } from "@/lib/format";
import { LINKS, NODES, TIER_LABEL, TIER_Y, nodeOf, pos3, type ArchLink, type ArchNode, type Tier } from "@/views/dashboard/systems/arch";

const INK = "#14140F",
  LINE = "#E5E7EB",
  MUTE = "#6E6E64";

function curveOf(l: ArchLink): THREE.CatmullRomCurve3 {
  const a = new THREE.Vector3(...pos3(nodeOf(l.a) as ArchNode)),
    b = new THREE.Vector3(...pos3(nodeOf(l.b) as ArchNode));
  const m = a.clone().lerp(b, 0.5);
  return new THREE.CatmullRomCurve3([a, new THREE.Vector3(a.x, m.y + 0.5, a.z), new THREE.Vector3(b.x, m.y - 0.5, b.z), b]);
}

function Link({ l, k, on, dim }: { l: ArchLink; k: number; on: boolean; dim: boolean }) {
  const curve = useMemo(() => curveOf(l), [l]);
  const pts = useMemo(() => curve.getPoints(28), [curve]);
  const dot = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!dot.current) return;
    const t = (clock.elapsedTime * (on ? 0.42 : 0.2) + k * 0.137) % 1;
    dot.current.position.copy(curve.getPoint(t));
  });
  const color = on ? BRAND : l.mode === "aprobacion" ? INK : MUTE;
  return (
    <group>
      <Line points={pts} color={color} lineWidth={on ? 2.6 : l.mode === "aprobacion" ? 1.3 : 1} dashed={l.mode === "consulta"} dashSize={0.16} gapSize={0.1} transparent opacity={dim ? 0.1 : on ? 1 : 0.42} />
      <mesh ref={dot} visible={!dim} scale={on ? 1.5 : 1}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial color={on ? BRAND : MUTE} />
      </mesh>
    </group>
  );
}

function Node({ n, on, near, dim, onPick }: { n: ArchNode; on: boolean; near: boolean; dim: boolean; onPick: (id: string) => void }) {
  const g = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, dt) => {
    if (g.current) {
      const s = on ? 1.22 : 1;
      g.current.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, dt * 8));
    }
    if (ring.current) ring.current.rotation.z = clock.elapsedTime * 0.6;
  });
  const lit = on || near;
  const o = dim ? 0.28 : 1;
  const pick = {
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onPick(n.id);
    },
    onPointerOver: () => (document.body.style.cursor = "pointer"),
    onPointerOut: () => (document.body.style.cursor = ""),
  };
  return (
    <group position={pos3(n)}>
      <group ref={g} {...pick}>
        {n.tier === "canal" && (
          <RoundedBox args={[0.95, 0.5, 0.7]} radius={0.12} smoothness={4} position={[0, 0.33, 0]} castShadow>
            <meshPhysicalMaterial color={lit ? SKY : "#FFFFFF"} roughness={0.35} clearcoat={0.6} transparent opacity={o} />
          </RoundedBox>
        )}
        {n.tier === "agente" && (
          <group position={[0, 0.52, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.36, 40, 40]} />
              <meshPhysicalMaterial color={BRAND} roughness={0.22} clearcoat={1} emissive={BRAND} emissiveIntensity={on ? 0.75 : 0.18} transparent opacity={o} />
            </mesh>
            <mesh ref={ring} rotation-x={Math.PI / 2.4}>
              <torusGeometry args={[0.52, 0.018, 8, 56, Math.PI * 1.55]} />
              <meshBasicMaterial color={lit ? BRAND : PICK_TINT} transparent opacity={o} />
            </mesh>
          </group>
        )}
        {n.tier === "sistema" &&
          [0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0.16 + i * 0.25, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.2, 40]} />
              <meshPhysicalMaterial color={lit ? BRAND : INK} roughness={0.4} clearcoat={0.5} transparent opacity={o} />
            </mesh>
          ))}
      </group>
      <Html center position={[0, n.p[1] > 0 ? -0.36 : n.tier === "sistema" ? 1.2 : 1.3, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <button className={"arch-lbl" + (on ? " on" : "") + (dim ? " dim" : "")} style={{ pointerEvents: "auto" }} onClick={() => onPick(n.id)} aria-pressed={on}>
          {n.s ?? n.n}
        </button>
      </Html>
    </group>
  );
}

function Floor({ tier }: { tier: Tier }) {
  return (
    <group position={[0, TIER_Y[tier] - 0.07, 0]}>
      <RoundedBox args={[13.4, 0.1, 4.6]} radius={0.05} smoothness={3} receiveShadow>
        <meshPhysicalMaterial color={tier === "agente" ? SKY : "#FFFFFF"} roughness={0.7} transparent opacity={0.94} />
      </RoundedBox>
      <lineSegments position={[0, 0.056, 0]} rotation-x={-Math.PI / 2}>
        <edgesGeometry args={[new THREE.PlaneGeometry(13.4, 4.6)]} />
        <lineBasicMaterial color={LINE} />
      </lineSegments>
      <Html position={[-6.6, -0.8, 2.3]} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <span className="arch-tier">{TIER_LABEL[tier]}</span>
      </Html>
    </group>
  );
}

function Stage({ sel, onPick }: { sel: string | null; onPick: (id: string | null) => void }) {
  const g = useRef<THREE.Group>(null);
  const still = reducedMotion();
  useFrame(({ clock }) => {
    if (g.current && !still) g.current.rotation.y = Math.sin(clock.elapsedTime * 0.22) * 0.16;
  });
  const near = useMemo(() => {
    const s = new Set<string>();
    if (sel) for (const l of LINKS) if (l.a === sel || l.b === sel) s.add(l.a).add(l.b);
    return s;
  }, [sel]);
  return (
    <group ref={g}>
      {(["canal", "agente", "sistema"] as Tier[]).map((t) => (
        <Floor key={t} tier={t} />
      ))}
      {LINKS.map((l, k) => {
        const on = !!sel && (l.a === sel || l.b === sel);
        return <Link key={l.a + l.b} l={l} k={k} on={on} dim={!!sel && !on} />;
      })}
      {NODES.map((n) => (
        <Node key={n.id} n={n} on={n.id === sel} near={near.has(n.id) && n.id !== sel} dim={!!sel && !near.has(n.id)} onPick={onPick} />
      ))}
    </group>
  );
}

/** Aleja la cámara en marcos estrechos para que los tres pisos quepan completos. */
function Fit() {
  const { camera, size } = useThree();
  useEffect(() => {
    const d = Math.max(19, 31 / (size.width / size.height));
    camera.position.setLength(d);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function SystemsScene3D({ sel, onPick }: { sel: string | null; onPick: (id: string | null) => void }) {
  return (
    <Canvas shadows="soft" dpr={[1, 1.75]} camera={{ fov: 30, near: 0.5, far: 120, position: [0, 5.5, 23] }} gl={{ antialias: true, alpha: true }} onPointerMissed={() => onPick(null)}>
      <ambientLight intensity={1.15} />
      <directionalLight position={[6, 14, 9]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
      <directionalLight position={[-8, 4, -6]} intensity={0.5} color="#DCEBF5" />
      <Fit />
      <Stage sel={sel} onPick={onPick} />
      <ContactShadows position={[0, TIER_Y.sistema - 0.5, 0]} scale={24} blur={2.6} far={3} opacity={0.22} color={INK} />
      <OrbitControls target={[0, 0.9, 0]} enablePan={false} enableZoom={false} minPolarAngle={Math.PI * 0.28} maxPolarAngle={Math.PI * 0.55} minAzimuthAngle={-0.7} maxAzimuthAngle={0.7} />
    </Canvas>
  );
}
