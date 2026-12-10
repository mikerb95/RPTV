"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { clsx } from "clsx";

export type ColumnaTabla = {
  clave: string;
  titulo: string;
  ordenable?: boolean;
  alinear?: "izquierda" | "derecha" | "centro";
  /** Se oculta por debajo de md para que la tabla quepa en móvil. */
  ocultaEnMovil?: boolean;
  /** Título solo para lectores de pantalla (columna de acciones). */
  tituloOculto?: boolean;
  ancho?: string;
};

export type FilaTabla = {
  id: string;
  /** Contenido ya renderizado de cada celda (puede venir de un Server Component). */
  celdas: Record<string, React.ReactNode>;
  /** Valor para ordenar cada columna ordenable (texto, número o marca de tiempo). */
  orden?: Record<string, string | number | null | undefined>;
  destacada?: boolean;
};

type Orden = { clave: string; dir: "asc" | "desc" } | null;

/**
 * Tabla densa con orden por columna (aria-sort) y paginación en el cliente.
 * Pensada para conjuntos de hasta unos cientos de filas que el servidor ya filtró.
 */
export function Tabla({
  columnas,
  filas,
  porPagina = 25,
  titulo,
  ordenInicial = null,
  vacio,
}: {
  columnas: ColumnaTabla[];
  filas: FilaTabla[];
  porPagina?: number;
  /** Nombre de la tabla para lectores de pantalla (caption). */
  titulo: string;
  ordenInicial?: Orden;
  vacio?: React.ReactNode;
}) {
  const t = useTranslations("panel.ui.tabla");
  const [orden, setOrden] = useState<Orden>(ordenInicial);
  const [pagina, setPagina] = useState(1);

  const ordenadas = useMemo(() => {
    if (!orden) return filas;
    const col = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    const signo = orden.dir === "asc" ? 1 : -1;
    return [...filas].sort((a, b) => {
      const va = a.orden?.[orden.clave];
      const vb = b.orden?.[orden.clave];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * signo;
      return col.compare(String(va), String(vb)) * signo;
    });
  }, [filas, orden]);

  const total = ordenadas.length;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const actual = Math.min(pagina, paginas);
  const desde = total === 0 ? 0 : (actual - 1) * porPagina + 1;
  const hasta = Math.min(actual * porPagina, total);
  const visibles = ordenadas.slice(desde === 0 ? 0 : desde - 1, hasta);

  function alternar(clave: string) {
    setPagina(1);
    setOrden((o) => (o?.clave === clave ? (o.dir === "asc" ? { clave, dir: "desc" } : null) : { clave, dir: "asc" }));
  }

  if (total === 0 && vacio) return <>{vacio}</>;

  return (
    <div className="rounded-md border border-line bg-surface">
      <div role="region" aria-label={titulo} tabIndex={0} className="overflow-x-auto rounded-t-md focus-visible:outline-offset-[-2px]">
        <table className="w-full border-collapse text-left text-[14px] leading-5">
          <caption className="sr-only">{titulo}</caption>
          <thead>
            <tr className="border-b border-line bg-surface-raised">
              {columnas.map((c) => {
                const activa = orden?.clave === c.clave;
                const ariaSort = activa ? (orden!.dir === "asc" ? "ascending" : "descending") : c.ordenable ? "none" : undefined;
                return (
                  <th
                    key={c.clave}
                    scope="col"
                    aria-sort={ariaSort}
                    style={c.ancho ? { width: c.ancho } : undefined}
                    className={clsx(
                      "whitespace-nowrap px-3 py-2.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-muted",
                      c.alinear === "derecha" && "text-right",
                      c.alinear === "centro" && "text-center",
                      c.ocultaEnMovil && "hidden md:table-cell",
                    )}
                  >
                    {c.tituloOculto ? (
                      <span className="sr-only">{c.titulo}</span>
                    ) : c.ordenable ? (
                      <button
                        type="button"
                        onClick={() => alternar(c.clave)}
                        className={clsx("-mx-1 inline-flex items-center gap-1 rounded-xs px-1 py-0.5 uppercase hover:text-ink", activa && "text-ink")}
                      >
                        {c.titulo}
                        {activa ? (
                          orden!.dir === "asc" ? <ArrowUp aria-hidden size={13} /> : <ArrowDown aria-hidden size={13} />
                        ) : (
                          <ArrowUpDown aria-hidden size={13} className="opacity-50" />
                        )}
                      </button>
                    ) : (
                      c.titulo
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visibles.map((f) => (
              <tr key={f.id} className={clsx("border-b border-line last:border-b-0 hover:bg-surface-raised", f.destacada && "bg-surface-raised/60")}>
                {columnas.map((c) => (
                  <td
                    key={c.clave}
                    className={clsx(
                      "px-3 py-2.5 align-middle tabular-nums",
                      c.alinear === "derecha" && "text-right",
                      c.alinear === "centro" && "text-center",
                      c.ocultaEnMovil && "hidden md:table-cell",
                    )}
                  >
                    {f.celdas[c.clave]}
                  </td>
                ))}
              </tr>
            ))}
            {total === 0 && (
              <tr>
                <td colSpan={columnas.length} className="px-3 py-10 text-center text-ink-muted">
                  {t("vacio")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-3 py-2 text-[13px] text-ink-muted">
        <p aria-live="polite" className="tabular-nums">
          {t("rango", { desde, hasta, total })}
        </p>
        {paginas > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPagina(actual - 1)}
              disabled={actual <= 1}
              aria-label={t("anterior")}
              className="inline-flex size-8 items-center justify-center rounded-sm text-ink hover:bg-surface-raised disabled:opacity-40"
            >
              <ChevronLeft aria-hidden size={16} />
            </button>
            <span className="px-2 tabular-nums">{t("pagina", { actual, total: paginas })}</span>
            <button
              type="button"
              onClick={() => setPagina(actual + 1)}
              disabled={actual >= paginas}
              aria-label={t("siguiente")}
              className="inline-flex size-8 items-center justify-center rounded-sm text-ink hover:bg-surface-raised disabled:opacity-40"
            >
              <ChevronRight aria-hidden size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
