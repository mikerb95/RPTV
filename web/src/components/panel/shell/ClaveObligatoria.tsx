"use client";

import { useTranslations } from "next-intl";
import { KeyRound } from "lucide-react";
import type { EstadoClave } from "@/lib/auth/acciones";
import { FormularioClave } from "./CambiarClave";

type Accion = (prev: EstadoClave, fd: FormData) => Promise<EstadoClave>;

/**
 * Ocupa el lugar de la página cuando la cuenta entró con una contraseña temporal (asignada por un admin).
 * Al guardar la nueva, la acción revalida el marco y aparece la página pedida.
 */
export function ClaveObligatoria({ accion, correo }: { accion: Accion; correo: string }) {
  const t = useTranslations("panel.shell.claveTemporal");
  return (
    <section aria-labelledby="clave-temporal-t" className="mx-auto w-full max-w-md py-6 md:py-12">
      <span aria-hidden className="mb-5 inline-flex size-11 items-center justify-center rounded-full bg-surface-raised text-destacado">
        <KeyRound size={20} />
      </span>
      <h1 id="clave-temporal-t" className="text-[26px] font-semibold leading-tight text-balance">
        {t("titulo")}
      </h1>
      <p className="mt-2 text-[15px] text-ink-muted">{t("texto")}</p>
      <div className="mt-6 rounded-md border border-line bg-surface-raised p-5">
        <FormularioClave accion={accion} correo={correo} />
      </div>
    </section>
  );
}
