import { useAgencyStore } from "@/store/useAgencyStore";
import { Check, X } from "./icons";

/** Avisos apilados abajo a la derecha; cada uno se cierra solo a los 3,5 s. */
export function ToastStack() {
  const toasts = useAgencyStore((s) => s.toasts);
  const dismiss = useAgencyStore((s) => s.dismissToast);
  if (!toasts.length) return null;
  return (
    <div className="fixed flex flex-col gap-2" style={{ right: 20, bottom: 20, zIndex: 60, width: 340, maxWidth: "calc(100vw - 40px)" }}>
      {toasts.map((t) => (
        <div key={t.id} role="status" aria-live="polite" className="toast" style={{ position: "static", width: "auto", maxWidth: "none" }}>
          <div className="flex items-start gap-2.5 px-4 py-3 text-sm">
            {t.k === "ok" ? (
              <span className="mt-0.5" style={{ color: "#10B981" }}>
                <Check size={14} />
              </span>
            ) : (
              <span className="mt-1.5 rounded-full" style={{ width: 6, height: 6, background: "#F59E0B", flex: "none" }} />
            )}
            <span className="flex-1">{t.text}</span>
            <button aria-label="Cerrar aviso" className="opacity-60 hover:opacity-100" onClick={() => dismiss(t.id)}>
              <X size={14} />
            </button>
          </div>
          <div className="tbar" />
        </div>
      ))}
    </div>
  );
}
