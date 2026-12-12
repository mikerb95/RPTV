"use client";

import { useEffect, useId, useRef } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { clsx } from "clsx";

/**
 * Diálogo modal accesible sobre <dialog> nativo: atrapa el foco, Escape lo cierra, devuelve el foco
 * al elemento que lo abrió y deja inerte el resto de la página. Controlado con `abierto` y `onCerrar`.
 */
export function Dialogo({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  children,
  ancho = "md",
  lateral = false,
}: {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  descripcion?: string;
  children: React.ReactNode;
  ancho?: "sm" | "md" | "lg";
  /** Panel pegado a la derecha (detalle), en vez de centrado. */
  lateral?: boolean;
}) {
  const t = useTranslations("panel.ui");
  const ref = useRef<HTMLDialogElement>(null);
  const presionFuera = useRef(false);
  const idTitulo = useId();
  const idDesc = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      aria-describedby={descripcion ? idDesc : undefined}
      onClose={onCerrar}
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      onMouseDown={(e) => {
        presionFuera.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // Clic en el fondo (fuera de la caja) cierra. Solo si el clic también empezó fuera: seleccionar texto
        // dentro de un campo y soltar sobre el fondo no debe cerrar el diálogo ni perder lo escrito.
        if (e.target === e.currentTarget && presionFuera.current) onCerrar();
        presionFuera.current = false;
      }}
      className={clsx(
        lateral ? "mg-lateral" : "mg-dialogo",
        "m-0 max-h-dvh max-w-none bg-transparent p-0 text-ink backdrop:bg-[var(--velo)] backdrop:backdrop-blur-[2px]",
        lateral ? "ml-auto h-dvh w-full sm:w-[min(560px,100vw)]" : "fixed inset-0 m-auto h-fit w-[calc(100vw-24px)]",
        !lateral && ancho === "sm" && "sm:max-w-md",
        !lateral && ancho === "md" && "sm:max-w-xl",
        !lateral && ancho === "lg" && "sm:max-w-3xl",
      )}
    >
      <div
        className={clsx(
          "flex flex-col border border-line bg-surface shadow-[var(--shadow-2)]",
          lateral ? "h-full" : "max-h-[calc(100dvh-24px)] rounded-lg",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id={idTitulo} className="text-lg font-semibold leading-snug text-ink">
              {titulo}
            </h2>
            {descripcion && (
              <p id={idDesc} className="mt-0.5 text-sm text-ink-muted">
                {descripcion}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label={t("cerrar")}
            className="-mr-1.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-surface-raised hover:text-ink"
          >
            <X aria-hidden size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{abierto ? children : null}</div>
      </div>
    </dialog>
  );
}
