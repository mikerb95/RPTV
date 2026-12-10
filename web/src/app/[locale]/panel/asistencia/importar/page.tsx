import type { Metadata } from "next";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/guard";
import { codigosReloj, importacionesRecientes, seguro } from "@/lib/asistencia/datos";
import { ROLES_GESTION } from "@/lib/asistencia/permisos";
import { confirmarImportacion } from "@/lib/asistencia/acciones";
import { Importador } from "@/components/panel/asistencia/Importador";
import { EstadoBase } from "@/components/panel/asistencia/EstadoBase";
import { AvisoApoyo } from "@/components/panel/asistencia/AvisoApoyo";
import { Encabezado, MarcoTabla, Seccion, td, tdNum, th, thNum } from "@/components/panel/asistencia/ui";
import { fechaHoraInstante } from "@/components/panel/asistencia/formato";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/asistencia/importar">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.asistencia.meta.importar" });
  return { title: t("title"), description: t("description") };
}

export default async function ImportarPage({ params }: PageProps<"/[locale]/panel/asistencia/importar">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireUser({ roles: ROLES_GESTION });
  const t = await getTranslations("panel.asistencia.importar");
  const loc = await getLocale();
  const r = await seguro(async () => ({ fichas: await codigosReloj(), recientes: await importacionesRecientes() }));
  return (
    <>
      <Encabezado titulo={t("titulo")} texto={t("entradilla")} />
      {!r.ok ? (
        <EstadoBase motivo={r.motivo} />
      ) : (
        <>
          <Importador fichas={r.datos.fichas} confirmar={confirmarImportacion} />
          <Seccion titulo={t("recientes.titulo")} id="recientes">
            {r.datos.recientes.length === 0 ? (
              <p className="text-[14px] text-ink-muted">{t("recientes.vacio")}</p>
            ) : (
              <MarcoTabla etiqueta={t("recientes.titulo")}>
                <table className="w-full min-w-[600px] border-collapse">
                  <thead>
                    <tr>
                      <th scope="col" className={th}>{t("recientes.cuando")}</th>
                      <th scope="col" className={th}>{t("recientes.archivo")}</th>
                      <th scope="col" className={thNum}>{t("recientes.validas")}</th>
                      <th scope="col" className={thNum}>{t("recientes.duplicadas")}</th>
                      <th scope="col" className={thNum}>{t("recientes.errores")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.datos.recientes.map((i) => (
                      <tr key={i.id}>
                        <td className={`${td} tabular-nums`}>{fechaHoraInstante(i.createdAt, loc)}</td>
                        <td className={td}>{i.nombreArchivo}</td>
                        <td className={tdNum}>{i.filasValidas}</td>
                        <td className={tdNum}>{i.filasDuplicadas}</td>
                        <td className={tdNum}>{i.filasError}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </MarcoTabla>
            )}
          </Seccion>
        </>
      )}
      <AvisoApoyo />
    </>
  );
}
