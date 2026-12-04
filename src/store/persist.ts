/* Persistencia de la demo: las solicitudes de reserva del viajero se guardan en `localStorage`
   (el mismo mecanismo que usa el catálogo de fotos) junto con su viaje y su perfil, para que
   la agencia las siga viendo al recargar. Sin almacenamiento disponible, la demo sigue en memoria. */
import type { AgencyState, BookingRequest, Client, Trip } from "@/types/agency";

const KEY = "mvip.demo.requests.v1";

interface Saved {
  req: BookingRequest;
  trip: Trip;
  client: Client;
}

function read(): Saved[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? (v as Saved[]).filter((x) => x && x.req && x.trip && x.client && typeof x.req.folio === "string") : [];
  } catch {
    return [];
  }
}

/** Estado inicial con las solicitudes guardadas: perfil, viaje y solicitud vuelven a su sitio. */
export function hydrate(s: AgencyState): AgencyState {
  const saved = read();
  if (!saved.length) return s;
  let clients = s.clients,
    trips = s.trips;
  saved.forEach(({ trip, client }) => {
    if (!clients.some((c) => c.id === client.id)) clients = [...clients, client];
    trips = trips.some((t) => t.pnr === trip.pnr) ? trips.map((t) => (t.pnr === trip.pnr ? trip : t)) : [...trips, trip];
  });
  return { ...s, clients, trips, requests: [...s.requests.filter((r) => !saved.some((x) => x.req.pnr === r.pnr)), ...saved.map((x) => x.req)] };
}

/** Guarda (o reemplaza) la solicitud de un viaje. Una por viaje: reintentar no duplica. */
export function saveRequest(s: AgencyState, pnr: string): void {
  const req = s.requests.find((r) => r.pnr === pnr),
    trip = s.trips.find((t) => t.pnr === pnr),
    client = trip && s.clients.find((c) => c.id === trip.clientId);
  if (!req || !trip || !client) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...read().filter((x) => x.req.pnr !== pnr), { req, trip, client }]));
  } catch {
    /* almacenamiento lleno o bloqueado: la solicitud sigue en memoria */
  }
}

/** Borra las solicitudes guardadas (reinicio de la demo). */
export function clearRequests(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada que borrar */
  }
}
