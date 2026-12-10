import { clsx } from "clsx";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import type { Tono } from "./Insignia";

/** La cifra toma el color del estado solo cuando pide atención; si no, va en tinta normal. */
const CIFRA: Record<Tono, string> = {
  disponible: "text-ink",
  uso: "text-ink",
  alerta: "text-estado-alerta",
  critico: "text-estado-critico",
  inactivo: "text-ink-muted",
  acento: "text-ink",
};

/**
 * Tarjeta de indicador: rótulo, cifra grande (en color de estado si pide atención) con números tabulares y nota.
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
      <p className="text-[13px] font-semibold text-ink-muted">
        {rotulo}
      </p>
      {valor === null ? (
        <p className="mt-3 text-[15px] font-medium text-ink-muted">{pendiente}</p>
      ) : (
        <p className={clsx("mt-2 font-sans text-4xl font-semibold leading-none tracking-tight tabular-nums", CIFRA[tono])}>{valor}</p>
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
