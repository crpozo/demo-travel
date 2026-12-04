/* Respaldo del mapa: si no puede cargarse o dibujarse (sin conexión, sin gráficos acelerados),
   la vista sigue funcionando y lo dice con claridad en lugar de dejar un hueco en blanco. */
import { Component, type ReactNode } from "react";

/** Fondo de espera con el tono del mapa mientras llegan el estilo y los mosaicos. */
export function MapLoading({ off = false }: { off?: boolean }) {
  return (
    <div className="tm-wait" data-off={off ? "1" : "0"} aria-hidden={off}>
      {!off && (
        <span className="hint3d text-xs px-2 py-1 rounded" role="status">
          Cargando el mapa…
        </span>
      )}
    </div>
  );
}

export function MapOff() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6 sb" role="status">
      <div className="text-center" style={{ maxWidth: 320 }}>
        <div className="text-sm font-semibold">El mapa no está disponible en este dispositivo</div>
        <p className="text-sm mut mt-1">Las opciones, las rutas y los precios siguen disponibles en esta página.</p>
      </div>
    </div>
  );
}

export class MapBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <MapOff /> : this.props.children;
  }
}
