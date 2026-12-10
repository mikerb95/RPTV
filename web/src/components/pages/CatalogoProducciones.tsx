"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import type { TipoProduccion } from "@/content/producciones";
import { Poster } from "./Poster";

export type ItemCatalogo = { slug: string; titulo: string; tipos: TipoProduccion[]; color: string; logline: string; formato: string };

/** Catálogo filtrable por tipo, con transición de reordenamiento. */
export function CatalogoProducciones({ items, tipos }: { items: ItemCatalogo[]; tipos: readonly TipoProduccion[] }) {
  const t = useTranslations("site.producciones");
  const [filtro, setFiltro] = useState<TipoProduccion | "todas">("todas");
  const visibles = filtro === "todas" ? items : items.filter((p) => p.tipos.includes(filtro));
  const opciones = ["todas", ...tipos.filter((tp) => items.some((p) => p.tipos.includes(tp)))] as const;

  return (
    <div>
      <div role="group" aria-label={t("filtros.label")} className="flex flex-wrap gap-2">
        {opciones.map((op) => {
          const activo = filtro === op;
          const cuenta = op === "todas" ? items.length : items.filter((p) => p.tipos.includes(op)).length;
          return (
            <button
              key={op}
              type="button"
              aria-pressed={activo}
              onClick={() => setFiltro(op)}
              className={clsx(
                "relative inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-[15px] font-medium transition-colors",
                activo ? "border-transparent text-on-accion" : "border-line text-ink hover:border-line-strong",
              )}
            >
              {activo && (
                <motion.span layoutId="filtro-activo" className="absolute inset-0 -z-0 rounded-full bg-accion" transition={{ type: "spring", bounce: 0, duration: 0.45 }} />
              )}
              <span className="relative">{t(`tipos.${op}`)}</span>
              <span className={clsx("relative text-[13px] tabular-nums", activo ? "opacity-80" : "text-ink-muted")}>{cuenta}</span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        {t("filtros.resultado", { count: visibles.length })}
      </p>

      <motion.ul layout className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {visibles.map((p) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
            >
              <Link
                href={{ pathname: "/producciones/[slug]", params: { slug: p.slug } }}
                className="group block rounded-xs focus-visible:outline-offset-4"
              >
                <div className="overflow-hidden shadow-[var(--shadow-2)]">
                  <div className="transition-transform duration-700 ease-[cubic-bezier(.2,0,0,1)] motion-safe:group-hover:scale-[1.04]">
                    <Poster titulo={p.titulo} kicker={t(`tipos.${p.tipos[0]}`)} color={p.color} />
                  </div>
                </div>
                <h3 className="mt-4 flex items-start justify-between gap-2 font-titular text-2xl leading-tight">
                  <span className="group-hover:text-destacado">{p.titulo}</span>
                  <ArrowUpRight aria-hidden size={20} className="mt-1 shrink-0 text-ink-muted transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                </h3>
                <p className="mt-1 text-[13px] font-medium uppercase tracking-[0.08em] text-ink-muted">{p.formato}</p>
                <p className="mt-2 line-clamp-3 text-[15px] text-ink-muted">{p.logline}</p>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
