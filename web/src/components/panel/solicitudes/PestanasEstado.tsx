import { getTranslations } from "next-intl/server";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import { aQuery, TONO_ESTADO, type Filtros } from "./tonos";

const PUNTO = {
  alerta: "bg-estado-alerta",
  uso: "bg-estado-uso",
  disponible: "bg-estado-disponible",
  inactivo: "bg-estado-inactivo",
} as const;

/** Pestañas por estado con su conteo (los demás filtros se conservan). */
export async function PestanasEstado({ filtros, conteos }: { filtros: Filtros; conteos: Record<keyof typeof TONO_ESTADO, number> }) {
  const t = await getTranslations("panel.solicitudes");
  const total = Object.values(conteos).reduce((a, b) => a + b, 0);
  const items: { clave?: keyof typeof TONO_ESTADO; label: string; n: number }[] = [
    { label: t("todas"), n: total },
    ...(Object.keys(TONO_ESTADO) as (keyof typeof TONO_ESTADO)[]).map((e) => ({ clave: e, label: t(`estados.${e}`), n: conteos[e] })),
  ];
  return (
    <nav aria-label={t("porEstado")} className="-mx-1 mb-4 overflow-x-auto">
      <ul className="flex min-w-max gap-1 px-1">
        {items.map((it) => {
          const actual = (filtros.estado ?? undefined) === it.clave;
          return (
            <li key={it.clave ?? "todas"}>
              <Link
                href={{ pathname: "/panel/solicitudes", query: aQuery(filtros, { estado: it.clave }) }}
                aria-current={actual ? "page" : undefined}
                className={clsx(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[14px] font-medium transition-colors",
                  actual ? "border-ink bg-ink text-surface" : "border-line text-ink-muted hover:border-line-strong hover:text-ink",
                )}
              >
                {it.clave && <span aria-hidden className={clsx("size-1.5 rounded-full", PUNTO[TONO_ESTADO[it.clave] as keyof typeof PUNTO])} />}
                {it.label}
                <span className={clsx("tabular-nums text-[13px]", actual ? "text-surface/70" : "text-ink-muted")}>{it.n}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
