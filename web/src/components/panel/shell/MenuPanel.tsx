"use client";

import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import {
  CalendarClock,
  ChartColumn,
  Clock,
  FileUp,
  FingerprintPattern,
  Inbox,
  LayoutDashboard,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import type { EntradaMenu, IconoMenu } from "@/lib/auth/roles";

export const ICONOS: Record<IconoMenu, LucideIcon> = {
  inicio: LayoutDashboard,
  asistencia: Clock,
  marcar: FingerprintPattern,
  importar: FileUp,
  empleados: Users,
  novedades: CalendarClock,
  reportes: ChartColumn,
  solicitudes: Inbox,
  configuracion: Settings,
};

const ORDEN_GRUPOS: EntradaMenu["grupo"][] = ["general", "personas", "comercial", "sistema"];

/** La entrada activa es la de ruta más larga que coincide (Marcar gana a Asistencia en /panel/asistencia/marcar). */
function claveActiva(pathname: string, entradas: readonly EntradaMenu[]) {
  let mejor: EntradaMenu | undefined;
  for (const e of entradas) {
    const coincide = pathname === e.href || (e.href !== "/panel" && pathname.startsWith(`${e.href}/`));
    if (coincide && (!mejor || e.href.length > mejor.href.length)) mejor = e;
  }
  return mejor?.clave;
}

/** Lista de navegación del panel, agrupada. `compacto` deja solo iconos (menú lateral colapsado). */
export function MenuPanel({ entradas, compacto = false, onNavegar }: { entradas: readonly EntradaMenu[]; compacto?: boolean; onNavegar?: () => void }) {
  const t = useTranslations("panel.menu");
  const pathname = usePathname();
  const activa = claveActiva(pathname, entradas);
  const grupos = ORDEN_GRUPOS.map((g) => ({ g, items: entradas.filter((e) => e.grupo === g) })).filter((x) => x.items.length > 0);

  return (
    <div className="flex flex-col gap-5">
      {grupos.map(({ g, items }) => (
        <div key={g}>
          {compacto ? (
            <span className="sr-only">{t(`grupos.${g}`)}</span>
          ) : (
            g !== "general" && (
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted/80">{t(`grupos.${g}`)}</p>
            )
          )}
          <ul className="flex flex-col gap-0.5">
            {items.map((e) => {
              const Icono = ICONOS[e.clave];
              const actual = activa === e.clave;
              return (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    onClick={onNavegar}
                    aria-current={actual ? "page" : undefined}
                    title={compacto ? t(e.clave) : undefined}
                    className={clsx(
                      "group relative flex items-center gap-3 rounded-sm text-[14px] font-medium transition-colors",
                      compacto ? "size-10 justify-center" : "px-3 py-2",
                      actual ? "bg-ambar/15 text-ink" : "text-ink-muted hover:bg-surface-raised hover:text-ink",
                    )}
                  >
                    <Icono aria-hidden size={18} className={clsx("shrink-0", actual ? "text-destacado" : "text-ink-muted group-hover:text-ink")} />
                    <span className={compacto ? "sr-only" : "truncate"}>{t(e.clave)}</span>
                    {actual && !compacto && <span aria-hidden className="ml-auto size-1.5 rounded-full bg-ambar" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
