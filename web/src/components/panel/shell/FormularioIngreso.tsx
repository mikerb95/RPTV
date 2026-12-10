"use client";

import { useActionState, useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { clsx } from "clsx";
import { ingresar, type EstadoIngreso } from "@/lib/auth/acciones";
import { controlClass } from "@/components/panel/ui/Campo";

/** Formulario de acceso. El error es genérico: nunca dice si el correo existe. */
export function FormularioIngreso() {
  const t = useTranslations("panel.ingresar");
  const [estado, enviar, pendiente] = useActionState<EstadoIngreso, FormData>(ingresar, {});
  const [verClave, setVerClave] = useState(false);
  const idError = useId();
  const hayError = Boolean(estado.error);
  const invalido = estado.error === "credenciales" || estado.error === "datos";

  return (
    <form action={enviar} noValidate className="flex flex-col gap-5" aria-describedby={hayError ? idError : undefined}>
      <div aria-live="assertive" aria-atomic="true">
        {estado.error && (
          <p id={idError} role="alert" className="rounded-sm bg-estado-critico-fondo px-3.5 py-3 text-[14px] font-medium leading-snug text-estado-critico">
            {t(`errores.${estado.error}`)}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="ingreso-email" className="text-[13px] font-semibold text-ink">
          {t("email")}
        </label>
        <input
          id="ingreso-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          defaultValue={estado.email}
          aria-invalid={invalido || undefined}
          className={clsx(controlClass, "h-11")}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="ingreso-clave" className="text-[13px] font-semibold text-ink">
          {t("clave")}
        </label>
        <div className="relative">
          <input
            id="ingreso-clave"
            name="password"
            type={verClave ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={invalido || undefined}
            className={clsx(controlClass, "h-11 pr-12")}
          />
          <button
            type="button"
            onClick={() => setVerClave((v) => !v)}
            aria-pressed={verClave}
            aria-label={verClave ? t("ocultarClave") : t("verClave")}
            className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-sm text-ink-muted hover:text-ink"
          >
            {verClave ? <EyeOff aria-hidden size={18} /> : <Eye aria-hidden size={18} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={pendiente}
        className="group mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-xs bg-accion px-5 text-[15px] font-semibold text-on-accion transition-colors hover:bg-accion-hover disabled:cursor-wait disabled:opacity-70"
      >
        {pendiente ? (
          <>
            <LoaderCircle aria-hidden size={18} className="motion-safe:animate-spin" />
            {t("enviando")}
          </>
        ) : (
          <>
            {t("enviar")}
            <ArrowRight aria-hidden size={18} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
          </>
        )}
      </button>

      <p className="text-[13px] leading-snug text-ink-muted">{t("ayuda")}</p>
    </form>
  );
}
