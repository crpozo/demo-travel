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
  /** Horizonte: también es el color de la niebla, para que el mar se funda con el cielo. */
  sky: string;
  /** Cénit del cielo. */
  top: string;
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
  dia: { sky: "#E4EDEF", top: "#B7D0DC", sun: "#FFF3DE", sunI: 2.5, sunPos: [9, 15, 8], hemiSky: "#F3F8F8", hemiGround: "#BDB8A6", hemiI: 0.95, env: 0.55, night: 0, sea: { caribe: "#7DB2BC", turquesa: "#5CB7BB" } },
  atardecer: { sky: "#F4D7BC", top: "#B9AFA8", sun: "#FFAE6C", sunI: 2.1, sunPos: [-15, 4.4, 7], hemiSky: "#F6DBC4", hemiGround: "#A38C7E", hemiI: 0.6, env: 0.4, night: 0.32, sea: { caribe: "#8FA6AA", turquesa: "#86ABA8" } },
  noche: { sky: "#1A2130", top: "#06080D", sun: "#9FB6DC", sunI: 0.38, sunPos: [4, 16, -14], hemiSky: "#2B3652", hemiGround: "#11141B", hemiI: 0.38, env: 0.1, night: 1, sea: { caribe: "#15263A", turquesa: "#12303F" } },
};

/** Luces, cielo y niebla que se interpolan hacia el ambiente elegido. */
/** Cúpula de cielo con degradado cénit → horizonte (sin niebla propia). Sin tone mapping, igual que
    la niebla (three.js la aplica después del tone mapping): así el horizonte empalma sin franja. */
const SKY_VS = `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SKY_FS = `uniform vec3 top; uniform vec3 horizon; varying vec3 vDir;
void main(){ float h = clamp(vDir.y, 0.0, 1.0); float t = smoothstep(0.02, 0.75, h); gl_FragColor = vec4(mix(horizon, top, t), 1.0);
#include <colorspace_fragment>
}`;

function Sky({ uniforms }: { uniforms: { top: { value: THREE.Color }; horizon: { value: THREE.Color } } }) {
  return (
    <mesh scale={190} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial side={THREE.BackSide} depthWrite={false} fog={false} uniforms={uniforms} vertexShader={SKY_VS} fragmentShader={SKY_FS} />
    </mesh>
  );
}

function Atmosphere({ amb, sea, atm, seaMat }: { amb: Amb; sea: SeaTone; atm: { current: Atmos }; seaMat: { current: THREE.MeshPhysicalMaterial | null } }) {
  const scene = useThree((s) => s.scene);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const first = useRef(true);
  const sky = useMemo(() => ({ top: { value: new THREE.Color(AMB.dia.top) }, horizon: { value: new THREE.Color(AMB.dia.sky) } }), []);
  const to = useMemo(() => {
    const a = AMB[amb];
    return { a, top: new THREE.Color(a.top), sky: new THREE.Color(a.sky), sun: new THREE.Color(a.sun), hs: new THREE.Color(a.hemiSky), hg: new THREE.Color(a.hemiGround), sea: new THREE.Color(a.sea[sea]), pos: new THREE.Vector3(...a.sunPos) };
  }, [amb, sea]);
  useFrame((_, dt) => {
    const k = first.current || reducedMotion() ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 2.4);
    first.current = false;
    const bg = scene.background,
      fog = scene.fog;
    if (bg instanceof THREE.Color) bg.lerp(to.sky, k);
    if (fog instanceof THREE.Fog && bg instanceof THREE.Color) fog.color.copy(bg);
    sky.horizon.value.lerp(to.sky, k);
    sky.top.value.lerp(to.top, k);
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
      <fog attach="fog" args={[AMB.dia.sky, 30, 118]} />
      <Sky uniforms={sky} />
      <hemisphereLight ref={hemi} args={[AMB.dia.hemiSky, AMB.dia.hemiGround, AMB.dia.hemiI]} />
      <directionalLight ref={sun} position={AMB.dia.sunPos} intensity={AMB.dia.sunI} color={AMB.dia.sun} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={6}>
        <orthographicCamera attach="shadow-camera" args={[-16, 16, 16, -16, 1, 60]} />
      </directionalLight>
    </>
  );
}

/** Mar: malla amplia (se pierde en la niebla del horizonte) con oleaje discreto en cada frame. */
function Ocean({ matRef }: { matRef: { current: THREE.MeshPhysicalMaterial | null } }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(420, 420, 120, 120);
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
      <meshPhysicalMaterial ref={matRef} color={AMB.dia.sea.caribe} roughness={0.26} metalness={0.06} clearcoat={0.7} clearcoatRoughness={0.32} envMapIntensity={1.15} />
    </mesh>
  );
}

/** Cámara orbital con amortiguación y transición suave hacia el encuadre pedido. */
function Rig({ pose, poseKey, autoRotate, snap, onSettle }: { pose: CamPose; poseKey: string | number; autoRotate: boolean; snap: boolean; onSettle?: () => void }) {
  const settle = useRef(onSettle);
  settle.current = onSettle;
  const jump = useRef(snap);
  jump.current = snap;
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
    if (first.current || jump.current || reducedMotion()) {
      first.current = false;
      camera.position.copy(to.p);
      ctl.current?.target.copy(to.t);
      ctl.current?.update();
      anim.current = 0;
      settle.current?.();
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
    if (anim.current <= 0) settle.current?.();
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
        if (anim.current > 0) settle.current?.();
        anim.current = 0;
      }}
    />
  );
}

/** Avisa cuando la escena ya dibujó (dos fotogramas con su contenido montado) para la clave dada. */
function Ready({ k, onReady }: { k: string | number; onReady?: (k: string | number) => void }) {
  const n = useRef(0);
  const last = useRef(k);
  useFrame(() => {
    if (last.current !== k) {
      last.current = k;
      n.current = 0;
    }
    if (n.current < 2 && ++n.current === 2) onReady?.(k);
  });
  return null;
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
  /** El encuadre se aplica sin transición (punto de partida de una entrada). */
  snap?: boolean;
  /** Cada clave nueva vuelve a avisar con `onReady` cuando la escena ha dibujado. */
  readyKey?: string | number;
  onReady?: (k: string | number) => void;
  /** La cámara llegó al encuadre pedido (o el viajero tomó el control). */
  onSettle?: () => void;
  children: ReactNode;
}

export default function TravelCanvas3D({ amb, pose, poseKey, autoRotate, active, sea = "caribe", snap = false, readyKey = 0, onReady, onSettle, children }: TravelCanvasProps) {
  const atm = useRef<Atmos>({ night: 0 });
  const seaMat = useRef<THREE.MeshPhysicalMaterial | null>(null);
  return (
    <Canvas shadows="soft" dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ fov: 34, near: 0.5, far: 420, position: pose.pos }} gl={{ antialias: true, powerPreference: "high-performance" }}>
      <AtmosCtx.Provider value={atm}>
        <Atmosphere amb={amb} sea={sea} atm={atm} seaMat={seaMat} />
        <Environment resolution={64} frames={1}>
          <color attach="background" args={["#9FB3BA"]} />
          <Lightformer form="rect" intensity={2.2} color="#FFFFFF" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[24, 24, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#FFF1DC" position={[-10, 3, 6]} rotation-y={Math.PI / 2} scale={[10, 5, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#DCEBF0" position={[10, 3, -6]} rotation-y={-Math.PI / 2} scale={[10, 5, 1]} />
        </Environment>
        <Ocean matRef={seaMat} />
        <ContactShadows position={[0, 0.1, 0]} scale={36} resolution={1024} blur={3} far={6} opacity={0.42} color="#1A232D" />
        <Suspense fallback={null}>
          {children}
          <Ready k={readyKey} onReady={onReady} />
        </Suspense>
        <Rig pose={pose} poseKey={poseKey} autoRotate={autoRotate} snap={snap} onSettle={onSettle} />
      </AtmosCtx.Provider>
    </Canvas>
  );
}
