/** Marca de posición (esquina) del QR. */
function Finder({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="7" height="7" fill="#14140F" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#FFFFFF" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#14140F" />
    </g>
  );
}

/** QR ilustrativo y determinista: la misma semilla dibuja siempre el mismo patrón. */
export function QR({ seed = "mvevip", size = 168 }: { seed?: string; size?: number }) {
  const n = 25,
    cells: [number, number][] = [];
  let h = [...seed].reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) >>> 0, 5381);
  const rnd2 = (): number => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >> 17;
    h ^= h << 5;
    h >>>= 0;
    return h / 4294967296;
  };
  const finder = (x: number, y: number): boolean => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && rnd2() < 0.47) cells.push([x, y]);
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} width={size} height={size} role="img" aria-label="Código QR ilustrativo para abrir WhatsApp" shapeRendering="crispEdges" style={{ display: "block" }}>
      <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#FFFFFF" />
      {cells.map(([x, y]) => (
        <rect key={x + "-" + y} x={x} y={y} width="1" height="1" fill="#14140F" />
      ))}
      <Finder x={0} y={0} />
      <Finder x={n - 7} y={0} />
      <Finder x={0} y={n - 7} />
    </svg>
  );
}
