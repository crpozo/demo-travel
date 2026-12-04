/* Conexión de sistemas en 3D: tres pisos (canales, agentes, sistemas) unidos por enlaces por los que viaja la información. */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, Line, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { SAND, SKY } from "@/lib/brand";
import { reducedMotion } from "@/lib/format";
import { LINKS, NODES, TIER_LABEL, TIER_Y, linkColor, nodeOf, pos3, type ArchLink, type ArchNode, type Tier } from "@/views/dashboard/systems/arch";

const INK = "#14140F";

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
  const color = linkColor(l);
  return (
    <group>
      <Line points={pts} color={color} lineWidth={on ? 3.4 : 1.8} dashed={l.mode === "consulta"} dashSize={0.2} gapSize={0.12} transparent opacity={dim ? 0.08 : on ? 1 : 0.7} />
      <mesh ref={dot} visible={!dim} scale={on ? 1.6 : 1}>
        <sphereGeometry args={[0.09, 14, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function Node({ n, on, near, dim, hue, onPick }: { n: ArchNode; on: boolean; near: boolean; dim: boolean; hue: string | null; onPick: (id: string) => void }) {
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
  const o = dim ? 0.22 : 1;
  const col = n.c ?? INK;
  // Un canal o un sistema toma el color del agente elegido con el que se conecta.
  const tint = lit ? hue : null;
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
          <group position={[0, 0.36, 0]}>
            <RoundedBox args={[1.05, 0.58, 0.74]} radius={0.13} smoothness={4} castShadow>
              <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} clearcoat={0.7} transparent opacity={o} />
            </RoundedBox>
            <RoundedBox args={[0.8, 0.36, 0.04]} radius={0.02} smoothness={2} position={[0, 0.02, 0.37]}>
              <meshBasicMaterial color={tint ?? INK} transparent opacity={o} />
            </RoundedBox>
          </group>
        )}
        {n.tier === "agente" && (
          <group position={[0, 0.6, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.4, 48, 48]} />
              <meshPhysicalMaterial color={col} roughness={0.2} clearcoat={1} emissive={col} emissiveIntensity={on ? 0.9 : 0.35} transparent opacity={o} />
            </mesh>
            <mesh ref={ring} rotation-x={Math.PI / 2.4}>
              <torusGeometry args={[0.6, 0.022, 8, 64, Math.PI * 1.55]} />
              <meshBasicMaterial color={col} transparent opacity={o} />
            </mesh>
            <mesh position={[0, -0.56, 0]} rotation-x={-Math.PI / 2}>
              <circleGeometry args={[0.62, 48]} />
              <meshBasicMaterial color={col} transparent opacity={0.16 * o} />
            </mesh>
          </group>
        )}
        {n.tier === "sistema" &&
          [0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0.16 + i * 0.25, 0]} castShadow>
              <cylinderGeometry args={[0.46, 0.46, 0.2, 48]} />
              <meshPhysicalMaterial color={i === 1 ? (tint ?? INK) : "#FFFFFF"} roughness={0.35} clearcoat={0.6} transparent opacity={o} />
            </mesh>
          ))}
      </group>
      <Html center position={[0, n.p[1] > 0 ? -0.4 : n.tier === "sistema" ? 1.25 : 1.4, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <button className={"arch-lbl" + (on ? " on" : "") + (dim ? " dim" : "")} style={{ pointerEvents: "auto", "--c": lit ? (n.c ?? hue ?? INK) : (n.c ?? INK) } as React.CSSProperties} data-ag={n.c ? "1" : "0"} onClick={() => onPick(n.id)} aria-pressed={on}>
          {n.c && <i />}
          {n.s ?? n.n}
        </button>
      </Html>
    </group>
  );
}

const FLOOR: Record<Tier, string> = { canal: "#F7F7F8", agente: SKY, sistema: SAND };
/** Ancho del piso: a la izquierda queda una franja libre para el nombre del nivel. */
const FW = 15.4,
  FX = -1;

function Floor({ tier }: { tier: Tier }) {
  return (
    <group position={[FX, TIER_Y[tier] - 0.07, 0]}>
      <RoundedBox args={[FW, 0.12, 4.8]} radius={0.05} smoothness={3}>
        <meshBasicMaterial color={FLOOR[tier]} />
      </RoundedBox>
      <mesh position={[0, 0.062, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[FW, 4.8]} />
        <shadowMaterial transparent opacity={0.14} />
      </mesh>
      <lineSegments position={[0, 0.064, 0]} rotation-x={-Math.PI / 2}>
        <edgesGeometry args={[new THREE.PlaneGeometry(FW, 4.8)]} />
        <lineBasicMaterial color="#D5D8DD" />
      </lineSegments>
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
  // Color que manda: el del agente elegido, o el del agente unido al canal o sistema elegido.
  const hue = sel ? (nodeOf(sel)?.c ?? null) : null;
  return (
    <group ref={g}>
      {(["canal", "agente", "sistema"] as Tier[]).map((t) => (
        <Floor key={t} tier={t} />
      ))}
      {LINKS.map((l, k) => {
        const on = !!sel && (l.a === sel || l.b === sel);
        return <Link key={l.a + l.b} l={l} k={k} on={on} dim={!!sel && !on} />;
      })}
      {/* La primera etiqueta HTML de la escena no llega a montarse; esta, vacía, ocupa ese lugar. */}
      <Html style={{ display: "none" }}>
        <span />
      </Html>
      {(["canal", "agente", "sistema"] as Tier[]).map((tier, i) => (
        <Html key={"t" + tier} center position={[FX - FW / 2 + 1.05, TIER_Y[tier] + 0.05, 0.2]} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
          <span className="arch-tier">
            <b>{i + 1}</b>
            {TIER_LABEL[tier]}
          </span>
        </Html>
      ))}
      {NODES.map((n) => (
        <Node key={n.id} n={n} on={n.id === sel} near={near.has(n.id) && n.id !== sel} dim={!!sel && !near.has(n.id)} hue={hue} onPick={onPick} />
      ))}
    </group>
  );
}

/** Aleja la cámara en marcos estrechos para que los tres pisos quepan completos. */
function Fit() {
  const { camera, size } = useThree();
  useEffect(() => {
    const d = Math.max(20, 32.5 / (size.width / size.height));
    camera.position.setLength(d);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function SystemsScene3D({ sel, onPick }: { sel: string | null; onPick: (id: string | null) => void }) {
  return (
    <Canvas shadows="soft" dpr={[1, 1.75]} camera={{ fov: 30, near: 0.5, far: 120, position: [FX, 5.5, 23] }} gl={{ antialias: true, alpha: true }} onPointerMissed={() => onPick(null)}>
      <ambientLight intensity={1.5} />
      <directionalLight position={[6, 14, 9]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
      <directionalLight position={[-8, 4, -6]} intensity={0.5} color="#DCEBF5" />
      <Fit />
      <Stage sel={sel} onPick={onPick} />
      <ContactShadows position={[0, TIER_Y.sistema - 0.5, 0]} scale={24} blur={2.6} far={3} opacity={0.22} color={INK} />
      <OrbitControls target={[FX, 0.9, 0]} enablePan={false} enableZoom={false} minPolarAngle={Math.PI * 0.28} maxPolarAngle={Math.PI * 0.55} minAzimuthAngle={-0.7} maxAzimuthAngle={0.7} />
    </Canvas>
  );
}
