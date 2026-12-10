"use client";

import { useActionState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import { buttonClass } from "@/components/ui/Button";
import type { RespuestaAccion } from "@/lib/asistencia/acciones";

type Accion = (prev: unknown, form: FormData) => Promise<RespuestaAccion<unknown>>;

/**
 * Formulario de server action con estado anunciado (aria-live). `exito` es el texto a mostrar al guardar.
 * Si `limpiar`, el formulario se reinicia tras un envío correcto.
 */
export function FormAccion({
  accion,
  children,
  boton,
  variante = "primario",
  exito,
  limpiar,
  className,
  alGuardar,
  compacto,
}: {
  accion: Accion;
  children?: React.ReactNode;
  boton: string;
  variante?: "primario" | "secundario";
  exito?: string;
  limpiar?: boolean;
  className?: string;
  alGuardar?: () => void;
  compacto?: boolean;
}) {
  const t = useTranslations("panel.asistencia");
  const [estado, enviar, pendiente] = useActionState(accion, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) {
      if (limpiar) ref.current?.reset();
      alGuardar?.();
    }
  }, [estado, limpiar, alGuardar]);
  return (
    <form ref={ref} action={enviar} className={className}>
      {children}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pendiente} className={clsx(buttonClass(variante), compacto ? "px-3 py-1 text-[14px]" : "px-4 py-2")}>
          {pendiente ? t("comun.guardando") : boton}
        </button>
        <p aria-live="polite" role="status" className={clsx("text-[14px]", estado?.ok ? "text-estado-disponible" : "text-estado-critico")}>
          {estado && (estado.ok ? (exito ?? t("comun.guardado")) : t(`errores.${estado.error}` as "errores.inesperado"))}
        </p>
      </div>
    </form>
  );
}
