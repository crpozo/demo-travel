/* Portada del Portal Viajero: fotografía de gran formato, la entrada «Describe tu viaje»
   y los destinos como acceso directo. La foto acompaña al destino que el viajero escribe. */
import { AnimatePresence, motion } from "framer-motion";
import type { DestKey } from "@/types/agency";
import { DEST } from "@/data/seed";
import { fmt } from "@/lib/format";
import { catalogPhoto, pexelsUrl } from "@/services/pexels";
import { ArrowRight } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { EXKEYS, QUICK, explorePkg, type ExploreFilters } from "./catalog";

interface Props {
  text: string;
  onText: (t: string) => void;
  /** Destino que se reconoce en el texto (o el de portada). */
  dest: DestKey;
  F: ExploreFilters;
  onSubmit: (t: string) => void;
  onDest: (k: DestKey) => void;
}

const shortName = (n: string) => n.replace(" y Riviera Maya", "").replace(" y Abu Dabi", "").replace(" y España", "");

export function Hero({ text, onText, dest, F, onSubmit, onDest }: Props) {
  const photo = catalogPhoto(dest);
  const from = explorePkg(dest, F).pp;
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 min-w-0">
                {QUICK.slice(1).map((q) => (
                  <button key={q} type="button" className="xchip" onClick={() => onText(q)}>
                    {q}
                  </button>
                ))}
              </div>
              <button className="b1 xhero-go" type="submit">
                Explorar opciones
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
          <p className="xhero-cap">
            <span className="nm">{"UIO → " + DEST[dest].c}</span>
            <span>{DEST[dest].n}</span>
            <span>
              {"desde "}
              <span className="nm">{fmt(from)}</span>
              {" por persona"}
            </span>
          </p>
        </div>
      </section>
      <nav className="xdest" aria-label="Buscar por destino">
        {EXKEYS.map((k) => (
          <button key={k} className="xdest-card group" onClick={() => onDest(k)}>
            <Photo photo={catalogPhoto(k)} className="aspect-[4/3]" />
            <span className="xdest-meta">
              <span className="font-semibold text-sm truncate">{shortName(DEST[k].n)}</span>
              <span className="text-xs mut flex items-center justify-between gap-2">
                <span className="nm">{"UIO → " + DEST[k].c}</span>
                <span className="nm ink">{fmt(explorePkg(k, F).pp)}</span>
              </span>
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}
