import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/guard";
import { ahoraMs, seguro, ultimasMarcaciones } from "@/lib/asistencia/datos";
import { ROLES_TODOS } from "@/lib/asistencia/permisos";
import { marcarWeb } from "@/lib/asistencia/acciones";
import { marcacionAVista } from "@/lib/asistencia/vista";
import { RelojMarcar } from "@/components/panel/asistencia/RelojMarcar";
import { EstadoBase } from "@/components/panel/asistencia/EstadoBase";
import { AvisoApoyo } from "@/components/panel/asistencia/AvisoApoyo";
import { Encabezado } from "@/components/panel/asistencia/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/asistencia/marcar">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.asistencia.meta.marcar" });
  return { title: t("title"), description: t("description") };
}

export default async function MarcarPage({ params }: PageProps<"/[locale]/panel/asistencia/marcar">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser({ roles: ROLES_TODOS });
  const t = await getTranslations("panel.asistencia.marcar");
  const empleadoId = user.empleadoId;
  const r = empleadoId ? await seguro(() => ultimasMarcaciones(empleadoId)) : null;
  const ahora = ahoraMs();
  let contenido: React.ReactNode;
  if (!r) contenido = <EstadoBase motivo="sinFicha" />;
  else if (!r.ok) contenido = <EstadoBase motivo={r.motivo} />;
  else {
    const ultima = r.datos[0];
    const siguiente = ultima && ultima.tipo === "entrada" && ahora - ultima.instante.getTime() < 16 * 3600_000 ? "salida" : "entrada";
    contenido = <RelojMarcar servidorMs={ahora} siguiente={siguiente} ultimas={r.datos.map(marcacionAVista)} marcar={marcarWeb} />;
  }
  return (
    <>
      <Encabezado titulo={t("titulo")} texto={t("entradilla")} />
      {contenido}
      <AvisoApoyo />
    </>
  );
}
