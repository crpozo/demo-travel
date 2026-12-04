import type { AgencyAction, DestKey, LineItem, UiState } from "@/types/agency";
import { DEST } from "@/data/seed";
import { clientOf, isQuote, nextPnr } from "@/lib/agency";
import { MESES, pad, uid } from "@/lib/format";
import { useAgency } from "@/store/useAgencyStore";
import { EXPLORE, STYLES, type ExploreFilters, type ExplorePkg } from "./catalog";

/** Devuelve la acción "Armar mi viaje": crea o actualiza la cotización y la abre en Concierge IA.
    `extras` son las mejoras elegidas en Explorar en 3D. */
export function useArmar() {
  const { state: s, dispatch, go, toast } = useAgency();
  return (o: ExplorePkg, F: ExploreFilters, profileId: string | null, extras: LineItem[] = []) => {
    let cid = profileId;
    if (!cid) {
      cid = "invitado";
      if (!clientOf(s, cid))
        dispatch({
          type: "CLIENT_ADD",
          client: { id: cid, name: "Viajero invitado", city: "Quito", kind: "web", points: 0, since: 2026, prefs: (STYLES.find((x) => x[0] === F.style) || STYLES[0])[1], travelsWith: F.ni ? `${F.ad} adultos y ${F.ni} niños` : `${F.ad} adultos`, history: [], seller: "andres", source: "Explorar y Cotizar" },
        });
    }
    const ex = s.trips.find((t) => t.clientId === cid && isQuote(t.status) && t.destKey === o.k) || s.trips.find((t) => t.clientId === cid && t.status === "lead");
    const pnr = ex ? ex.pnr : nextPnr(s),
      mi = MESES.findIndex((m) => m.toLowerCase() === o.r.mes.toLowerCase());
    const base = o.items.filter((l) => l.kind !== "extra");
    const via = extras.length ? "3d" : "explorar";
    dispatch({ type: "QUOTE_UPSERT", pnr, clientId: cid, destKey: o.k, pax: F.ad + F.ni, departs: `2027-${pad(mi + 1)}-12`, items: base.concat(extras), via });
    dispatch({ type: "UI", ui: { focus: cid, seed: { id: uid(), clientId: cid, pnr, destKey: o.k, mes: o.r.mes, ad: F.ad, ni: F.ni, h: o.h, f: o.f, noches: o.r.noches, extras, via } } });
    go("concierge");
    toast(extras.length ? `Configuración 3D guardada: ${DEST[o.k].n} con ${extras.length} mejora${extras.length > 1 ? "s" : ""}, lista en Concierge IA.` : `Tu cotización de ${DEST[o.k].n} está lista en Concierge IA.`);
  };
}

/** Abre "Explorar en 3D" en la escena del destino (si tiene maqueta). */
export function go3D(dispatch: (a: AgencyAction) => void, go: (id: string) => void, k: DestKey, pax?: { ad: number; ni: number }, extra: Partial<UiState> = {}): void {
  const sc = EXPLORE[k] && EXPLORE[k].scene;
  if (!sc) return;
  dispatch({ type: "UI", ui: { scene: sc, sceneDest: k, ...(pax ? { pax: { ad: pax.ad, ni: pax.ni } } : {}), ...extra } });
  go("3d");
}
