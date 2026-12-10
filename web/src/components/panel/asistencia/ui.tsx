import { clsx } from "clsx";
import type { LucideIcon } from "lucide-react";

export type Tono = "disponible" | "uso" | "alerta" | "critico" | "inactivo";

const TONOS: Record<Tono, { caja: string; punto: string }> = {
  disponible: { caja: "bg-estado-disponible-fondo text-estado-disponible", punto: "bg-estado-disponible" },
  uso: { caja: "bg-estado-uso-fondo text-estado-uso", punto: "bg-estado-uso" },
  alerta: { caja: "bg-estado-alerta-fondo text-estado-alerta", punto: "bg-estado-alerta" },
  critico: { caja: "bg-estado-critico-fondo text-estado-critico", punto: "bg-estado-critico" },
  inactivo: { caja: "bg-estado-inactivo-fondo text-estado-inactivo", punto: "bg-estado-inactivo" },
};

/** Insignia de estado: punto de color y texto (el color nunca es la única señal). */
export function Insignia({ tono, children, className }: { tono: Tono; children: React.ReactNode; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-[13px] font-medium", TONOS[tono].caja, className)}>
      <span aria-hidden className={clsx("size-1.5 rounded-full", TONOS[tono].punto)} />
      {children}
    </span>
  );
}

export function Punto({ tono }: { tono: Tono }) {
  return <span aria-hidden className={clsx("inline-block size-2 rounded-full", TONOS[tono].punto)} />;
}

/** Tarjeta de indicador: número grande tabular con punto de color junto a la etiqueta. */
export function Indicador({ etiqueta, valor, detalle, tono }: { etiqueta: string; valor: React.ReactNode; detalle?: string; tono?: Tono }) {
  return (
    <div className="rounded-md border border-line bg-surface-raised p-4 shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
      <p className="flex items-center gap-2 text-[13px] font-medium text-ink-muted">
        {tono && <Punto tono={tono} />}
        {etiqueta}
      </p>
      <p className="mt-1 text-3xl font-semibold tabular-nums text-ink">{valor}</p>
      {detalle && <p className="mt-0.5 text-[13px] text-ink-muted">{detalle}</p>}
    </div>
  );
}

/** Encabezado de página del módulo: el único h1. */
export function Encabezado({ titulo, texto, children, antes }: { titulo: string; texto?: string; children?: React.ReactNode; antes?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-end md:justify-between print:mb-3 print:pb-2">
      <div className="min-w-0">
        {antes}
        <h1 className="font-titular text-3xl leading-tight tracking-[-0.01em] text-ink md:text-[40px]">{titulo}</h1>
        {texto && <p className="mt-1.5 max-w-2xl text-[15px] text-ink-muted print:hidden">{texto}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">{children}</div>}
    </header>
  );
}

export function Seccion({ titulo, children, acciones, id, className }: { titulo: string; children: React.ReactNode; acciones?: React.ReactNode; id?: string; className?: string }) {
  return (
    <section aria-labelledby={id} className={clsx("mt-8", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id={id} className="text-lg font-semibold text-ink">
          {titulo}
        </h2>
        {acciones}
      </div>
      {children}
    </section>
  );
}

export function SinDatos({ icono: Icono, titulo, texto, children }: { icono?: LucideIcon; titulo: string; texto?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-md border border-dashed border-line-strong bg-surface-raised px-6 py-12 text-center">
      {Icono && <Icono aria-hidden className="mb-3 size-8 text-ink-muted" strokeWidth={1.5} />}
      <p className="text-base font-semibold text-ink">{titulo}</p>
      {texto && <p className="mt-1 max-w-md text-[15px] text-ink-muted">{texto}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

/** Contenedor de tabla con desplazamiento horizontal accesible. */
export function MarcoTabla({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div role="region" aria-label={etiqueta} tabIndex={0} className="overflow-x-auto rounded-md border border-line bg-surface-raised focus-visible:outline-2">
      {children}
    </div>
  );
}

export const th = "whitespace-nowrap border-b border-line bg-surface-sunken px-3 py-2 text-left text-[12px] font-semibold uppercase tracking-wide text-ink-muted";
export const td = "border-b border-line px-3 py-2 align-middle text-[14px] text-ink";
export const tdNum = clsx(td, "text-right tabular-nums");
export const thNum = clsx(th, "text-right");
/** Encabezado numérico que sí puede partirse en dos líneas (tablas anchas como el reporte). */
export const thNumMulti = "border-b border-line bg-surface-sunken px-3 py-2 text-right align-bottom text-[12px] font-semibold uppercase leading-tight tracking-wide text-ink-muted";
export const campo = "w-full rounded-sm border border-line-strong bg-surface px-3 py-2 text-[15px] text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-focus";
/** Campo sin ancho fijo, para controles en línea. */
export const campoEnLinea = campo.replace("w-full ", "");
export const etiqueta = "mb-1 block text-[13px] font-medium text-ink";
export const ayuda = "mt-1 text-[12px] text-ink-muted";
