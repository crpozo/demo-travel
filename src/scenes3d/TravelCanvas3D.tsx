/* Escenario WebGL base de "Explorar en 3D": cámara orbital con transiciones, ambiente
   Día / Atardecer / Noche interpolado, sombras de contacto y océano procedural.
   Todo es geometría procedural: no se descarga ningún modelo ni textura. */
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { reducedMotion } from "@/lib/format";
import type { Amb } from "@/views/explore3d/data";
import { AtmosCtx, type Atmos } from "./kit";
import type { CamPose, Vec3 } from "./poses";

export type SeaTone = "caribe" | "turquesa";

interface AmbSpec {
  sky: string;
  sun: string;
  sunI: number;
  sunPos: Vec3;
  hemiSky: string;
  hemiGround: string;
  hemiI: number;
  env: number;
  night: number;
  sea: Record<SeaTone, string>;
}

const AMB: Record<Amb, AmbSpec> = {
  dia: { sky: "#DCE8EA", sun: "#FFF3DE", sunI: 2.5, sunPos: [9, 15, 8], hemiSky: "#F3F8F8", hemiGround: "#BDB8A6", hemiI: 0.95, env: 0.55, night: 0, sea: { caribe: "#7DB2BC", turquesa: "#5CB7BB" } },
  atardecer: { sky: "#F1D7BE", sun: "#FFAE6C", sunI: 2.1, sunPos: [-15, 4.4, 7], hemiSky: "#F6DBC4", hemiGround: "#A38C7E", hemiI: 0.6, env: 0.4, night: 0.32, sea: { caribe: "#9AA3A8", turquesa: "#86ABA8" } },
  noche: { sky: "#131822", sun: "#9FB6DC", sunI: 0.5, sunPos: [-7, 11, -9], hemiSky: "#2B3652", hemiGround: "#11141B", hemiI: 0.38, env: 0.1, night: 1, sea: { caribe: "#15263A", turquesa: "#12303F" } },
};

/** Luces, cielo y niebla que se interpolan hacia el ambiente elegido. */
function Atmosphere({ amb, sea, atm, seaMat }: { amb: Amb; sea: SeaTone; atm: { current: Atmos }; seaMat: { current: THREE.MeshStandardMaterial | null } }) {
  const scene = useThree((s) => s.scene);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const first = useRef(true);
  const to = useMemo(() => {
    const a = AMB[amb];
    return { a, sky: new THREE.Color(a.sky), sun: new THREE.Color(a.sun), hs: new THREE.Color(a.hemiSky), hg: new THREE.Color(a.hemiGround), sea: new THREE.Color(a.sea[sea]), pos: new THREE.Vector3(...a.sunPos) };
  }, [amb, sea]);
  useFrame((_, dt) => {
    const k = first.current || reducedMotion() ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 2.4);
    first.current = false;
    const bg = scene.background,
      fog = scene.fog;
    if (bg instanceof THREE.Color) bg.lerp(to.sky, k);
    if (fog instanceof THREE.Fog && bg instanceof THREE.Color) fog.color.copy(bg);
    if (sun.current) {
      sun.current.color.lerp(to.sun, k);
      sun.current.intensity += (to.a.sunI - sun.current.intensity) * k;
      sun.current.position.lerp(to.pos, k);
    }
    if (hemi.current) {
      hemi.current.color.lerp(to.hs, k);
      hemi.current.groundColor.lerp(to.hg, k);
      hemi.current.intensity += (to.a.hemiI - hemi.current.intensity) * k;
    }
    scene.environmentIntensity += (to.a.env - scene.environmentIntensity) * k;
    atm.current.night += (to.a.night - atm.current.night) * k;
    seaMat.current?.color.lerp(to.sea, k);
  });
  return (
    <>
      <color attach="background" args={[AMB.dia.sky]} />
      <fog attach="fog" args={[AMB.dia.sky, 34, 96]} />
      <hemisphereLight ref={hemi} args={[AMB.dia.hemiSky, AMB.dia.hemiGround, AMB.dia.hemiI]} />
      <directionalLight ref={sun} position={AMB.dia.sunPos} intensity={AMB.dia.sunI} color={AMB.dia.sun} castShadow shadow-mapSize={[1536, 1536]} shadow-bias={-0.0004} shadow-normalBias={0.03}>
        <orthographicCamera attach="shadow-camera" args={[-16, 16, 16, -16, 1, 60]} />
      </directionalLight>
    </>
  );
}

/** Mar: malla plana con oleaje discreto calculado en cada frame. */
function Ocean({ matRef }: { matRef: { current: THREE.MeshStandardMaterial | null } }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(220, 220, 88, 88);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    if (reducedMotion()) return;
    const t = clock.elapsedTime,
      pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i);
      pos.setY(i, Math.sin(x * 0.55 + t * 0.85) * 0.04 + Math.sin(z * 0.42 + x * 0.18 + t * 0.6) * 0.035);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial ref={matRef} color={AMB.dia.sea.caribe} roughness={0.28} metalness={0.15} envMapIntensity={1.1} />
    </mesh>
  );
}

/** Cámara orbital con amortiguación y transición suave hacia el encuadre pedido. */
function Rig({ pose, poseKey, autoRotate }: { pose: CamPose; poseKey: string | number; autoRotate: boolean }) {
  const ctl = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const anim = useRef(0);
  const first = useRef(true);
  const to = useMemo(
    () => ({ p: new THREE.Vector3(...pose.pos), t: new THREE.Vector3(...pose.target) }),
    // `poseKey` identifica el encuadre; `pose` cambia de identidad en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [poseKey],
  );
  useEffect(() => {
    if (first.current || reducedMotion()) {
      first.current = false;
      camera.position.copy(to.p);
      ctl.current?.target.copy(to.t);
      ctl.current?.update();
      anim.current = 0;
    } else {
      anim.current = 2.2;
    }
  }, [to, camera]);
  useFrame((_, dt) => {
    const c = ctl.current;
    if (!c || anim.current <= 0) return;
    const d = Math.min(dt, 0.1),
      k = 1 - Math.exp(-d * 3.4);
    camera.position.lerp(to.p, k);
    c.target.lerp(to.t, k);
    anim.current -= d;
    if (camera.position.distanceTo(to.p) < 0.02) anim.current = 0;
  }, -1);
  return (
    <OrbitControls
      ref={ctl}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      rotateSpeed={0.7}
      zoomSpeed={0.7}
      minDistance={5.5}
      maxDistance={34}
      minPolarAngle={0.03}
      maxPolarAngle={1.43}
      autoRotate={autoRotate && !reducedMotion()}
      autoRotateSpeed={0.75}
      onStart={() => {
        anim.current = 0;
      }}
    />
  );
}

export interface TravelCanvasProps {
  amb: Amb;
  pose: CamPose;
  /** Cambia cada vez que la vista pide un encuadre nuevo. */
  poseKey: string | number;
  autoRotate: boolean;
  /** La vista está en pantalla: fuera de ella el render se detiene. */
  active: boolean;
  sea?: SeaTone;
  children: ReactNode;
}

export default function TravelCanvas3D({ amb, pose, poseKey, autoRotate, active, sea = "caribe", children }: TravelCanvasProps) {
  const atm = useRef<Atmos>({ night: 0 });
  const seaMat = useRef<THREE.MeshStandardMaterial | null>(null);
  return (
    <Canvas shadows dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ fov: 34, near: 0.5, far: 260, position: pose.pos }} gl={{ antialias: true, powerPreference: "high-performance" }}>
      <AtmosCtx.Provider value={atm}>
        <Atmosphere amb={amb} sea={sea} atm={atm} seaMat={seaMat} />
        <Environment resolution={64} frames={1}>
          <color attach="background" args={["#9FB3BA"]} />
          <Lightformer form="rect" intensity={2.2} color="#FFFFFF" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[24, 24, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#FFF1DC" position={[-10, 3, 6]} rotation-y={Math.PI / 2} scale={[10, 5, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#DCEBF0" position={[10, 3, -6]} rotation-y={-Math.PI / 2} scale={[10, 5, 1]} />
        </Environment>
        <Ocean matRef={seaMat} />
        <ContactShadows position={[0, 0.1, 0]} scale={34} resolution={512} blur={2.6} far={5} opacity={0.38} color="#1A232D" />
        <Suspense fallback={null}>{children}</Suspense>
        <Rig pose={pose} poseKey={poseKey} autoRotate={autoRotate} />
      </AtmosCtx.Provider>
    </Canvas>
  );
}
