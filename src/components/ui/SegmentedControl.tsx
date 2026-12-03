import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

/** Píldora deslizante: se coloca bajo el botón con aria-pressed=true dentro de un contenedor `.seg`. */
export function SegPill() {
  const ref = useRef<HTMLSpanElement>(null),
    first = useRef(true);
  const place = () => {
    const el = ref.current,
      par = el && el.parentElement;
    if (!el || !par) return;
    const b = par.querySelector<HTMLElement>(":scope > button[aria-pressed=true]");
    if (!b) {
      el.classList.remove("on");
      el.style.opacity = "0";
      return;
    }
    if (first.current) el.style.transition = "none";
    el.style.transform = `translateX(${b.offsetLeft}px)`;
    el.style.width = b.offsetWidth + "px";
    el.style.opacity = "1";
    if (first.current) {
      void el.offsetWidth;
      el.style.transition = "";
      first.current = false;
    }
    el.classList.add("on");
    par.classList.add("pilled");
  };
  // Se recoloca tras cada render: el botón activo puede cambiar de ancho o posición.
  useLayoutEffect(place);
  useEffect(() => {
    const par = ref.current && ref.current.parentElement;
    if (!par || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => place());
    ro.observe(par);
    return () => ro.disconnect();
  }, []);
  return <span ref={ref} className="segpill" aria-hidden="true" />;
}

interface Props<T extends string> {
  value: T;
  onChange: (v: T) => void;
  options: readonly (readonly [value: T, label: ReactNode])[];
  ariaLabel: string;
  className?: string;
}

/** Selector segmentado con píldora deslizante. */
export function SegmentedControl<T extends string>({ value, onChange, options, ariaLabel, className = "" }: Props<T>) {
  return (
    <div className={"seg " + className} role="group" aria-label={ariaLabel}>
      <SegPill />
      {options.map(([v, label]) => (
        <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}
