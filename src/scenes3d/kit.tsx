/* Piezas compartidas por las escenas 3D: ambiente, materiales que se encienden de noche,
   hotspots sobrios y utilidades de modelado procedural. */
import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Vec3 } from "./poses";
import { PICK, PICK_TINT } from "@/lib/brand";

/** Estado del ambiente que el escenario interpola en cada frame. */
export interface Atmos {
  /** 0 = día · 1 = noche cerrada. */
  night: number;
}
export const AtmosCtx = createContext<{ current: Atmos }>({ current: { night: 0 } });

/** Costa de la escena para el mar: textura con la cercanía a tierra (1 en la orilla, 0 mar adentro)
    y el rectángulo del mundo que cubre. El océano la usa para aclarar el bajío y dibujar la espuma. */
export interface ShoreField {
  tex: THREE.Texture;
  /** x0, z0, ancho y fondo en coordenadas de escena. */
  box: [number, number, number, number];
}
export const ShoreCtx = createContext<{ current: ShoreField | null }>({ current: null });

/** Hornea la costa: `dist` es la distancia con signo a la orilla (positiva en tierra). */
export function shoreField(box: [number, number, number, number], dist: (x: number, z: number) => number, reach = 1.5, N = 160): ShoreField {
  const data = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const d = dist(box[0] + ((i + 0.5) / N) * box[2], box[1] + ((j + 0.5) / N) * box[3]),
        v = Math.round(Math.max(0, Math.min(1, 1 + d / reach)) * 255),
        o = (j * N + i) * 4;
      data[o] = data[o + 1] = data[o + 2] = v;
      data[o + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return { tex, box };
}

/** Entrega la costa de la escena al océano mientras la escena está montada. `field` se hornea una sola
    vez por escena (caché de módulo) para que volver a la pestaña no repita el cálculo. */
export function useShore(field: ShoreField) {
  const ctx = useContext(ShoreCtx);
  useEffect(() => {
    ctx.current = field;
    return () => {
      if (ctx.current === field) ctx.current = null;
    };
  }, [ctx, field]);
}

/* ---------- paleta de maqueta ---------- */
export const C = {
  white: "#F6F4EE",
  stone: "#E7E3D8",
  teak: "#D6C8B0",
  charcoal: "#39434D",
  glass: "#93A6AE",
  warm: "#FFC47A",
  pool: "#5FBFC0",
  poolGlow: "#7FE3E0",
  pick: PICK,
  pickTint: PICK_TINT,
  sage: "#9AA994",
  sand: "#E6DCC4",
} as const;

interface GlowProps {
  color?: string;
  glow?: string;
  /** Intensidad emisiva con noche cerrada. */
  max?: number;
  /** Intensidad emisiva de día. */
  base?: number;
  roughness?: number;
  metalness?: number;
  transparent?: boolean;
  opacity?: number;
}

/** Vidrio / agua que emite luz cálida al anochecer (PBR con capa de barniz). */
export function GlowMaterial({ color = C.glass, glow = C.warm, max = 2.4, base = 0, roughness = 0.25, metalness = 0.1, transparent, opacity }: GlowProps) {
  const ref = useRef<THREE.MeshPhysicalMaterial>(null);
  const atm = useContext(AtmosCtx);
  useFrame(() => {
    if (ref.current) ref.current.emissiveIntensity = base + atm.current.night * max;
  });
  return <meshPhysicalMaterial ref={ref} color={color} emissive={glow} emissiveIntensity={base} roughness={roughness} metalness={metalness} clearcoat={0.6} clearcoatRoughness={0.12} envMapIntensity={1.2} transparent={transparent} opacity={opacity} />;
}

/** Luz puntual cálida que solo existe de noche. */
export function NightLight({ position, color = C.warm, max = 6, distance = 7 }: { position: Vec3; color?: string; max?: number; distance?: number }) {
  const ref = useRef<THREE.PointLight>(null);
  const atm = useContext(AtmosCtx);
  useFrame(() => {
    if (ref.current) ref.current.intensity = atm.current.night * atm.current.night * max;
  });
  return <pointLight ref={ref} position={position} color={color} intensity={0} distance={distance} decay={1.6} />;
}

/** Material de maqueta PBR: base satinada con barniz leve para que la luz modele los volúmenes. */
export function Matte({ color = C.white, roughness = 0.62, metalness = 0, coat = 0.25 }: { color?: string; roughness?: number; metalness?: number; coat?: number }) {
  return <meshPhysicalMaterial color={color} roughness={roughness} metalness={metalness} clearcoat={coat} clearcoatRoughness={0.35} envMapIntensity={0.9} />;
}

/** Pintura de casco: blanca o naval, con barniz brillante. */
export function Paint({ color = C.white, roughness = 0.32 }: { color?: string; roughness?: number }) {
  return <meshPhysicalMaterial color={color} roughness={roughness} metalness={0.05} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={1.1} />;
}

/** Metal cepillado para barandales y mástiles. */
export function Metal({ color = "#C9CED3", roughness = 0.28 }: { color?: string; roughness?: number }) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={0.85} envMapIntensity={1.2} />;
}

interface HotspotProps {
  position: Vec3;
  on?: boolean;
  onPick: () => void;
  label?: string;
  /** Altura (en unidades de escena) entre la etiqueta y lo que señala. */
  drop?: number;
  children: ReactNode;
}

/** Etiqueta HTML anclada a un punto de la escena. Con `drop`, un asta baja hasta lo que señala para que no quede flotando. */
export function Hotspot({ position, on, onPick, label, drop = 0, children }: HotspotProps) {
  return (
    <group position={position}>
      <Html zIndexRange={[20, 0]} style={{ width: 0, height: 0 }}>
        <button className="pin3d wide" data-on={on ? "1" : "0"} aria-pressed={!!on} aria-label={label} onClick={onPick}>
          {children}
        </button>
        <span className="stem3d" />
      </Html>
      {drop > 0 && (
        <>
          <mesh position={[0, -drop / 2, 0]}>
            <cylinderGeometry args={[0.011, 0.011, drop, 8]} />
            <meshBasicMaterial color={on ? C.pick : "#14140F"} />
          </mesh>
          <mesh position={[0, -drop, 0]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshBasicMaterial color={on ? C.pick : "#14140F"} />
          </mesh>
        </>
      )}
    </group>
  );
}

const setCursor = (e: ThreeEvent<PointerEvent>, c: string) => {
  const t = e.nativeEvent.target;
  if (t instanceof HTMLElement) t.style.cursor = c;
};

/** Props de malla clicable: ignora el clic si el gesto fue un arrastre de cámara. */
export const pickProps = (fn: () => void) => ({
  onClick: (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return;
    fn();
  },
  onPointerOver: (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setCursor(e, "pointer");
  },
  onPointerOut: (e: ThreeEvent<PointerEvent>) => setCursor(e, ""),
});

/* ---------- modelado ---------- */
/** Extruye una planta (plano XY) hacia arriba: la altura queda en Y, de 0 a `h`. */
export function extrudeUp(shape: THREE.Shape, h: number, steps = 1): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 18, steps });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Ruido de valor determinista en [0, 1]. */
export function noise2(x: number, y: number): number {
  const h = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const xi = Math.floor(x),
    yi = Math.floor(y),
    xf = x - xi,
    yf = y - yi,
    u = xf * xf * (3 - 2 * xf),
    v = yf * yf * (3 - 2 * yf);
  return h(xi, yi) * (1 - u) * (1 - v) + h(xi + 1, yi) * u * (1 - v) + h(xi, yi + 1) * (1 - u) * v + h(xi + 1, yi + 1) * u * v;
}

export const smooth = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Coloca instancias (posición + escala opcional) en una InstancedMesh. */
export function placeInstances(mesh: THREE.InstancedMesh | null, items: { p: Vec3; s?: Vec3; ry?: number }[]) {
  if (!mesh) return;
  const o = new THREE.Object3D();
  items.forEach((it, i) => {
    o.position.set(it.p[0], it.p[1], it.p[2]);
    o.rotation.set(0, it.ry || 0, 0);
    if (it.s) o.scale.set(it.s[0], it.s[1], it.s[2]);
    else o.scale.set(1, 1, 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.count = items.length;
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}

export interface Clone {
  p: Vec3;
  s?: Vec3;
  ry?: number;
}

/** Repite una geometría (hijos: geometría + material) en las posiciones dadas. `items` debe ser estable. */
export function Clones({ items, children }: { items: Clone[]; children: ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => placeInstances(ref.current, items), [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      {children}
    </instancedMesh>
  );
}
