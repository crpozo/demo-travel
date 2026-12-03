/* Piezas CSS-3D de la maqueta: plano (Layer), volumen (Box) y etiqueta orientada a cámara (Billboard). */
import type { CSSProperties, ReactNode } from "react";
import type { Cam } from "./data";

interface LayerProps {
  w: number;
  h: number;
  z?: number;
  x?: number;
  y?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  label?: string;
}

export function Layer({ w, h, z = 0, x = 0, y = 0, children, className = "", style, onClick, label }: LayerProps) {
  return (
    <div
      className={"pl " + className}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={{ width: w, height: h, left: x - w / 2, top: y - h / 2, transform: `translateZ(${z}px)`, ...style }}
    >
      {children}
    </div>
  );
}

/** Ventanas de una fachada: n cuadros en filas de ⌊wd / 14⌋. */
function Windows({ n, wd }: { n: number; wd: number }) {
  const cols = Math.max(1, Math.floor(wd / 14));
  return (
    <svg width="100%" height="100%" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={6 + (i % cols) * 14} y={6 + Math.floor(i / cols) * 14} width="7" height="7" style={{ fill: "var(--win)" }} />
      ))}
    </svg>
  );
}

interface BoxProps {
  x: number;
  y: number;
  /** Ancho. */
  w: number;
  /** Fondo. */
  d: number;
  /** Altura. */
  h: number;
  sel?: boolean;
  onClick?: () => void;
  label?: string;
  /** Dibuja ventanas en la fachada frontal. */
  win?: boolean;
}

export function Box({ x, y, w, d, h, sel, onClick, label, win }: BoxProps) {
  const face: CSSProperties = { position: "absolute", background: "var(--hull)", boxShadow: sel ? "inset 0 0 0 2px #3B82F6" : "inset 0 0 0 1px var(--deckLine)", transition: "background-color .6s, box-shadow .3s" };
  return (
    <div
      className="pl"
      role={onClick ? "button" : undefined}
      aria-label={label}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter") onClick();
            }
          : undefined
      }
      style={{ left: x, top: y, width: w, height: d }}
    >
      <div style={{ ...face, left: 0, top: d, width: w, height: h, transformOrigin: "top", transform: "rotateX(90deg)" }}>{win ? <Windows n={Math.floor(w / 14) * Math.floor(h / 14)} wd={w} /> : null}</div>
      <div style={{ ...face, left: 0, top: 0, width: w, height: h, transformOrigin: "top", transform: "rotateX(90deg) translateY(0)" }} />
      <div style={{ ...face, left: 0, top: 0, width: h, height: d, transformOrigin: "left", transform: "rotateY(-90deg)" }} />
      <div style={{ ...face, left: w, top: 0, width: h, height: d, transformOrigin: "left", transform: "rotateY(-90deg)" }} />
      <div style={{ ...face, inset: 0, width: w, height: d, transform: `translateZ(${h}px)`, background: sel ? "rgba(59,130,246,.22)" : "var(--deck)" }} />
    </div>
  );
}

interface BillboardProps {
  x: number;
  y: number;
  z: number;
  cam: Cam;
  children?: ReactNode;
  style?: CSSProperties;
}

export function Billboard({ x, y, z, cam, children, style }: BillboardProps) {
  return (
    <div className="pl" style={{ left: x, top: y, width: 0, height: 0, transform: `translateZ(${z}px) rotateZ(${-cam.rz}deg) rotateX(${-cam.rx}deg)`, transition: "none", ...style }}>
      {children}
    </div>
  );
}
