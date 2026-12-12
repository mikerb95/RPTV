"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { clsx } from "clsx";
import { buttonClass } from "@/components/ui/Button";

/** Diálogo modal nativo (<dialog>): foco atrapado, Esc cierra, el foco vuelve al botón que lo abrió. */
export function Dialogo({
  boton,
  titulo,
  children,
  variante = "primario",
  claseBoton,
}: {
  boton: React.ReactNode;
  titulo: string;
  children: (cerrar: () => void) => React.ReactNode;
  variante?: "primario" | "secundario" | "texto";
  claseBoton?: string;
}) {
  const t = useTranslations("panel.asistencia.comun");
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  const [abierto, setAbierto] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);
  const cerrar = () => setAbierto(false);
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} className={clsx(buttonClass(variante), claseBoton)}>
        {boton}
      </button>
      <dialog
        ref={ref}
        onClose={() => setAbierto(false)}
        aria-labelledby={idTitulo}
        className="mg-dialogo m-auto w-[min(40rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface-raised p-0 text-ink shadow-2xl backdrop:bg-negro/70"
      >
        {abierto && (
          <div className="max-h-[85vh] overflow-y-auto p-5">
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 id={idTitulo} className="text-lg font-semibold">
                {titulo}
              </h2>
              <button type="button" onClick={cerrar} className="rounded-xs p-1 text-ink-muted hover:text-ink" aria-label={t("cerrar")}>
                <X aria-hidden className="size-5" />
              </button>
            </div>
            {children(cerrar)}
          </div>
        )}
      </dialog>
    </>
  );
}
