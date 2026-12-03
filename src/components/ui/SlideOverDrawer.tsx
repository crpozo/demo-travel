import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface Props {
  open: boolean;
  onClose: () => void;
  /** Nombre accesible del panel. */
  label: string;
  children: ReactNode;
  /** Ancho máximo en px (por defecto 500). */
  width?: number;
}

/** Panel deslizante desde la derecha, bajo el topbar. Se cierra con Escape. */
export function SlideOverDrawer({ open, onClose, label, children, width = 500 }: Props) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setHost(document.getElementById("mv-portal"));
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!host) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="false"
      aria-label={label}
      aria-hidden={!open}
      className="fixed z-40 flex flex-col"
      style={{
        top: 48,
        right: 0,
        bottom: 0,
        width: `min(${width}px, 100vw)`,
        background: "#FFFFFF",
        borderLeft: "1px solid #D2D2C8",
        boxShadow: open ? "-16px 0 40px -24px rgba(20,20,15,.35)" : "none",
        transform: open ? "translateX(0)" : "translateX(100%)",
        transition: "transform .28s cubic-bezier(.22,1,.36,1), box-shadow .28s cubic-bezier(.22,1,.36,1)",
        visibility: open ? "visible" : "hidden",
      }}
    >
      {children}
    </div>,
    host,
  );
}
