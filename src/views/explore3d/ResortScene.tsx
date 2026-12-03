/* Escena "Resort & Suite": playa, villas, edificio boutique y piscina con club de playa. */
import { fmt } from "@/lib/format";
import { ZONE_PINS, ZONES, type Cam, type ClickGuard, type Zone, type ZoneId } from "./data";
import { Billboard, Box, Layer } from "./primitives";

interface ResortSceneProps {
  cam: Cam;
  zone: ZoneId;
  click: ClickGuard;
  pickZone: (z: Zone) => void;
}

export function ResortScene({ cam, zone, click, pickZone }: ResortSceneProps) {
  const zsel = (id: ZoneId) => zone === id;
  return (
    <>
      <Layer w={820} h={520} z={-2}>
        <svg width="820" height="520" aria-hidden="true">
          <rect width="820" height="520" rx="18" style={{ fill: "var(--land2)" }} />
          <rect width="820" height="150" rx="18" style={{ fill: "var(--sea)" }} />
          <rect y="130" width="820" height="20" style={{ fill: "var(--sea)" }} />
          {[40, 80, 120].map((y) => (
            <line key={y} x1="20" y1={y} x2="800" y2={y} style={{ stroke: "var(--seaLine)" }} strokeDasharray="2 10" />
          ))}
          <rect y="150" width="820" height="56" style={{ fill: "var(--land)" }} />
          <text x="24" y="182" fontSize="13" style={{ fill: "var(--txt)" }} opacity=".7">
            Playa
          </text>
          <text x="24" y="40" fontSize="13" style={{ fill: "var(--txt)" }} opacity=".7">
            Mar Caribe
          </text>
          <path d="M40,470 L780,470" style={{ stroke: "var(--deckLine)" }} strokeDasharray="5 6" />
          <text x="40" y="495" fontSize="12" style={{ fill: "var(--txt)" }} opacity=".6">
            Acceso y lobby
          </text>
          <rect x="250" y="250" width="240" height="62" rx="10" style={{ fill: "var(--seaLine)", stroke: zsel("piscina") ? "#3B82F6" : "var(--deckLine)" }} strokeWidth={zsel("piscina") ? 3 : 1} />
          <text x="370" y="286" textAnchor="middle" fontSize="13" fontWeight="600" style={{ fill: "var(--txt)" }}>
            Piscina infinita
          </text>
        </svg>
      </Layer>
      <div className="pl" style={{ left: -410, top: -260, width: 820, height: 520 }}>
        {Array.from({ length: 6 }, (_, i) => (
          <Box key={i} x={70 + i * 100} y={190} w={64} d={44} h={26} sel={zsel("villas")} onClick={click(() => pickZone(ZONES[0]))} label="Villas frente al mar" win={true} />
        ))}
        <Box x={560} y={330} w={190} d={100} h={120} sel={zsel("boutique")} onClick={click(() => pickZone(ZONES[1]))} label="Edificio Boutique" win={true} />
        <Box x={290} y={330} w={160} d={56} h={22} sel={zsel("piscina")} onClick={click(() => pickZone(ZONES[2]))} label="Club de playa" win={true} />
        <div className="pl" role="button" tabIndex={0} aria-label="Piscina infinita y Club de playa" onClick={click(() => pickZone(ZONES[2]))} style={{ left: 250, top: 250, width: 240, height: 62, transform: "translateZ(2px)" }} />
      </div>
      {ZONES.map((z, i) => {
        const p = ZONE_PINS[i];
        return (
          <Billboard key={z.id} x={p[0]} y={p[1]} z={p[2]} cam={cam}>
            <button className="pin3d wide" data-on={zsel(z.id) ? "1" : "0"} onClick={click(() => pickZone(z))}>
              {z.n}
            </button>
            <span className="stem3d" />
          </Billboard>
        );
      })}
    </>
  );
}

/** Tarjetas de zona del resort bajo la maqueta. */
export function ResortPanel({ zone, pickZone }: { zone: ZoneId; pickZone: (z: Zone) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {ZONES.map((z) => (
        <button key={z.id} onClick={() => pickZone(z)} aria-pressed={zone === z.id} className={"sf bd rounded-lg p-4 text-left " + (zone === z.id ? "" : "hv")} style={zone === z.id ? { boxShadow: "inset 0 0 0 1.5px #14140F" } : undefined}>
          <div className="text-sm font-semibold">{z.n}</div>
          <div className="text-xs mut mt-0.5">{z.sub}</div>
          <div className="text-sm mt-2">
            <span className="tn">+{fmt(z.delta)}</span> <span className="text-xs mut">por noche</span>
          </div>
        </button>
      ))}
    </div>
  );
}
