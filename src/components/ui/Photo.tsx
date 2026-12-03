/* Fotografía con skeleton mientras carga, zoom sutil al pasar el cursor (si el padre lleva `group`)
   y respaldo del catálogo si la imagen falla: nunca se muestra una imagen rota. */
import { useState, type ReactNode } from "react";
import { PEXELS_CATALOG, type Photo as PhotoT } from "@/services/pexels";

interface Props {
  photo: PhotoT;
  className?: string;
  /** Contenido flotante sobre la foto (badges). */
  children?: ReactNode;
  zoom?: boolean;
}

function Img({ photo, zoom }: { photo: PhotoT; zoom: boolean }) {
  const [ok, setOk] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      {!ok && (
        <div className="absolute inset-0" aria-hidden="true">
          <div className="shimloop w-full h-full" style={{ background: "#F7F7F8" }} />
        </div>
      )}
      <img
        src={failed ? PEXELS_CATALOG.playaGenerica.src : photo.src}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setOk(true)}
        onError={() => (failed ? setOk(true) : setFailed(true))}
        className={"absolute inset-0 w-full h-full object-cover transition-[transform,opacity] duration-300 ease-out " + (zoom ? "group-hover:scale-105 " : "") + (ok ? "opacity-100" : "opacity-0")}
      />
    </>
  );
}

export function Photo({ photo, className = "aspect-[16/10]", children, zoom = true }: Props) {
  return (
    <div className={"relative overflow-hidden " + className}>
      <Img key={photo.src} photo={photo} zoom={zoom} />
      {children}
    </div>
  );
}
