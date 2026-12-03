/* Piezas de movimiento compartidas (Framer Motion): resortes suaves, píldora con `layoutId`
   y listas con entrada escalonada. `MotionConfig reducedMotion="user"` en App las aquieta
   cuando el sistema pide menos movimiento. */
import type { ReactNode } from "react";
import { motion, type Transition, type Variants } from "framer-motion";

/** Resorte suave, sin rebote visible. */
export const SPRING: Transition = { type: "spring", stiffness: 420, damping: 38, mass: 0.9 };
export const SPRING_SOFT: Transition = { type: "spring", stiffness: 260, damping: 30 };

/** Píldora que se desliza entre opciones: se dibuja dentro de la opción activa. */
export function Pill({ id, className = "lpill" }: { id: string; className?: string }) {
  return <motion.span layoutId={id} className={className} aria-hidden="true" transition={SPRING} />;
}

export const LIST: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.02 } },
};
export const ITEM: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: SPRING_SOFT },
};

/** Contenedor cuyos hijos `StaggerItem` entran en cascada. */
export function Stagger({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  const M = as === "ul" ? motion.ul : as === "ol" ? motion.ol : motion.div;
  return (
    <M className={className} variants={LIST} initial="hidden" animate="show">
      {children}
    </M>
  );
}

export function StaggerItem({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" }) {
  const M = as === "li" ? motion.li : motion.div;
  return (
    <M className={className} variants={ITEM}>
      {children}
    </M>
  );
}
