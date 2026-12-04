/* Fotografías de Pexels para tarjetas y vistas.
   - Catálogo curado con URLs directas de images.pexels.com: funciona 100% estático (GitHub Pages), sin clave.
   - Si el build define `VITE_PEXELS_API_KEY`, las búsquedas dinámicas consultan la API de Pexels
     y se guardan en memoria y en `localStorage`. Ante cualquier fallo se usa el catálogo. */
import { useEffect, useState } from "react";

export interface Photo {
  /** Id de la foto en Pexels. */
  id: number;
  src: string;
  alt: string;
}

/** URL comprimida de una foto de Pexels por id. */
export function pexelsUrl(id: number, w = 800): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
}

const P = (id: number, alt: string): Photo => ({ id, src: pexelsUrl(id), alt });

/** Catálogo de respaldo por categoría (fotos revisadas una a una). */
export const PEXELS_CATALOG = {
  cruceroCaribe: P(813011, "Crucero navegando en el Caribe"),
  asistenteTotem: P(10532718, "Asistente de la agencia de pie, con camisa blanca y pantalón oscuro, sobre fondo blanco de estudio"),
  cabinaBalcon: P(2507007, "Cabina con balcón y vista al mar"),
  cubiertaMar: P(1001682, "Mar abierto desde la cubierta"),
  cancunResort: P(189296, "Piscina de resort frente al mar en Cancún"),
  cancunNoche: P(258154, "Resort tropical al atardecer"),
  boutiqueTropical: P(3225531, "Hotel boutique entre palmeras"),
  puntaCanaPlaya: P(1450353, "Playa de arena blanca con palmeras en Punta Cana"),
  puntaCanaSuites: P(3155666, "Suites sobre el agua al atardecer"),
  puntaCanaCosta: P(457882, "Costa caribeña de aguas turquesa"),
  galapagosTortuga: P(2765872, "Tortuga marina en aguas de Galápagos"),
  galapagosIslas: P(847393, "Tortuga marina sobre el arrecife"),
  galapagosYate: P(843633, "Yate de expedición frente a la isla"),
  madridCentro: P(3757144, "Edificio Metrópolis y la Gran Vía de Madrid"),
  madridBarrio: P(670261, "Tejados del centro histórico"),
  dubaiMarina: P(1470502, "Dubai Marina al anochecer"),
  dubaiPlaya: P(2044434, "Playa privada frente al Burj Al Arab"),
  dubaiNoche: P(3787839, "Dubái de noche con el Burj Khalifa"),
  hotelBoutique: P(164595, "Habitación de hotel boutique"),
  hotelLuminoso: P(271618, "Habitación luminosa de hotel"),
  playaGenerica: P(1174732, "Playa con tumbonas y montaña"),
} satisfies Record<string, Photo>;
export type PhotoKey = keyof typeof PEXELS_CATALOG;

/** Foto por destino y nombre de la opción (hotel, cabina o yate). */
const BY_NAME: [RegExp, PhotoKey][] = [
  [/cabina interior/i, "cruceroCaribe"],
  [/vista al mar/i, "cubiertaMar"],
  [/balc[oó]n/i, "cabinaBalcon"],
  [/yate|anah[ií]/i, "galapagosYate"],
  [/finch bay/i, "galapagosIslas"],
  [/habitat/i, "galapagosTortuga"],
  [/coral maya/i, "cancunResort"],
  [/kant[eé]/i, "cancunNoche"],
  [/ceiba/i, "boutiqueTropical"],
  [/palma real/i, "puntaCanaPlaya"],
  [/b[aá]varo/i, "puntaCanaSuites"],
  [/cabeza de toro/i, "puntaCanaCosta"],
  [/gran v[ií]a/i, "madridCentro"],
  [/letras/i, "hotelBoutique"],
  [/malasa[ñn]a/i, "madridBarrio"],
  [/marina skyline/i, "dubaiMarina"],
  [/palm aurum/i, "dubaiPlaya"],
  [/creek/i, "dubaiNoche"],
];
const BY_DEST: Record<string, PhotoKey> = {
  crucero: "cruceroCaribe",
  cancun: "cancunResort",
  puntacana: "puntaCanaPlaya",
  galapagos: "galapagosTortuga",
  madrid: "madridCentro",
  dubai: "dubaiMarina",
};

/** Foto de respaldo (sin red ni clave) para una opción de viaje. */
export function catalogPhoto(dest: string, name = ""): Photo {
  const hit = BY_NAME.find(([re]) => re.test(name));
  const key: PhotoKey = hit ? hit[1] : BY_DEST[dest] || (/boutique|hotel|suite/i.test(name) ? "hotelBoutique" : "playaGenerica");
  return PEXELS_CATALOG[key];
}

/* ---------- Búsqueda dinámica (opcional, con clave) ---------- */

const KEY: string | undefined = import.meta.env.VITE_PEXELS_API_KEY;
const LS = "mv.pexels.v1";
const mem = new Map<string, Photo[]>();

function readLS(): Record<string, Photo[]> {
  try {
    return JSON.parse(localStorage.getItem(LS) || "{}") as Record<string, Photo[]>;
  } catch {
    return {};
  }
}
function writeLS(q: string, photos: Photo[]): void {
  try {
    const all = readLS();
    all[q] = photos;
    localStorage.setItem(LS, JSON.stringify(all));
  } catch {
    /* almacenamiento lleno o bloqueado: basta con la caché en memoria */
  }
}

interface PexelsResponse {
  photos?: { id: number; alt?: string; src?: { large?: string; medium?: string } }[];
}

/** ¿Hay clave de Pexels en este build? */
export const pexelsLive = !!KEY;

/** Busca fotos en Pexels (con caché). Sin clave o ante error devuelve `[]`. */
export async function searchPexels(query: string, perPage = 6): Promise<Photo[]> {
  const q = query.trim().toLowerCase();
  if (!q || !KEY) return [];
  const hit = mem.get(q) || readLS()[q];
  if (hit) {
    mem.set(q, hit);
    return hit;
  }
  try {
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=${perPage}&orientation=landscape`;
    const r = await fetch(url, { headers: { Authorization: KEY } });
    if (!r.ok) return [];
    const data = (await r.json()) as PexelsResponse;
    const photos = (data.photos || []).map((p) => ({ id: p.id, src: pexelsUrl(p.id), alt: p.alt || query }));
    mem.set(q, photos);
    writeLS(q, photos);
    return photos;
  } catch {
    return [];
  }
}

/** Foto para una búsqueda: arranca con la del catálogo y, si hay clave y la consulta no está
    curada, la cambia por el primer resultado de Pexels. */
export function usePexelsPhoto(query: string, fallback: Photo, curated = true): Photo {
  const [live, setLive] = useState<{ q: string; p: Photo } | null>(null);
  useEffect(() => {
    if (curated || !KEY) return;
    let alive = true;
    void searchPexels(query).then((ps) => {
      if (alive && ps[0]) setLive({ q: query, p: ps[0] });
    });
    return () => {
      alive = false;
    };
  }, [query, curated]);
  return live && live.q === query ? live.p : fallback;
}

/** ¿El destino tiene fotos curadas en el catálogo? */
export function hasCurated(dest: string): boolean {
  return dest in BY_DEST;
}
