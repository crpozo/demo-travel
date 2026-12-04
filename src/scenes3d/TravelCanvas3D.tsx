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
import { AtmosCtx, ShoreCtx, type Atmos, type ShoreField } from "./kit";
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
  dia: { sky: "#DCEBF1", top: "#8FBBD6", sun: "#FFF3DE", sunI: 2.6, sunPos: [9, 15, 8], hemiSky: "#F3F8F8", hemiGround: "#BDB8A6", hemiI: 0.9, env: 0.55, night: 0, sea: { caribe: "#17689A", turquesa: "#1F93AC" } },
  // Atardecer: sol bajo y anaranjado con poco relleno, para que haya sombra y volumen en vez de un velo pálido.
  atardecer: { sky: "#F3B98C", top: "#5E6F9A", sun: "#FF9550", sunI: 3.1, sunPos: [-14, 5.2, 9], hemiSky: "#E7B7A2", hemiGround: "#5F5158", hemiI: 0.4, env: 0.26, night: 0.14, sea: { caribe: "#2D5674", turquesa: "#3A8A96" } },
  noche: { sky: "#1A2130", top: "#06080D", sun: "#9FB6DC", sunI: 0.38, sunPos: [4, 16, -14], hemiSky: "#2B3652", hemiGround: "#11141B", hemiI: 0.38, env: 0.1, night: 1, sea: { caribe: "#0F2238", turquesa: "#12303F" } },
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

/** Luz de producto del crucero: sol más bajo, lateral y cálido, con menos relleno para que modele el casco. */
const WARM: Partial<Record<Amb, Partial<AmbSpec>>> = {
  dia: { sun: "#FFE6C2", sunI: 3, sunPos: [12, 9.5, 9], hemiI: 0.78 },
  atardecer: { sunI: 3.2, sunPos: [-14, 4.8, 8] },
};

function Atmosphere({ amb, sea, atm, seaMat }: { amb: Amb; sea: SeaTone; atm: { current: Atmos }; seaMat: { current: THREE.MeshPhysicalMaterial | null } }) {
  const scene = useThree((s) => s.scene);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const first = useRef(true);
  const sky = useMemo(() => ({ top: { value: new THREE.Color(AMB.dia.top) }, horizon: { value: new THREE.Color(AMB.dia.sky) } }), []);
  const to = useMemo(() => {
    const a: AmbSpec = sea === "caribe" ? { ...AMB[amb], ...WARM[amb] } : AMB[amb];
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

/** Relieve fino del agua: mapa de normales procedural y repetible (suma de ondas con números de onda enteros). */
function rippleTexture(): THREE.DataTexture {
  const N = 128,
    W: [number, number, number, number][] = [
      [2, 1, 1, 0.3],
      [-1, 3, 0.9, 1.7],
      [4, -1, 0.6, 4.1],
      [3, 5, 0.45, 2.2],
      [-6, 2, 0.4, 5.3],
      [7, -5, 0.3, 0.9],
      [-4, -9, 0.22, 3.4],
      [11, 6, 0.18, 1.1],
      [-13, 8, 0.12, 2.9],
    ],
    data = new Uint8Array(N * N * 4),
    TAU = Math.PI * 2;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const u = i / N,
        v = j / N;
      let dx = 0,
        dy = 0;
      for (const [kx, ky, a, ph] of W) {
        const c = Math.cos(TAU * (kx * u + ky * v) + ph) * a;
        dx += c * kx;
        dy += c * ky;
      }
      const nx = -dx * 0.045,
        ny = -dy * 0.045,
        l = Math.hypot(nx, ny, 1),
        o = (j * N + i) * 4;
      data[o] = Math.round((nx / l) * 127.5 + 127.5);
      data[o + 1] = Math.round((ny / l) * 127.5 + 127.5);
      data[o + 2] = Math.round((1 / l) * 127.5 + 127.5);
      data[o + 3] = 255;
    }
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(34, 34);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/* Sombreado del mar sobre el material físico: dos capas de ondas que se cruzan, reflejo del cielo
   en ángulo rasante, manchas de oleaje y, si la escena entrega su costa, bajío claro y espuma. */
const SEA_PARS = `
uniform float uTime; uniform vec3 uSky; uniform sampler2D uShore; uniform vec4 uShoreBox; uniform float uShoreOn;
varying vec3 vSeaPos; float seaFoam = 0.0;`;
const SEA_COLOR = `
{
  vec2 sp = vSeaPos.xz;
  vec3 seaV = normalize(cameraPosition - vSeaPos);
  float seaFr = pow(1.0 - clamp(seaV.y, 0.0, 1.0), 4.0);
  float day = clamp(dot(uSky, vec3(0.3333)), 0.0, 1.0);
  float sw = sin(sp.x * 0.21 + uTime * 0.12 + sin(sp.y * 0.17) * 1.3) * sin(sp.y * 0.19 - uTime * 0.09 + sin(sp.x * 0.13) * 1.1);
  diffuseColor.rgb *= 0.97 + 0.05 * sw;
  float sh = 0.0;
  vec2 suv = (sp - uShoreBox.xy) / uShoreBox.zw;
  if (uShoreOn > 0.5 && suv.x > 0.0 && suv.x < 1.0 && suv.y > 0.0 && suv.y < 1.0) {
    vec2 e = min(suv, 1.0 - suv);
    sh = texture2D(uShore, suv).r * smoothstep(0.0, 0.05, min(e.x, e.y));
  }
  vec3 shallow = mix(diffuseColor.rgb, vec3(0.36, 0.84, 0.8) * day, 0.8);
  diffuseColor.rgb = mix(diffuseColor.rgb, shallow, smoothstep(0.0, 0.92, sh));
  float wob = sin(sp.x * 3.1 + uTime * 0.7) * 0.5 + sin(sp.y * 2.7 - uTime * 0.5) * 0.5;
  float band = sin(sh * 15.0 - uTime * 1.1 + wob * 0.9);
  seaFoam = smoothstep(0.9, 0.985, sh + wob * 0.02) + smoothstep(0.78, 1.0, band) * smoothstep(0.45, 0.95, sh) * 0.5;
  seaFoam = clamp(seaFoam, 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.99, 0.98) * (0.3 + 0.7 * day), seaFoam * 0.9);
  diffuseColor.rgb = mix(diffuseColor.rgb, uSky, seaFr * 0.42 * (1.0 - seaFoam));
}`;
/* Oleaje en la tarjeta gráfica: la malla ya no se recalcula en cada fotograma. */
const SEA_WAVE_N = `
{ float wa = position.x * 0.55 + uTime * 0.85; float wb = position.z * 0.42 + position.x * 0.18 + uTime * 0.6;
  objectNormal = normalize(vec3(-(0.022 * cos(wa) + 0.0063 * cos(wb)), 1.0, -0.0147 * cos(wb))); }`;
const SEA_WAVE_P = `
transformed.y += sin(position.x * 0.55 + uTime * 0.85) * 0.04 + sin(position.z * 0.42 + position.x * 0.18 + uTime * 0.6) * 0.035;
vSeaPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`;
const SEA_NORMAL = `(texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0 + (texture2D( normalMap, vNormalMapUv.yx * 2.3 + vec2(uTime * 0.021, -uTime * 0.016) ).xyz * 2.0 - 1.0) * vec3(0.7, 0.7, 0.0))`;

/** Mar: malla amplia (se pierde en la niebla del horizonte) con oleaje discreto. */
function Ocean({ matRef, shore }: { matRef: { current: THREE.MeshPhysicalMaterial | null }; shore: { current: ShoreField | null } }) {
  const scene = useThree((s) => s.scene);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(420, 420, 120, 120);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const ripple = useMemo(rippleTexture, []);
  const rippleScale = useMemo(() => new THREE.Vector2(0.42, 0.42), []);
  const u = useMemo(() => {
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
    blank.needsUpdate = true;
    return { blank, uTime: { value: 0 }, uSky: { value: new THREE.Color(AMB.dia.sky) }, uShore: { value: blank as THREE.Texture }, uShoreBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uShoreOn: { value: 0 } };
  }, []);
  const compile = useMemo(
    () => (sh: { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string }) => {
      Object.assign(sh.uniforms, { uTime: u.uTime, uSky: u.uSky, uShore: u.uShore, uShoreBox: u.uShoreBox, uShoreOn: u.uShoreOn });
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime; varying vec3 vSeaPos;")
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>" + SEA_WAVE_N)
        .replace("#include <begin_vertex>", "#include <begin_vertex>" + SEA_WAVE_P);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>" + SEA_PARS)
        .replace("#include <color_fragment>", "#include <color_fragment>" + SEA_COLOR)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.85, seaFoam);")
        .replace("#include <normal_fragment_maps>", THREE.ShaderChunk.normal_fragment_maps.replace("vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;", "vec3 mapN = normalize(" + SEA_NORMAL + ");"));
    },
    [u],
  );
  useEffect(
    () => () => {
      geo.dispose();
      ripple.dispose();
      u.blank.dispose();
    },
    [geo, ripple, u],
  );
  useFrame(({ clock }) => {
    const bg = scene.background;
    if (bg instanceof THREE.Color) u.uSky.value.copy(bg);
    const f = shore.current;
    u.uShoreOn.value = f ? 1 : 0;
    u.uShore.value = f ? f.tex : u.blank;
    if (f) u.uShoreBox.value.set(f.box[0], f.box[1], f.box[2], f.box[3]);
    if (reducedMotion()) return;
    const t = clock.elapsedTime;
    u.uTime.value = t;
    ripple.offset.set(t * 0.011, t * 0.007);
  });
  return (
    <mesh geometry={geo} receiveShadow>
      <meshPhysicalMaterial ref={matRef} color={AMB.dia.sea.caribe} roughness={0.2} metalness={0.06} clearcoat={0.85} clearcoatRoughness={0.22} envMapIntensity={1.25} normalMap={ripple} normalScale={rippleScale} onBeforeCompile={compile} />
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
  // En marcos estrechos (móvil) la cámara se aleja para que el encuadre pedido quepa a lo ancho.
  const fit = useThree((s) => {
    const a = s.size.width / Math.max(1, s.size.height);
    return a >= 1.3 ? 1 : Math.min(2.7, Math.round((1.3 / a) * 10) / 10);
  });
  const to = useMemo(
    () => {
      const t = new THREE.Vector3(...pose.target);
      return { p: new THREE.Vector3(...pose.pos).sub(t).multiplyScalar(fit).add(t), t };
    },
    // `poseKey` identifica el encuadre; `pose` cambia de identidad en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [poseKey, fit],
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
  const shore = useRef<ShoreField | null>(null);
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
        <Ocean matRef={seaMat} shore={shore} />
        <ContactShadows position={[0, 0.1, 0]} scale={36} resolution={1024} blur={3} far={6} opacity={0.42} color="#1A232D" />
        <Suspense fallback={null}>
          <ShoreCtx.Provider value={shore}>{children}</ShoreCtx.Provider>
          <Ready k={readyKey} onReady={onReady} />
        </Suspense>
        <Rig pose={pose} poseKey={poseKey} autoRotate={autoRotate} snap={snap} onSettle={onSettle} />
      </AtmosCtx.Provider>
    </Canvas>
  );
}
