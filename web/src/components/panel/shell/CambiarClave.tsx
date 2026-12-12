"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { CircleCheck, KeyRound } from "lucide-react";
import { Dialogo } from "@/components/panel/ui/Dialogo";
import { Campo, controlClass } from "@/components/panel/ui/Campo";
import type { EstadoClave } from "@/lib/auth/acciones";

const MIN_CLAVE = 12;

type Accion = (prev: EstadoClave, fd: FormData) => Promise<EstadoClave>;

export function FormularioClave({ accion, correo }: { accion: Accion; correo: string }) {
  const t = useTranslations("panel.shell.clave");
  const [estado, enviar, pendiente] = useActionState<EstadoClave, FormData>(accion, {});
  if (estado.ok) {
    return (
      <p role="status" className="inline-flex items-center gap-2 text-[15px] text-estado-disponible">
        <CircleCheck aria-hidden size={18} />
        {t("lista")}
      </p>
    );
  }
  return (
    <form action={enviar} className="flex flex-col gap-4">
      <input type="email" name="usuario" autoComplete="username" value={correo} hidden readOnly />
      <Campo id="mc-actual" etiqueta={t("actual")}>
        <input
          id="mc-actual"
          name="actual"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={estado.error === "actual" || undefined}
          className={controlClass}
        />
      </Campo>
      <Campo id="mc-nueva" etiqueta={t("nueva")} ayuda={t("ayuda", { min: MIN_CLAVE })}>
        <input
          id="mc-nueva"
          name="nueva"
          type="password"
          autoComplete="new-password"
          required
          minLength={MIN_CLAVE}
          maxLength={128}
          aria-invalid={estado.error === "nueva" || estado.error === "igual" || undefined}
          aria-describedby="mc-nueva-ayuda"
          className={controlClass}
        />
      </Campo>
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button type="submit" disabled={pendiente} className="h-10 rounded-xs bg-accion px-5 text-[14px] font-semibold text-on-accion hover:bg-accion-hover disabled:opacity-60">
          {pendiente ? t("guardando") : t("guardar")}
        </button>
        <p aria-live="polite" className="text-[13px] font-medium text-estado-critico">
          {estado.error && t(`errores.${estado.error}`, { min: MIN_CLAVE })}
        </p>
      </div>
    </form>
  );
}

/** Botón de la cabecera que abre el cambio de la propia contraseña. */
export function CambiarClave({ accion, correo }: { accion: Accion; correo: string }) {
  const t = useTranslations("panel.shell.clave");
  const [abierto, setAbierto] = useState(false);
  // Cada apertura monta un formulario nuevo (sin el mensaje de la vez anterior).
  const [vez, setVez] = useState(0);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setVez((v) => v + 1);
          setAbierto(true);
        }}
        aria-label={t("abrir")}
        title={t("abrir")}
        className="inline-flex size-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
      >
        <KeyRound aria-hidden size={17} />
      </button>
      <Dialogo abierto={abierto} onCerrar={() => setAbierto(false)} titulo={t("titulo")} descripcion={t("texto")} ancho="sm">
        <FormularioClave key={vez} accion={accion} correo={correo} />
      </Dialogo>
    </>
  );
}
