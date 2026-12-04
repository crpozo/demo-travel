/* Fauna y flora de Galápagos en figuras pequeñas, a la medida del yate (nunca más grandes que él): iguanas marinas, lobos marinos, tortugas gigantes,
   piqueros de patas azules, pelícanos en vuelo, tortugas marinas y cactus. Todo procedural. */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { reducedMotion } from "@/lib/format";
import { Clones, Matte, type Clone } from "./kit";
import type { Vec3 } from "./poses";

/** Punto sobre el terreno: posición y rumbo (radianes, 0 = este, π/2 = sur). */
export interface Spot {
  p: Vec3;
  a: number;
}
/** Busca un punto de la isla `isla` hacia el rumbo `deg`, a `inset` de la orilla. */
export type SpotFinder = (isla: string, deg: number, inset: number) => Spot;

const HALF = Math.PI / 2;
const FUR = "#6A5443",
  SCALE = "#3B3F3C",
  SHELL = "#5A5744",
  ROCK = "#4A4541";

function Iguana({ s }: { s: Spot }) {
  const crest = useMemo<Clone[]>(() => Array.from({ length: 8 }, (_, i): Clone => ({ p: [-0.16 + i * 0.05, 0.172 - Math.abs(i - 3.5) * 0.006, 0] })), []);
  return (
    <group position={s.p} rotation-y={-s.a} scale={0.5}>
      <mesh position={[0, 0.09, 0]} rotation-z={HALF} castShadow>
        <capsuleGeometry args={[0.07, 0.22, 6, 12]} />
        <Matte color={SCALE} roughness={0.8} coat={0.1} />
      </mesh>
      <mesh position={[0.23, 0.125, 0]} scale={[1.3, 0.85, 0.95]} castShadow>
        <sphereGeometry args={[0.062, 12, 10]} />
        <Matte color={SCALE} roughness={0.8} coat={0.1} />
      </mesh>
      <mesh position={[-0.36, 0.06, 0]} rotation-z={HALF} castShadow>
        <coneGeometry args={[0.05, 0.4, 8]} />
        <Matte color={SCALE} roughness={0.8} coat={0.1} />
      </mesh>
      {[-1, 1].flatMap((z) =>
        [-0.1, 0.12].map((x) => (
          <mesh key={x + ":" + z} position={[x, 0.04, z * 0.09]} rotation-x={z * 0.6} castShadow>
            <boxGeometry args={[0.04, 0.1, 0.04]} />
            <Matte color={SCALE} roughness={0.8} coat={0.1} />
          </mesh>
        )),
      )}
      <Clones items={crest}>
        <coneGeometry args={[0.013, 0.055, 4]} />
        <Matte color="#9A9D92" roughness={0.7} coat={0} />
      </Clones>
    </group>
  );
}

function SeaLion({ s, k = 1 }: { s: Spot; k?: number }) {
  return (
    <group position={s.p} rotation-y={-s.a} scale={0.55 * k}>
      <mesh position={[0, 0.085, 0]} rotation-z={0.1} scale={[2.4, 0.85, 1]} castShadow>
        <sphereGeometry args={[0.1, 16, 12]} />
        <Matte color={FUR} roughness={0.45} coat={0.7} />
      </mesh>
      <mesh position={[0.2, 0.2, 0]} rotation-z={-0.55} castShadow>
        <capsuleGeometry args={[0.068, 0.14, 6, 12]} />
        <Matte color={FUR} roughness={0.45} coat={0.7} />
      </mesh>
      <mesh position={[0.275, 0.33, 0]} castShadow>
        <sphereGeometry args={[0.062, 12, 10]} />
        <Matte color={FUR} roughness={0.45} coat={0.7} />
      </mesh>
      <mesh position={[0.345, 0.32, 0]} rotation-z={-HALF}>
        <coneGeometry args={[0.034, 0.08, 8]} />
        <Matte color="#55432F" roughness={0.5} coat={0.5} />
      </mesh>
      {[-1, 1].map((z) => (
        <group key={z}>
          <mesh position={[0.15, 0.02, z * 0.11]} rotation-y={-z * 0.6} castShadow>
            <boxGeometry args={[0.14, 0.022, 0.06]} />
            <Matte color="#55432F" roughness={0.5} coat={0.5} />
          </mesh>
          <mesh position={[-0.27, 0.02, z * 0.045]} rotation-y={z * 0.35}>
            <boxGeometry args={[0.13, 0.02, 0.05]} />
            <Matte color="#55432F" roughness={0.5} coat={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Tortoise({ s }: { s: Spot }) {
  return (
    <group position={s.p} rotation-y={-s.a} scale={0.6}>
      <mesh position={[0, 0.07, 0]} scale={[1.18, 0.95, 1]} castShadow>
        <sphereGeometry args={[0.16, 20, 12, 0, Math.PI * 2, 0, HALF]} />
        <Matte color={SHELL} roughness={0.7} coat={0.35} />
      </mesh>
      <mesh position={[0, 0.06, 0]} scale={[1.18, 1, 1]}>
        <cylinderGeometry args={[0.16, 0.15, 0.04, 20]} />
        <Matte color="#77735A" roughness={0.8} coat={0} />
      </mesh>
      {[-1, 1].flatMap((z) =>
        [-0.11, 0.11].map((x) => (
          <mesh key={x + ":" + z} position={[x, 0.035, z * 0.1]} castShadow>
            <cylinderGeometry args={[0.036, 0.042, 0.08, 8]} />
            <Matte color="#4A4A40" roughness={0.85} coat={0} />
          </mesh>
        )),
      )}
      <mesh position={[0.22, 0.13, 0]} rotation-z={-0.9}>
        <capsuleGeometry args={[0.028, 0.1, 4, 8]} />
        <Matte color="#4A4A40" roughness={0.85} coat={0} />
      </mesh>
      <mesh position={[0.285, 0.185, 0]}>
        <sphereGeometry args={[0.04, 10, 8]} />
        <Matte color="#4A4A40" roughness={0.85} coat={0} />
      </mesh>
    </group>
  );
}

/** Piquero de patas azules sobre una roca de lava. */
function Booby({ s }: { s: Spot }) {
  return (
    <group position={s.p} rotation-y={-s.a} scale={0.5}>
      <mesh position={[0, 0.03, 0]} scale={[1.2, 0.6, 1]} castShadow>
        <dodecahedronGeometry args={[0.14, 0]} />
        <Matte color={ROCK} roughness={0.9} coat={0} />
      </mesh>
      <group position={[0, 0.1, 0]}>
        <mesh position={[0, 0.2, 0]} scale={[0.9, 1.35, 0.9]} castShadow>
          <sphereGeometry args={[0.08, 12, 10]} />
          <Matte color="#F3F1EA" />
        </mesh>
        <mesh position={[-0.025, 0.2, 0]} scale={[0.75, 1.2, 0.98]}>
          <sphereGeometry args={[0.082, 12, 10]} />
          <Matte color="#5B4A3C" roughness={0.8} coat={0} />
        </mesh>
        <mesh position={[0.02, 0.35, 0]}>
          <sphereGeometry args={[0.05, 10, 8]} />
          <Matte color="#D9D2C2" />
        </mesh>
        <mesh position={[0.095, 0.34, 0]} rotation-z={-HALF}>
          <coneGeometry args={[0.018, 0.1, 6]} />
          <Matte color="#6F8791" />
        </mesh>
        {[-1, 1].map((z) => (
          <mesh key={z} position={[0.035, 0.035, z * 0.04]}>
            <boxGeometry args={[0.08, 0.018, 0.05]} />
            <Matte color="#3AA3D9" roughness={0.4} coat={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Pelican() {
  return (
    <group scale={0.42}>
      <mesh scale={[1.9, 0.8, 0.9]} castShadow>
        <sphereGeometry args={[0.09, 12, 10]} />
        <Matte color="#7A6F62" roughness={0.8} coat={0} />
      </mesh>
      <mesh position={[0.2, 0.05, 0]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <Matte color="#EDE6D2" />
      </mesh>
      <mesh position={[0.35, 0.015, 0]} rotation-z={-HALF - 0.12}>
        <coneGeometry args={[0.024, 0.24, 6]} />
        <Matte color="#C9A45C" />
      </mesh>
      <mesh position={[-0.2, 0, 0]}>
        <boxGeometry args={[0.1, 0.012, 0.09]} />
        <Matte color="#5E564C" roughness={0.8} coat={0} />
      </mesh>
      {[-1, 1].map((z) => (
        <group key={z} name={z < 0 ? "wingL" : "wingR"} position={[0, 0.03, z * 0.06]}>
          <mesh position={[-0.01, 0, z * 0.22]} castShadow>
            <boxGeometry args={[0.17, 0.012, 0.44]} />
            <Matte color="#5E564C" roughness={0.8} coat={0} />
          </mesh>
          <mesh position={[-0.03, 0, z * 0.5]} rotation-y={z * 0.35}>
            <boxGeometry args={[0.11, 0.01, 0.2]} />
            <Matte color="#4B443C" roughness={0.8} coat={0} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SeaTurtle() {
  return (
    <group scale={0.6}>
      <mesh scale={[1.25, 0.38, 1]}>
        <sphereGeometry args={[0.11, 14, 10]} />
        <Matte color="#4E7D69" roughness={0.4} coat={0.8} />
      </mesh>
      <mesh position={[0.165, 0, 0]}>
        <sphereGeometry args={[0.036, 8, 8]} />
        <Matte color="#6E9A80" roughness={0.4} coat={0.8} />
      </mesh>
      {[-1, 1].map((z) => (
        <group key={z}>
          <mesh name={z < 0 ? "finL" : "finR"} position={[0.07, 0, z * 0.14]} rotation-y={-z * 0.55}>
            <boxGeometry args={[0.055, 0.012, 0.18]} />
            <Matte color="#6E9A80" roughness={0.4} coat={0.8} />
          </mesh>
          <mesh position={[-0.12, 0, z * 0.08]} rotation-y={z * 0.6}>
            <boxGeometry args={[0.04, 0.01, 0.09]} />
            <Matte color="#6E9A80" roughness={0.4} coat={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Órbitas de los animales que se mueven: [cx, cz, radio, altura, velocidad, fase]. */
const FLIGHTS: [number, number, number, number, number, number][] = [
  [1.6, 0.4, 2.2, 1.5, 0.22, 0],
  [1.6, 0.4, 2.4, 1.62, 0.22, 0.22],
  [-3.6, 1.2, 2, 1.75, -0.18, 2.1],
];
const SWIMS: [number, number, number, number, number, number][] = [
  [-1.2, 3.4, 0.9, 0.05, 0.3, 0],
  [5.6, 1.6, 0.7, 0.05, -0.34, 1.4],
  [0.2, -2.6, 0.8, 0.05, 0.28, 3],
];

const orbit = (g: THREE.Object3D, [cx, cz, r, y, w, ph]: [number, number, number, number, number, number], t: number, bob: number) => {
  const th = ph + t * w,
    dir = Math.sign(w);
  g.position.set(cx + Math.cos(th) * r, y + bob, cz + Math.sin(th) * r);
  g.rotation.y = -Math.atan2(Math.cos(th) * dir, -Math.sin(th) * dir);
};

export function GalapagosFauna({ spot }: { spot: SpotFinder }) {
  const birds = useRef<(THREE.Group | null)[]>([]);
  const turtles = useRef<(THREE.Group | null)[]>([]);
  const land = useMemo(
    () => ({
      iguanas: [spot("Isabela", 62, 0.14), spot("Isabela", 96, 0.2), spot("Santiago", 80, 0.12), spot("Santiago", 130, 0.16), spot("Santa Cruz", 150, 0.14), spot("Isabela", 15, 0.16)],
      lions: [spot("Santa Cruz", 72, 0.1), spot("Santa Cruz", 58, 0.13), spot("Baltra", 140, 0.08), spot("Isabela", 125, 0.1)],
      tortoises: [spot("Santa Cruz", 215, 0.62), spot("Santa Cruz", 20, 0.5), spot("Isabela", 40, 0.55)],
      boobies: [spot("Bartolomé", 100, 0.05), spot("Baltra", 20, 0.1), spot("Santiago", 20, 0.1), spot("Isabela", 170, 0.12)],
    }),
    [spot],
  );
  // Cactus y matorral en la franja baja de cada isla.
  const flora = useMemo(() => {
    const trunks: Clone[] = [],
      pads: Clone[] = [],
      scrub: Clone[] = [];
    const add = (isla: string, n: number, inset: number, off: number) => {
      for (let i = 0; i < n; i++) {
        const s = spot(isla, off + (i * 360) / n + ((i * 47) % 23), inset + ((i * 13) % 5) * 0.04),
          [x, y, z] = s.p,
          k = (0.85 + ((i * 7) % 5) * 0.09) * 0.6;
        if (i % 3 === 2) {
          scrub.push({ p: [x, y + 0.03, z], s: [k * 1.3, k * 0.75, k * 1.2], ry: i });
          continue;
        }
        trunks.push({ p: [x, y + 0.09 * k, z], s: [k, k, k] });
        pads.push({ p: [x + 0.035 * k, y + 0.24 * k, z], s: [k, k * 1.4, k * 0.42], ry: i * 0.9 }, { p: [x - 0.045 * k, y + 0.31 * k, z + 0.01], s: [k * 0.8, k * 1.2, k * 0.4], ry: i * 0.9 + 0.7 });
      }
    };
    add("Isabela", 16, 0.3, 8);
    add("Santa Cruz", 14, 0.28, 20);
    add("Santiago", 8, 0.22, 5);
    add("Baltra", 4, 0.1, 40);
    return { trunks, pads, scrub };
  }, [spot]);

  useFrame(({ clock }) => {
    if (reducedMotion()) return;
    const t = clock.elapsedTime;
    birds.current.forEach((g, i) => {
      if (!g) return;
      orbit(g, FLIGHTS[i], t, Math.sin(t * 0.7 + i) * 0.06);
      // Aleteo pausado y planeo, como vuelan los pelícanos.
      const flap = Math.max(0, Math.sin(t * 0.9 + i * 1.7)) * Math.sin(t * 6 + i) * 0.5 + 0.12;
      const l = g.getObjectByName("wingL"),
        r = g.getObjectByName("wingR");
      if (l) l.rotation.x = flap;
      if (r) r.rotation.x = -flap;
    });
    turtles.current.forEach((g, i) => {
      if (!g) return;
      orbit(g, SWIMS[i], t, Math.sin(t * 1.1 + i * 2) * 0.012);
      const f = Math.sin(t * 2.2 + i) * 0.45;
      const l = g.getObjectByName("finL"),
        r = g.getObjectByName("finR");
      if (l) l.rotation.x = f;
      if (r) r.rotation.x = -f;
    });
  });

  return (
    <group>
      {land.iguanas.map((s, i) => (
        <Iguana key={i} s={s} />
      ))}
      {land.lions.map((s, i) => (
        <SeaLion key={i} s={s} k={i % 2 ? 0.8 : 1} />
      ))}
      {land.tortoises.map((s, i) => (
        <Tortoise key={i} s={s} />
      ))}
      {land.boobies.map((s, i) => (
        <Booby key={i} s={s} />
      ))}
      {FLIGHTS.map((f, i) => (
        <group
          key={i}
          ref={(g) => {
            birds.current[i] = g;
            if (g && !g.userData.set) {
              g.userData.set = true;
              orbit(g, f, 0, 0);
            }
          }}
        >
          <Pelican />
        </group>
      ))}
      {SWIMS.map((f, i) => (
        <group
          key={i}
          ref={(g) => {
            turtles.current[i] = g;
            if (g && !g.userData.set) {
              g.userData.set = true;
              orbit(g, f, 0, 0);
            }
          }}
        >
          <SeaTurtle />
        </group>
      ))}
      <Clones items={flora.trunks}>
        <cylinderGeometry args={[0.022, 0.03, 0.18, 7]} />
        <Matte color="#8A6F52" roughness={0.9} coat={0} />
      </Clones>
      <Clones items={flora.pads}>
        <sphereGeometry args={[0.07, 10, 8]} />
        <Matte color="#7C9463" roughness={0.75} coat={0.1} />
      </Clones>
      <Clones items={flora.scrub}>
        <icosahedronGeometry args={[0.09, 1]} />
        <Matte color="#8E9A70" roughness={0.9} coat={0} />
      </Clones>
    </group>
  );
}
