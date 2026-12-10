"use client";

import { clsx } from "clsx";
import { useTranslations } from "next-intl";
import type { CampoError } from "@/app/actions/sitio";

export const CONTROL =
  "block w-full rounded-xs border border-line-strong bg-surface-raised px-4 py-3 text-[16px] text-ink placeholder:text-ink-muted/70 transition-colors hover:border-ink focus:border-ink aria-[invalid=true]:border-estado-critico";

/** Campo con etiqueta visible, ayuda y error enlazados con aria-describedby. */
export function Campo({
  id,
  label,
  error,
  ayuda,
  requerido,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: CampoError;
  ayuda?: string;
  requerido?: boolean;
  className?: string;
  children: (props: { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string; required?: boolean }) => React.ReactNode;
}) {
  const t = useTranslations("site.forms");
  const describedBy = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={clsx("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
        {requerido ? (
          <span className="ml-1 text-destacado" aria-hidden>*</span>
        ) : (
          <span className="ml-2 text-[13px] font-normal text-ink-muted">{t("opcional")}</span>
        )}
      </label>
      {children({ id, name: id, "aria-invalid": Boolean(error), "aria-describedby": describedBy, required: requerido })}
      {ayuda && (
        <p id={`${id}-ayuda`} className="text-[13px] text-ink-muted">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-[14px] font-medium text-estado-critico">
          {t(`errors.${error}`)}
        </p>
      )}
    </div>
  );
}
