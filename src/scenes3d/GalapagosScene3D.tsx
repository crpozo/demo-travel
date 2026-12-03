/* Galápagos en yate: islas volcánicas en relieve, arcos elevados entre paradas
   y un yate que navega de isla en isla llevando la cámara consigo. */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { reducedMotion } from "@/lib/format";
import { GAL_STOPS, ISLANDS, type Island } from "@/views/explore3d/data";
import { C, GlowMaterial, Hotspot, Matte, NightLight, Paint, extrudeUp, noise2, smooth } from "./kit";
import { GAL_ANCHORS, GAL_LEGS, gx, gz, type Vec3 } from "./poses";

type P2 = [number, number];

/** Altura máxima de cada isla. */
const PEAK: Record<string, number> = { Isabela: 1.55, Santiago: 0.85, "Bartolomé": 0.42, "Santa Cruz": 1.05, Baltra: 0.2 };

const parsePath = (d: string): P2[] => {
  const n = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const out: P2[] = [];
  for (let i = 0; i + 1 < n.length; i += 2) out.push([gx(n[i]), gz(n[i + 1])]);
  return out;
};

/** Suaviza el contorno (Chaikin). */
const chaikin = (pts: P2[], times: number): P2[] => {
  let p = pts;
  for (let k = 0; k < times; k++) {
    const q: P2[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length];
      q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    p = q;
  }
  return p;
};

/** Distancia con signo al contorno: positiva dentro de la isla. */
function signedDist(x: number, z: number, poly: P2[]): number {
  let inside = false,
    best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[i],
      [bx, bz] = poly[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    const dx = bx - ax,
      dz = bz - az,
      t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))),
      d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) best = d;
  }
  return inside ? best : -best;
}

const WET = new THREE.Color("#CDBF9C"),
  SHORE = new THREE.Color("#EADFC2"),
  SCRUB = new THREE.Color("#93996C"),
  MID = new THREE.Color("#6F6B58"),
  LAVA = new THREE.Color("#433D38"),
  ASH = new THREE.Color("#5E5650");

/** Ruido fractal (3 octavas) en [0, 1]. */
const fbm = (x: number, z: number): number => noise2(x, z) * 0.55 + noise2(x * 2.1 + 7, z * 2.1 + 3) * 0.3 + noise2(x * 4.3 + 1, z * 4.3 + 11) * 0.15;

/** Relieve de una isla: campo de alturas a partir de la distancia a la costa, con caldera y ruido. */
function islandGeo(isl: Island): THREE.BufferGeometry {
  const poly = chaikin(parsePath(isl.d), 2),
    xs = poly.map((p) => p[0]),
    zs = poly.map((p) => p[1]),
    pad = 0.7,
    x0 = Math.min(...xs) - pad,
    x1 = Math.max(...xs) + pad,
    z0 = Math.min(...zs) - pad,
    z1 = Math.max(...zs) + pad,
    w = x1 - x0,
    d = z1 - z0,
    seg = Math.max(36, Math.min(120, Math.round(Math.max(w, d) / 0.07)));
  const g = new THREE.PlaneGeometry(w, d, seg, seg);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pos = g.attributes.position as THREE.BufferAttribute,
    sd = new Float32Array(pos.count);
  let maxD = 0.001;
  for (let i = 0; i < pos.count; i++) {
    sd[i] = signedDist(pos.getX(i), pos.getZ(i), poly);
    if (sd[i] > maxD) maxD = sd[i];
  }
  const peak = PEAK[isl.n] ?? 0.6,
    col = new Float32Array(pos.count * 3),
    c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      s = sd[i];
    let y: number,
      f = 0;
    if (s <= 0) {
      y = Math.max(-0.55, s * 0.7);
    } else {
      const u = Math.min(1, s / maxD),
        n = fbm(x * 1.3 + 3, z * 1.3 + 9),
        // Quebradas radiales: crestas de lava que bajan desde la cumbre.
        ridge = 1 - Math.abs(2 * noise2(x * 2.6 + 5, z * 2.6 + 2) - 1),
        cone = Math.pow(u, 1.35),
        caldera = u > 0.82 ? (u - 0.82) * 2.4 : 0;
      f = Math.max(0, cone * (0.7 + 0.55 * n) + ridge * u * (1 - u) * 0.45 - caldera);
      y = 0.02 + smooth(0, 0.2, s) * 0.06 + f * peak;
    }
    pos.setY(i, y);
    const v = (noise2(x * 6.5, z * 6.5) - 0.5) * 0.12;
    if (s <= 0.05) c.copy(WET);
    else if (f < 0.08) c.copy(WET).lerp(SHORE, smooth(0.05, 0.16, s));
    else if (f < 0.42) c.copy(SHORE).lerp(SCRUB, smooth(0.08, 0.2, f)).lerp(MID, smooth(0.25, 0.42, f));
    else c.copy(MID).lerp(LAVA, Math.min(1, (f - 0.42) / 0.38));
    if (f > 0.72) c.lerp(ASH, smooth(0.72, 1, f) * 0.6);
    c.offsetHSL(0, 0, v);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

const anchor = (i: number, y = 0): THREE.Vector3 => new THREE.Vector3(gx(GAL_ANCHORS[i][0]), y, gz(GAL_ANCHORS[i][1]));

/** Etiqueta de cada parada: [texto, altura del pin]. */
const PINS: [string, number][] = [
  ["1 · Baltra", 1.2],
  ["2 · Bartolomé", 1.1],
  ["3 · Santa Cruz", 1.5],
  ["4 · Isabela", 1.9],
];

function Yacht() {
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.42, -0.13);
    s.lineTo(0.16, -0.13);
    s.quadraticCurveTo(0.42, -0.1, 0.52, 0);
    s.quadraticCurveTo(0.42, 0.1, 0.16, 0.13);
    s.lineTo(-0.42, 0.13);
    s.closePath();
    return extrudeUp(s, 0.14);
  }, []);
  return (
    <group scale={1.6}>
      <mesh geometry={hull} position={[0, -0.03, 0]} castShadow>
        <Paint />
      </mesh>
      <mesh position={[-0.08, 0.17, 0]} castShadow>
        <boxGeometry args={[0.46, 0.11, 0.2]} />
        <Matte color={C.white} />
      </mesh>
      <mesh position={[-0.07, 0.175, 0]}>
        <boxGeometry args={[0.4, 0.05, 0.21]} />
        <GlowMaterial max={2.6} />
      </mesh>
      <mesh position={[-0.14, 0.265, 0]} castShadow>
        <boxGeometry args={[0.26, 0.07, 0.16]} />
        <Matte color={C.stone} />
      </mesh>
      <mesh position={[-0.14, 0.43, 0]}>
        <cylinderGeometry args={[0.008, 0.012, 0.28, 6]} />
        <Matte color={C.charcoal} />
      </mesh>
      <NightLight position={[0, 0.45, 0]} max={1.6} distance={2.6} />
    </group>
  );
}

interface Props {
  /** Día del recorrido (0 a 4). */
  day: number;
  jump: (i: number) => void;
  /** El yate llegó (o fue colocado) en la parada del día `i`. */
  onArrive: (i: number) => void;
}

export default function GalapagosScene3D({ day, jump, onArrive }: Props) {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const camera = useThree((s) => s.camera);
  const yacht = useRef<THREE.Group>(null);
  const nav = useRef({ at: -1, leg: -1, t: 0, dur: 3 });
  const arriveRef = useRef(onArrive);
  arriveRef.current = onArrive;

  const islands = useMemo(() => ISLANDS.map((isl) => ({ n: isl.n, geo: islandGeo(isl) })), []);
  const legs = useMemo(() => GAL_LEGS.map((pts) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(gx(x), 0, gz(y))), false, "centripetal")), []);
  const arcs = useMemo(
    () =>
      GAL_ANCHORS.slice(0, -1).map((_, i) => {
        const a = anchor(i, 0.2),
          b = anchor(i + 1, 0.2),
          m = a.clone().lerp(b, 0.5);
        m.y = 1.3 + a.distanceTo(b) * 0.2;
        return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 48, 0.028, 8, false);
      }),
    [],
  );
  useEffect(
    () => () => {
      islands.forEach((i) => i.geo.dispose());
      arcs.forEach((a) => a.dispose());
    },
    [islands, arcs],
  );

  const place = (p: THREE.Vector3, tan?: THREE.Vector3) => {
    const y = yacht.current;
    if (!y) return;
    y.position.set(p.x, y.position.y, p.z);
    if (tan) y.rotation.y = Math.atan2(-tan.z, tan.x);
  };

  // Cambio de día: navega si es la parada siguiente; si no, coloca el yate directamente.
  useEffect(() => {
    const n = nav.current;
    if (n.at === day && n.leg < 0) return;
    if (n.leg < 0 && n.at >= 0 && n.at === day - 1 && !reducedMotion()) {
      n.leg = n.at;
      n.t = 0;
      n.dur = Math.max(2.4, Math.min(5.5, legs[n.leg].getLength() * 0.5));
      return;
    }
    n.leg = -1;
    n.at = day;
    const leg = legs[Math.min(day, legs.length - 1)];
    place(anchor(day), leg.getTangentAt(day >= legs.length ? 1 : 0));
    arriveRef.current(day);
  }, [day, legs]);

  useFrame(({ clock }, dt) => {
    const y = yacht.current,
      n = nav.current;
    if (!y) return;
    if (!reducedMotion()) {
      y.position.y = 0.05 + Math.sin(clock.elapsedTime * 1.3) * 0.015;
      y.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.02;
    }
    if (n.leg < 0) return;
    n.t = Math.min(1, n.t + Math.min(dt, 0.1) / n.dur);
    const e = n.t < 0.5 ? 2 * n.t * n.t : 1 - Math.pow(-2 * n.t + 2, 2) / 2,
      curve = legs[n.leg],
      p = curve.getPointAt(e),
      dx = p.x - y.position.x,
      dz = p.z - y.position.z;
    place(p, curve.getTangentAt(Math.min(0.999, Math.max(0.001, e))));
    // La cámara acompaña al yate sin cambiar el ángulo elegido por el viajero.
    if (controls) {
      controls.target.x += dx;
      controls.target.z += dz;
      camera.position.x += dx;
      camera.position.z += dz;
    }
    if (n.t >= 1) {
      n.at = n.leg + 1;
      n.leg = -1;
      arriveRef.current(n.at);
    }
  });

  return (
    <group>
      {islands.map((isl) => (
        <mesh key={isl.n} geometry={isl.geo} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.94} metalness={0} envMapIntensity={0.6} />
        </mesh>
      ))}
      {arcs.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color={i < day ? C.pick : "#FBFAF5"} roughness={0.5} emissive={i < day ? C.pick : "#FBFAF5"} emissiveIntensity={i < day ? 0.55 : 0.18} transparent opacity={i < day ? 1 : 0.8} />
        </mesh>
      ))}
      {GAL_ANCHORS.slice(0, -1).map((_, i) => (
        <mesh key={"a" + i} position={anchor(i, 0.14).toArray() as Vec3}>
          <cylinderGeometry args={[0.11, 0.11, 0.05, 20]} />
          <Paint color={i <= day || day === 4 ? C.pick : C.white} />
        </mesh>
      ))}
      {PINS.map(([label, h], i) => {
        const a = anchor(i, h);
        return (
          <Hotspot key={i} position={[a.x, a.y, a.z]} on={day === i || (i === 0 && day === 4)} onPick={() => jump(i)} label={`Día ${i + 1}: ${GAL_STOPS[i].isla}`}>
            {label}
          </Hotspot>
        );
      })}
      <group ref={yacht} position={[anchor(0).x, 0.05, anchor(0).z]}>
        <Yacht />
      </group>
    </group>
  );
}
