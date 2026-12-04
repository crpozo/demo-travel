import { useId, type CSSProperties, type ReactNode } from "react";
import { Pill } from "./motion";

interface SegProps<T extends string> {
  value: T | null;
  onChange: (v: T) => void;
  options: readonly (readonly [value: T, label: ReactNode])[];
  ariaLabel: string;
  className?: string;
  /** Se comporta como lista de pestañas (role="tablist"). */
  tabs?: boolean;
  buttonStyle?: CSSProperties;
  /** Ocupa todo el ancho y reparte las opciones por igual. */
  fill?: boolean;
}

/** Selector segmentado: la píldora se desliza sola con `layoutId` (sin medir el DOM). */
export function Seg<T extends string>({ value, onChange, options, ariaLabel, className = "", tabs, buttonStyle, fill }: SegProps<T>) {
  const id = useId();
  return (
    <div className={"seg lp " + (fill ? "sfill " : "") + className} role={tabs ? "tablist" : "group"} aria-label={ariaLabel}>
      {options.map(([v, label]) => {
        const on = value === v;
        return (
          <button key={v} role={tabs ? "tab" : undefined} aria-selected={tabs ? on : undefined} aria-pressed={on} onClick={() => onChange(v)} style={buttonStyle}>
            {on && <Pill id={id} />}
            {label}
          </button>
        );
      })}
    </div>
  );
}

export const SegmentedControl = Seg;
