import { clsx } from "clsx";

/** Clases comunes de input, select y textarea del panel. */
export const controlClass = clsx(
  "w-full rounded-sm border border-line-strong/60 bg-surface px-3 py-2 text-[15px] text-ink placeholder:text-ink-muted/70",
  "transition-colors hover:border-line-strong focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-0",
  "aria-[invalid=true]:border-estado-critico disabled:opacity-60",
);

/** Campo de formulario: etiqueta, control (children con el mismo id), ayuda y error anunciado. */
export function Campo({
  id,
  etiqueta,
  ayuda,
  error,
  children,
  className,
}: {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {etiqueta}
      </label>
      {children}
      {ayuda && !error && (
        <p id={`${id}-ayuda`} className="text-[13px] text-ink-muted">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-[13px] font-medium text-estado-critico">
          {error}
        </p>
      )}
    </div>
  );
}
