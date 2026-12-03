/* Bienvenida del Concierge: saludo editorial, preferencias aprendidas (editables) e inicios rápidos.
   Se contrae en cuanto empieza la conversación. */
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Compass, Globe, Landmark, Plane, Plus, X, type IconType } from "@/components/ui/icons";
import { ITEM, LIST, SPRING_SOFT } from "@/components/ui/motion";
import type { Client } from "@/types/agency";

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Preferencias del expediente como chips, de la más accionable a la más general. */
const prefsOf = (c: Client): string[] =>
  c.prefs
    .split(/[,;]\s*/)
    .map((p) => cap(p.trim()))
    .filter(Boolean)
    .reverse();

/** Rótulo e icono de un inicio rápido según lo que pide. */
function kind(q: string): [label: string, icon: IconType] {
  if (/niñ|famil/i.test(q)) return ["En familia", Compass];
  if (/cultura|europa|museo/i.test(q)) return ["Cultura", Landmark];
  if (/incentivo|equipo/i.test(q)) return ["Incentivo", Globe];
  if (/playa|canc|caribe/i.test(q)) return ["Playa", Compass];
  return ["Idea de viaje", Plane];
}

interface Props {
  c: Client;
  /** Saludo del concierge para este cliente. */
  greeting: string;
  /** Sugerencias de inicio rápido. */
  starts: string[];
  onStart: (text: string) => void;
}

export function Welcome({ c, greeting, starts, onStart }: Props) {
  const first = c.name.split(" ")[0];
  const [prefs, setPrefs] = useState(() => prefsOf(c));
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const commit = () => {
    const t = cap(draft.trim());
    if (t && !prefs.includes(t)) setPrefs((p) => [...p, t]);
    setDraft("");
    setAdding(false);
  };
  return (
    <motion.section aria-label="Bienvenida" initial={false} exit={{ height: 0, opacity: 0, marginBottom: -12 }} transition={SPRING_SOFT} style={{ overflow: "hidden" }}>
      <div className="sf bd rounded-lg p-5">
        <div className="lbl">Concierge IA · Marketing VIP</div>
        <h2 className="ed text-2xl mt-1">{c.kind === "corporativo" ? c.name : `Hola, ${first}`}</h2>
        <p className="text-sm mut mt-1" style={{ maxWidth: 620 }}>
          {cap(greeting.replace(/^hola[^,.!]*[,.!]\s*/i, ""))}
        </p>
        <div className="bt mt-4 pt-3">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold">Preferencias aprendidas</span>
            <span className="text-xs mut">El concierge las aplica en cada propuesta</span>
          </div>
          <ul className="flex flex-wrap items-center gap-2 mt-2.5" aria-label="Preferencias aprendidas">
            <AnimatePresence initial={false}>
              {prefs.map((p) => (
                <motion.li key={p} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={SPRING_SOFT} className="inline-flex items-center gap-1 bd rounded-full pl-3 pr-1 py-1 text-sm sb">
                  {p}
                  <button aria-label={`Quitar ${p}`} className="mut hv rounded-full p-0.5" onClick={() => setPrefs((x) => x.filter((y) => y !== p))}>
                    <X size={12} />
                  </button>
                </motion.li>
              ))}
              {c.points > 0 && (
                <motion.li key="pts" layout className="inline-flex items-center bd rounded-full px-3 py-1 text-sm sf font-medium">
                  <span className="tn">{c.points.toLocaleString("es-EC").replace(/,/g, ".")}</span>
                  {" puntos VIP"}
                </motion.li>
              )}
              <motion.li key="add" layout>
                {adding ? (
                  <input
                    autoFocus
                    className="bd rounded-full px-3 py-1 text-sm sf"
                    style={{ width: 170, outline: "none" }}
                    value={draft}
                    placeholder="Nueva preferencia"
                    aria-label="Nueva preferencia"
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={commit}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commit();
                      if (e.key === "Escape") {
                        setDraft("");
                        setAdding(false);
                      }
                    }}
                  />
                ) : (
                  <button className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm mut hv" style={{ border: "1px dashed #D2D2C8" }} onClick={() => setAdding(true)}>
                    <Plus size={12} />
                    Añadir
                  </button>
                )}
              </motion.li>
            </AnimatePresence>
          </ul>
        </div>
      </div>
      <motion.div className="grid gap-3 mt-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }} variants={LIST} initial="hidden" animate="show">
        {starts.slice(0, 3).map((q) => {
          const [label, Ic] = kind(q);
          return (
            <motion.button key={q} variants={ITEM} whileHover={{ y: -2 }} whileTap={{ scale: 0.985 }} onClick={() => onStart(q)} className="sf bd rounded-lg p-4 text-left flex flex-col gap-3">
              <span className="flex items-center justify-between">
                <span className="inline-flex items-center justify-center rounded-md sb bd" style={{ width: 34, height: 34 }}>
                  <Ic size={16} />
                </span>
                <ArrowUpRight size={15} className="mut" />
              </span>
              <span>
                <span className="lbl block">{label}</span>
                <span className="text-sm font-medium block mt-0.5" style={{ lineHeight: 1.35 }}>
                  {q}
                </span>
              </span>
            </motion.button>
          );
        })}
      </motion.div>
    </motion.section>
  );
}
