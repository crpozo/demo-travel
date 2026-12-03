import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CornerDownLeft, Search, type IconType } from "./icons";

export interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: IconType;
  run: () => void;
}

interface Props {
  items: PaletteItem[];
  onClose: () => void;
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Paleta de comandos (Ctrl/⌘ + K): ir a una vista, abrir un expediente o lanzar una acción. */
export function CommandPalette({ onClose, items }: Props) {
  const [q, setQ] = useState("");
  const [act, setAct] = useState(0);
  const inRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const list = items.filter((it) => !q || norm(it.label + " " + it.group + " " + (it.hint || "")).includes(norm(q)));
  useEffect(() => {
    inRef.current?.focus();
  }, []);
  useEffect(() => {
    const el = listRef.current && listRef.current.querySelector('[data-act="1"]');
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [act]);
  const run = (it: PaletteItem) => {
    onClose();
    it.run();
  };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAct((a) => Math.min(list.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAct((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (list[act]) run(list[act]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };
  let lastG: string | null = null;
  return (
    <div className="fixed inset-0 z-50 flex justify-center px-4" style={{ background: "rgba(20,20,15,0.4)", paddingTop: "14vh" }} onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Paleta de comandos"
        className="rounded-xl w-full overflow-hidden flex flex-col fi"
        style={{ maxWidth: 580, maxHeight: "62vh", background: "#FFFFFF", boxShadow: "0 0 0 1px rgba(20,20,15,.08), 0 18px 48px -12px rgba(20,20,15,.35)" }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 bb" style={{ padding: "0 16px 0 18px", background: "#FFFFFF" }}>
          <Search size={18} className="mut" />
          <input
            ref={inRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAct(0);
            }}
            onKeyDown={key}
            placeholder={"Ir a una vista o abrir un expediente\u2026"}
            className="pal-in flex-1 text-base ink"
            style={{ padding: "16px 0", minWidth: 0, fontFamily: "inherit" }}
            aria-label="Buscar comando"
            role="combobox"
            aria-expanded="true"
            aria-controls="pal-list"
            aria-activedescendant={list[act] ? "pal-" + list[act].id : undefined}
          />
          <span className="kbd">esc</span>
        </div>
        <ul id="pal-list" ref={listRef} role="listbox" className="overflow-y-auto scr py-1" style={{ background: "#FFFFFF" }}>
          {list.length === 0 && <li className="px-4 py-6 text-sm mut text-center">Sin resultados para «{q}».</li>}
          {list.map((it, i) => {
            const head = it.group !== lastG;
            lastG = it.group;
            const Ic = it.icon;
            return (
              <Fragment key={it.id}>
                {head && (
                  <li className="px-4 pt-3 pb-1 text-xs mut" role="presentation">
                    {it.group}
                  </li>
                )}
                <li
                  id={"pal-" + it.id}
                  role="option"
                  aria-selected={i === act}
                  data-act={i === act ? "1" : "0"}
                  onMouseMove={() => setAct(i)}
                  onClick={() => run(it)}
                  className={"mx-1.5 px-3 py-2 rounded-md flex items-center gap-3 cursor-pointer text-sm " + (i === act ? "sb" : "")}
                >
                  <Ic size={16} className={i === act ? "ink" : "mut"} />
                  <span className="flex-1 font-medium">{it.label}</span>
                  {it.hint && <span className="text-xs mut">{it.hint}</span>}
                  {i === act && <CornerDownLeft size={14} className="mut" />}
                </li>
              </Fragment>
            );
          })}
        </ul>
        <div className="bt px-4 py-2 flex gap-4 text-xs mut sb">
          <span>
            <span className="kbd">↑</span> <span className="kbd">↓</span>
            {" navegar"}
          </span>
          <span>
            <span className="kbd">↵</span>
            {" abrir"}
          </span>
          <span>
            <span className="kbd">esc</span>
            {" cerrar"}
          </span>
        </div>
      </div>
    </div>
  );
}
