import { getTranslations } from "next-intl/server";
import { Search } from "lucide-react";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import { controlClass } from "@/components/panel/ui/Campo";
import type { Filtros } from "./tonos";

const TIPOS = ["cotizacion", "hoja_de_vida", "agencia", "academia", "otro"] as const;

/**
 * Filtros como formulario GET: funciona sin JavaScript y deja la URL compartible.
 * El estado viaja oculto porque se elige con las pestañas.
 */
export async function FiltrosBandeja({ filtros }: { filtros: Filtros }) {
  const t = await getTranslations("panel.solicitudes");
  const hayFiltros = Boolean(filtros.q || filtros.tipo || filtros.asignado);
  return (
    <form role="search" aria-label={t("filtros.label")} className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px_180px_auto] sm:items-end">
      {filtros.estado && <input type="hidden" name="estado" value={filtros.estado} />}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-q" className="text-[13px] font-semibold">
          {t("filtros.buscar")}
        </label>
        <div className="relative">
          <Search aria-hidden size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input id="f-q" name="q" type="search" defaultValue={filtros.q} placeholder={t("filtros.buscarPista")} className={clsx(controlClass, "h-10 pl-9")} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-tipo" className="text-[13px] font-semibold">
          {t("filtros.tipo")}
        </label>
        <select id="f-tipo" name="tipo" defaultValue={filtros.tipo ?? ""} className={clsx(controlClass, "h-10")}>
          <option value="">{t("filtros.todos")}</option>
          {TIPOS.map((tp) => (
            <option key={tp} value={tp}>
              {t(`tipos.${tp}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-asignado" className="text-[13px] font-semibold">
          {t("filtros.asignado")}
        </label>
        <select id="f-asignado" name="asignado" defaultValue={filtros.asignado ?? ""} className={clsx(controlClass, "h-10")}>
          <option value="">{t("filtros.cualquiera")}</option>
          <option value="yo">{t("filtros.mias")}</option>
          <option value="nadie">{t("filtros.sinAsignar")}</option>
        </select>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" className="h-10 rounded-xs bg-accion px-4 text-[14px] font-semibold text-on-accion hover:bg-accion-hover">
          {t("filtros.aplicar")}
        </button>
        {hayFiltros && (
          <Link
            href={{ pathname: "/panel/solicitudes", query: filtros.estado ? { estado: filtros.estado } : {} }}
            className="text-[14px] text-enlace underline underline-offset-4"
          >
            {t("filtros.limpiar")}
          </Link>
        )}
      </div>
    </form>
  );
}
