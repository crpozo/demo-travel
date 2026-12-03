import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/format";

interface Props {
  /** Valor numérico de destino. */
  v: number;
  /** Formato del valor mostrado (por defecto, entero). */
  f?: (x: number) => string;
  className?: string;
}

/** Número que interpola hasta su nuevo valor (380 ms, ease-out). Cifras tabulares. */
export function AnimatedNumber({ v, f = (x) => String(Math.round(x)), className = "" }: Props) {
  const [d, setD] = useState(v);
  const cur = useRef(v);
  useEffect(() => {
    const from = cur.current,
      to = v;
    if (from === to) return;
    if (reducedMotion() || typeof requestAnimationFrame === "undefined") {
      cur.current = to;
      setD(to);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 380),
        e = 1 - Math.pow(1 - p, 3),
        x = p < 1 ? from + (to - from) * e : to;
      cur.current = x;
      setD(x);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  return <span className={"tn " + className}>{f(d)}</span>;
}

/** Alias corto usado por las vistas migradas del prototipo. */
export const AN = AnimatedNumber;
