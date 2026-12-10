import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Indicador } from "@/components/panel/ui/Indicador";
import { Insignia } from "@/components/panel/ui/Insignia";
import { EstadoVacio } from "@/components/panel/ui/EstadoVacio";
import { TONO_ESTADO } from "@/components/panel/solicitudes/tonos";
import type { Solicitud } from "@/db/schema/sitio";
import type { EntradaMenu } from "@/lib/auth/roles";
import { ICONOS } from "./iconos";
import { etiquetaAsunto } from "@/components/panel/solicitudes/etiquetas";

export type DatosInicio = {
  nombre: string;
  verSolicitudes: boolean;
  verAsistencia: boolean;
  nuevas: number | null;
  presentes: number | null;
  activos: number | null;
  alertas: number | null;
  ultimas: Solicitud[] | null;
  accesos: readonly EntradaMenu[];
};

/** Contenido del inicio del panel. Recibe los datos ya consultados (o null = pendiente de datos). */
export async function TableroInicio({ datos: d }: { datos: DatosInicio }) {
  const t = await getTranslations("panel");
  const f = await getFormatter();
  const ts = await getTranslations("site.forms");
  const ahora = new Date();
  const hora = Number(f.dateTime(ahora, { hour: "numeric", hourCycle: "h23" }));
  const saludo = hora < 12 ? "manana" : hora < 19 ? "tarde" : "noche";
  const pendiente = t("inicio.pendiente");

  return (
    <>
      <header className="mb-8 border-b border-line pb-6">
        <p className="text-[13px] font-medium text-ink-muted first-letter:uppercase">{f.dateTime(ahora, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        <h1 className="mt-1 font-titular text-4xl leading-tight tracking-[-0.01em] md:text-5xl">
          {t(`inicio.saludo.${saludo}`)}, <span className="italic text-destacado">{d.nombre.split(" ")[0]}</span>
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-muted">{t("inicio.entradilla")}</p>
      </header>

      {(d.verSolicitudes || d.verAsistencia) && (
        <section aria-labelledby="ini-indicadores" className="mb-10">
          <h2 id="ini-indicadores" className="sr-only">
            {t("inicio.indicadores")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {d.verSolicitudes && (
              <Indicador
                rotulo={t("inicio.nuevas")}
                valor={d.nuevas}
                pendiente={pendiente}
                tono="alerta"
                nota={t("inicio.nuevasNota")}
                href="/panel/solicitudes"
                accion={t("inicio.verBandeja")}
              />
            )}
            {d.verAsistencia && (
              <>
                <Indicador
                  rotulo={t("inicio.presentes")}
                  valor={d.presentes === null ? null : d.activos ? `${d.presentes}/${d.activos}` : d.presentes}
                  pendiente={pendiente}
                  tono="disponible"
                  nota={t("inicio.presentesNota")}
                  href="/panel/asistencia"
                  accion={t("inicio.verAsistencia")}
                />
                <Indicador
                  rotulo={t("inicio.alertas")}
                  valor={d.alertas}
                  pendiente={pendiente}
                  tono="critico"
                  nota={t("inicio.alertasNota")}
                  href="/panel/asistencia"
                  accion={t("inicio.revisar")}
                />
              </>
            )}
          </div>
        </section>
      )}

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {d.verSolicitudes && (
          <section aria-labelledby="ini-ultimas">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 id="ini-ultimas" className="text-[17px] font-semibold">
                {t("inicio.ultimas")}
              </h2>
              <Link href="/panel/solicitudes" className="inline-flex items-center gap-1 text-[14px] font-semibold text-enlace hover:underline hover:underline-offset-4">
                {t("inicio.verTodas")}
                <ArrowRight aria-hidden size={14} />
              </Link>
            </div>
            {d.ultimas && d.ultimas.length > 0 ? (
              <ul className="divide-y divide-line rounded-md border border-line">
                {d.ultimas.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={{ pathname: "/panel/solicitudes", query: { id: s.id } }}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-raised"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-semibold">{s.nombre}</p>
                        <p className="truncate text-[13px] text-ink-muted">
                          {t(`solicitudes.tipos.${s.tipo}`)} · {etiquetaAsunto(ts, s.tipo, s.asunto) || s.mensaje}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <Insignia tono={TONO_ESTADO[s.estado]}>{t(`solicitudes.estados.${s.estado}`)}</Insignia>
                        <time dateTime={s.createdAt.toISOString()} className="text-[12px] tabular-nums text-ink-muted">
                          {f.relativeTime(s.createdAt, ahora)}
                        </time>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EstadoVacio titulo={d.ultimas ? t("inicio.sinSolicitudes") : pendiente} texto={d.ultimas ? t("inicio.sinSolicitudesTexto") : t("comun.sinDatos.error")} />
            )}
          </section>
        )}

        <section aria-labelledby="ini-accesos" className={d.verSolicitudes ? undefined : "xl:col-span-2"}>
          <h2 id="ini-accesos" className="mb-3 text-[17px] font-semibold">
            {t("inicio.accesos")}
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {d.accesos.map((e) => {
              const Icono = ICONOS[e.clave];
              return (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    className="group flex items-center gap-3 rounded-md border border-line bg-surface-raised px-4 py-3 transition-colors hover:border-line-strong hover:bg-surface"
                  >
                    <span aria-hidden className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm bg-surface text-destacado ring-1 ring-line">
                      <Icono size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold">{t(`menu.${e.clave}`)}</span>
                      <span className="block truncate text-[13px] text-ink-muted">{t(`inicio.accesosTexto.${e.clave}`)}</span>
                    </span>
                    <ArrowRight aria-hidden size={16} className="text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
