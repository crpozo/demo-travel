/* Piezas visuales del tótem holográfico: cabina iluminada con la asistente, ecualizador de voz
   y malla facial del escaneo. La asistente es una fotografía de estudio de cuerpo entero (el fondo
   blanco de la foto hace de interior iluminado); si no carga, queda la silueta en SVG. */
import { useState, type ReactNode } from "react";
import { PEXELS_CATALOG } from "@/services/pexels";

/** Asistente de pie dentro de la cabina: foto real a tamaño natural, con la silueta de respaldo. */
export function Assistant() {
  const [st, setSt] = useState<"wait" | "ok" | "fail">("wait");
  const ph = PEXELS_CATALOG.asistenteTotem;
  return (
    <>
      {st !== "ok" && <Silhouette />}
      {st !== "fail" && (
        <img
          src={ph.src}
          alt={ph.alt}
          className={"holo-photo" + (st === "ok" ? " on" : "")}
          decoding="async"
          draggable={false}
          ref={(el) => {
            if (el && el.complete && el.naturalWidth > 0) setSt((s) => (s === "wait" ? "ok" : s));
          }}
          onLoad={() => setSt("ok")}
          onError={() => setSt("fail")}
        />
      )}
    </>
  );
}

/** Silueta editorial en tinta: se ve mientras llega la foto o si la foto falla. */
function Silhouette() {
  return (
    <svg viewBox="0 0 120 220" className="holo-fig" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <ellipse cx="60" cy="214" rx="34" ry="5" fill="rgba(20,20,15,.14)" />
      {/* cabello */}
      <path d="M38 40c0-17 10-28 22-28s22 11 22 28c0 10-2 19-3 27l-7-4H48l-7 4c-2-8-3-17-3-27z" fill="#14140F" />
      {/* rostro y cuello */}
      <ellipse cx="60" cy="42" rx="15" ry="18" fill="#E9E4DD" />
      <rect x="54" y="56" width="12" height="12" rx="4" fill="#E9E4DD" />
      {/* chaqueta */}
      <path d="M30 86c2-12 12-20 30-20s28 8 30 20l5 62H25z" fill="#14140F" />
      <path d="M52 68l8 22 8-22" fill="#FFFFFF" />
      <rect x="57" y="96" width="6" height="2" rx="1" fill="#E5E7EB" />
      {/* brazos */}
      <path d="M30 88l-8 52c-1 6 7 8 9 2l8-40z" fill="#14140F" />
      <path d="M90 88l8 52c1 6-7 8-9 2l-8-40z" fill="#14140F" />
      {/* falda y piernas */}
      <path d="M27 146h66l-6 30H33z" fill="#2B2B24" />
      <rect x="44" y="176" width="9" height="34" rx="3" fill="#E9E4DD" />
      <rect x="67" y="176" width="9" height="34" rx="3" fill="#E9E4DD" />
      <rect x="41" y="206" width="14" height="6" rx="3" fill="#14140F" />
      <rect x="65" y="206" width="14" height="6" rx="3" fill="#14140F" />
    </svg>
  );
}

/** Ecualizador de voz: se mueve mientras la asistente habla o escucha. */
export function Equalizer({ on, listening }: { on: boolean; listening?: boolean }) {
  return (
    <div className={"eq" + (on ? " on" : "") + (listening ? " ls" : "")} aria-hidden="true">
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} style={{ animationDelay: ((i * 97) % 420) + "ms" }} />
      ))}
    </div>
  );
}

/* Puntos de la malla facial (coordenadas en un cuadro de 100 × 120). */
const OVAL: [number, number][] = [
  [50, 8], [66, 12], [78, 24], [84, 42], [83, 60], [78, 78], [69, 94], [58, 104], [50, 107], [42, 104], [31, 94], [22, 78], [17, 60], [16, 42], [22, 24], [34, 12],
];
const INNER: [number, number][] = [
  [35, 46], [43, 43], [57, 43], [65, 46], [50, 50], [50, 64], [44, 72], [56, 72], [40, 84], [50, 88], [60, 84], [32, 62], [68, 62], [50, 28],
];
const LINKS: [number, number][] = [
  [16, 17], [17, 20], [18, 19], [19, 20], [20, 21], [21, 22], [21, 23], [22, 23], [24, 25], [25, 26], [24, 26], [16, 27], [19, 28], [27, 22], [28, 23], [29, 17], [29, 18], [0, 29], [27, 24], [28, 26],
];

/** Malla facial que se dibuja en 1,2 s con una línea de escaneo. */
export function FaceMesh({ children, cover }: { children?: ReactNode; cover?: boolean }) {
  const P = [...OVAL, ...INNER];
  const oval = OVAL.map(([x, y], i) => (i ? "L" : "M") + x + " " + y).join(" ") + " Z";
  return (
    <div className={"mesh absolute inset-0 flex items-center justify-center" + (cover ? "" : " mesh-solid")} aria-hidden="true">
      {children}
      <svg viewBox="0 0 100 120" className="mesh-svg">
        {/* rostro del pasajero frente a la cámara */}
        {!cover && (
          <>
            <path d="M-6 132c4-14 18-22 34-24h44c16 2 30 10 34 24z" fill="#D4D4D8" />
            <ellipse cx="50" cy="57" rx="34" ry="50" fill="#E4E4E7" />
          </>
        )}
        <path d={oval} className="mesh-line" pathLength={1} />
        {LINKS.map(([a, b], i) => (
          <line key={i} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} className="mesh-line" pathLength={1} style={{ animationDelay: 150 + i * 30 + "ms" }} />
        ))}
        {P.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.1} className="mesh-pt" style={{ animationDelay: i * 25 + "ms" }} />
        ))}
        <rect x="6" y="0" width="88" height="1.2" className="mesh-scan" />
      </svg>
    </div>
  );
}
