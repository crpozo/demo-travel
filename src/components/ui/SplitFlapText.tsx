import { useRef, type CSSProperties } from "react";

interface Props {
  text: string;
  className?: string;
  style?: CSSProperties;
}

/** Split-flap: cada carácter voltea una vez cuando cambia el texto (tablero de salidas). */
export function SplitFlapText({ text, className = "", style }: Props) {
  const prev = useRef(text),
    gen = useRef(0);
  if (prev.current !== text) {
    prev.current = text;
    gen.current += 1;
  }
  const g = gen.current;
  return (
    <span className={"sflap " + className} style={style}>
      <span className="sr">{text}</span>
      {[...String(text)].map((ch, i) => (
        <span key={g + "-" + i} aria-hidden="true" className={g ? "flap" : ""} style={g ? { animationDelay: i * 25 + "ms" } : undefined}>
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}

/** Alias corto usado por las vistas migradas del prototipo. */
export const SplitFlap = SplitFlapText;
