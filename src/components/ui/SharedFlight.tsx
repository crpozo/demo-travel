/* Elemento compartido entre vistas: la foto de la ficha viaja al marco del visor 3D y el folio
   con su total viaja de la confirmación al expediente. Sigue al destino aunque todavía se mueva
   (entrada de la vista, panel deslizante) y, si el destino no llega a aparecer, se retira solo. */
import { useEffect, useRef } from "react";
import { fmt, reducedMotion } from "@/lib/format";
import { useAgencyStore } from "@/store/useAgencyStore";

/** Duración del cambio visual principal. */
const FLIGHT_MS = 580;
/** Tiempo máximo esperando a que el destino exista. */
const WAIT_MS = 3200;
const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export function SharedFlight() {
  const h = useAgencyStore((s) => s.data.ui.handoff);
  const box = useRef<HTMLDivElement>(null);
  const flying = h && !h.landed ? h : null;
  const id = flying?.id;
  useEffect(() => {
    const node = box.current,
      cur = useAgencyStore.getState().data.ui.handoff;
    if (!node || !cur || cur.landed || cur.id !== id) return;
    const [x0, y0, w0, h0] = cur.rect;
    const born = performance.now(),
      still = reducedMotion();
    let raf = 0,
      start: number | null = null;
    const finish = (ok: boolean) => {
      const st = useAgencyStore.getState();
      if (st.data.ui.handoff?.id !== cur.id) return;
      st.dispatch({ type: "UI", ui: { handoff: ok ? { ...cur, landed: true } : null } });
    };
    const tick = (now: number) => {
      const tg = [...document.querySelectorAll<HTMLElement>(`[data-shared="${cur.kind}"]`)].find((el) => el.getClientRects().length > 0);
      const r = tg?.getBoundingClientRect();
      if (!r || r.width < 8 || r.height < 8) {
        if (now - born > WAIT_MS) return finish(false);
        raf = requestAnimationFrame(tick);
        return;
      }
      if (still) return finish(true);
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / FLIGHT_MS),
        e = ease(t);
      node.style.left = lerp(x0, r.left, e) + "px";
      node.style.top = lerp(y0, r.top, e) + "px";
      node.style.width = lerp(w0, r.width, e) + "px";
      node.style.height = lerp(h0, r.height, e) + "px";
      // El folio se funde al llegar: debajo queda el mismo dato, ya en el expediente.
      if (cur.kind === "folio") node.style.opacity = String(t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1);
      if (t >= 1) return finish(true);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [id]);

  if (!flying) return null;
  const [x, y, w, hh] = flying.rect;
  return (
    <div ref={box} aria-hidden="true" className={"shflight " + (flying.kind === "folio" ? "shflight-folio" : "")} style={{ left: x, top: y, width: w, height: hh }}>
      {flying.kind === "foto" ? (
        <img src={flying.src} alt="" className="w-full h-full object-cover" />
      ) : (
        <>
          <span>
            <span className="block text-xs mut">Folio</span>
            <span className="nm text-sm font-semibold">{flying.folio}</span>
          </span>
          <span className="text-right">
            <span className="block text-xs mut">Total</span>
            <span className="tn text-sm font-semibold">{fmt(flying.total ?? 0)}</span>
          </span>
        </>
      )}
    </div>
  );
}
