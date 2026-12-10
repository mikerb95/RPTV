"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import type { TipoProduccion } from "@/content/producciones";
import { Poster } from "./Poster";

export type ItemCatalogo = { slug: string; titulo: string; tipos: TipoProduccion[]; color: string; logline: string; formato: string };

/** Catálogo filtrable por tipo; las fichas entran escalonadas al cambiar de filtro. */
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
                activo ? "border-transparent bg-accion text-on-accion" : "border-line text-ink hover:border-line-strong",
              )}
            >
              <span className="relative">{t(`tipos.${op}`)}</span>
              <span className={clsx("relative text-[13px] tabular-nums", activo ? "opacity-80" : "text-ink-muted")}>{cuenta}</span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        {t("filtros.resultado", { count: visibles.length })}
      </p>

      {/* Al cambiar de filtro la lista se vuelve a montar y cada ficha entra escalonada. */}
      <ul key={filtro} className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-5">
          {visibles.map((p, i) => (
            <li key={p.slug} className={filtro === "todas" ? undefined : "entrar"} style={{ animationDelay: `${i * 50}ms` }}>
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
                <p className="mt-1 text-[13px] font-medium text-ink-muted">{p.formato}</p>
                <p className="mt-2 line-clamp-3 text-[15px] text-ink-muted">{p.logline}</p>
              </Link>
            </li>
          ))}
      </ul>
    </div>
  );
}
