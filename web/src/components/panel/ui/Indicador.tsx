import { clsx } from "clsx";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import type { Tono } from "./Insignia";

const PUNTO: Record<Tono, string> = {
  disponible: "bg-estado-disponible",
  uso: "bg-estado-uso",
  alerta: "bg-estado-alerta",
  critico: "bg-estado-critico",
  inactivo: "bg-estado-inactivo",
  acento: "bg-ambar",
};

/**
 * Tarjeta de indicador: rótulo con punto de color, cifra grande con números tabulares y nota.
 * Si `valor` es null muestra `pendiente` (texto ya traducido) en vez de un cero engañoso.
 */
export function Indicador({
  rotulo,
  valor,
  nota,
  pendiente,
  tono = "acento",
  href,
  accion,
}: {
  rotulo: string;
  valor: number | string | null;
  nota?: string;
  pendiente?: string;
  tono?: Tono;
  href?: StaticPathname;
  accion?: string;
}) {
  const contenido = (
    <>
      <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
        <span aria-hidden className={clsx("size-2 rounded-full", PUNTO[tono])} />
        {rotulo}
      </p>
      {valor === null ? (
        <p className="mt-3 text-[15px] font-medium text-ink-muted">{pendiente}</p>
      ) : (
        <p className="mt-2 font-sans text-4xl font-semibold leading-none tracking-tight tabular-nums text-ink">{valor}</p>
      )}
      {nota && <p className="mt-2 text-[13px] leading-snug text-ink-muted">{nota}</p>}
      {href && accion && (
        <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-enlace">
          {accion}
          <ArrowUpRight aria-hidden size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      )}
    </>
  );
  const caja = "block rounded-md border border-line bg-surface-raised p-4 shadow-[var(--shadow-1)]";
  if (href) {
    return (
      <Link href={href} className={clsx(caja, "group transition-colors hover:border-line-strong hover:bg-surface")}>
        {contenido}
      </Link>
    );
  }
  return <div className={caja}>{contenido}</div>;
}
