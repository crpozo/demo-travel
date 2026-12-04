/* Portada del Portal Viajero: fotografía de gran formato, la entrada «Describe tu viaje»,
   el pase de destinos sobre la foto y la hoja «Destinos destacados» como acceso directo.
   La foto acompaña al destino que el viajero escribe o elige con las flechas. */
import { AnimatePresence, motion } from "framer-motion";
import type { DestKey } from "@/types/agency";
import { DEST } from "@/data/seed";
import { fmt } from "@/lib/format";
import { catalogPhoto, pexelsUrl } from "@/services/pexels";
import { ArrowLeft, ArrowRight, Building2, CalendarDays, Compass, Sailboat, Ship, TreePalm, Turtle, type IconType } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { EXKEYS, QUICK, minPkg, type ExploreFilters } from "./catalog";

interface Props {
  text: string;
  onText: (t: string) => void;
  /** Destino que se reconoce en el texto (o el de portada). */
  dest: DestKey;
  F: ExploreFilters;
  onSubmit: (t: string) => void;
  onDest: (k: DestKey) => void;
  /** Abre los resultados con todos los destinos. */
  onAll: () => void;
}

const shortName = (n: string) => n.replace(" y Riviera Maya", "").replace(" y Abu Dabi", "").replace(" y España", "");

/** Tipo de viaje que se muestra sobre el título. */
const CATEGORY: Record<string, [string, IconType]> = {
  crucero: ["Cruceros", Ship],
  galapagos: ["Naturaleza", Turtle],
  cancun: ["Playas", TreePalm],
  puntacana: ["Playas", TreePalm],
  madrid: ["Ciudades", Building2],
  dubai: ["Ciudades", Building2],
};
const ANY: [string, IconType] = ["Destinos", Compass];

/** Ejemplo que escriben las flechas de la portada para cada destino. */
const SAMPLE: Record<string, string> = {
  crucero: QUICK[0],
  galapagos: QUICK[1],
  madrid: QUICK[3],
  cancun: "Cancún todo incluido con niños en julio",
  puntacana: "Punta Cana frente al mar para 2",
  dubai: "Dubái en noviembre para 2 desde Quito",
};
const CHIP_ICONS: IconType[] = [Sailboat, TreePalm, CalendarDays];

export function Hero({ text, onText, dest, F, onSubmit, onDest, onAll }: Props) {
  const photo = catalogPhoto(dest);
  const from = minPkg(dest, F).pp;
  const [cat, CatIcon] = CATEGORY[dest] ?? ANY;
  const at = Math.max(0, EXKEYS.indexOf(dest));
  const show = (i: number) => {
    const k = EXKEYS[(i + EXKEYS.length) % EXKEYS.length];
    onText(SAMPLE[k] ?? DEST[k].n);
  };
  return (
    <div className="xhero-wrap">
      <section className="xhero" aria-label="Describe tu viaje">
        <AnimatePresence initial={false}>
          <motion.img
            key={photo.id}
            src={pexelsUrl(photo.id, 1600)}
            alt={photo.alt}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            onError={(e) => {
              e.currentTarget.style.visibility = "hidden";
            }}
          />
        </AnimatePresence>
        <div className="xhero-scrim" aria-hidden="true" />
        <div className="xhero-in">
          <form
            data-tour="explorar"
            className="xhero-card"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(text);
            }}
          >
            <span className="xhero-cat">
              <CatIcon size={15} />
              {cat}
            </span>
            <label htmlFor="xdescribe" className="ed xhero-h">
              Describe tu viaje
            </label>
            <textarea
              id="xdescribe"
              className="xhero-input"
              rows={2}
              value={text}
              placeholder="Destino, mes, viajeros y presupuesto"
              onChange={(e) => onText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSubmit(text);
                }
              }}
            />
            <div className="flex flex-wrap gap-2 min-w-0">
              {QUICK.slice(1).map((q, i) => {
                const Icon = CHIP_ICONS[i] ?? Compass;
                return (
                  <button key={q} type="button" className="xchip" onClick={() => onText(q)}>
                    <Icon size={14} />
                    {q}
                  </button>
                );
              })}
            </div>
            <button className="b1 xhero-go" type="submit">
              Explorar opciones
              <ArrowRight size={17} />
            </button>
          </form>
          <div className="xhero-side">
            <p className="xhero-cap" aria-live="polite">
              <span className="nm">{"UIO → " + DEST[dest].c}</span>
              <span>{DEST[dest].n}</span>
              <span>
                {"desde "}
                <span className="nm">{fmt(from)}</span>
                {" por persona"}
              </span>
            </p>
            <div className="xhero-nav">
              <div className="xhero-dots">
                {EXKEYS.map((k, i) => (
                  <button key={k} type="button" className="xhero-dot" aria-label={"Ver " + shortName(DEST[k].n)} aria-current={i === at} onClick={() => show(i)} />
                ))}
              </div>
              <div className="flex gap-2">
                <button type="button" className="xhero-arrow" aria-label="Destino anterior" onClick={() => show(at - 1)}>
                  <ArrowLeft size={17} />
                </button>
                <button type="button" className="xhero-arrow on" aria-label="Destino siguiente" onClick={() => show(at + 1)}>
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="xsheet" aria-labelledby="xdest-h">
        <div className="xsheet-h">
          <h2 id="xdest-h">
            <span className="xsheet-ic" aria-hidden="true">
              <Compass size={16} />
            </span>
            Destinos destacados
          </h2>
          <button type="button" className="b2 xsheet-all" onClick={onAll}>
            Ver todos los destinos
            <ArrowRight size={15} />
          </button>
        </div>
        <nav className="xdest" aria-label="Buscar por destino">
          {EXKEYS.map((k) => (
            <button key={k} className="xdest-card group" onClick={() => onDest(k)}>
              <Photo photo={catalogPhoto(k)} className="aspect-[16/10]" />
              <span className="xdest-meta">
                <span className="font-semibold text-[15px] truncate" style={{ letterSpacing: "-.015em" }}>
                  {shortName(DEST[k].n).replace("Crucero por el Caribe", "Crucero Caribe")}
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="nm text-xs mut">{"UIO → " + DEST[k].c}</span>
                  <span className="nm xdest-price">{fmt(minPkg(k, F).pp)}</span>
                </span>
              </span>
            </button>
          ))}
        </nav>
      </section>
    </div>
  );
}
