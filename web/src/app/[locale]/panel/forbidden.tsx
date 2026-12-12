import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ShieldOff } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { EncabezadoPanel } from "@/components/panel/ui/EncabezadoPanel";
import { EstadoVacio } from "@/components/panel/ui/EstadoVacio";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("panel.prohibido");
  return { title: t("titulo"), robots: { index: false } };
}

/**
 * 403 dentro del marco del panel: lo muestra requireUser({ roles }) (vía forbidden()) cuando el rol
 * de la sesión no alcanza para la página pedida. Responde con estado 403.
 */
export default async function Prohibido() {
  const t = await getTranslations("panel.prohibido");
  return (
    <>
      <EncabezadoPanel titulo={t("titulo")} />
      <EstadoVacio icono={ShieldOff} titulo={t("subtitulo")} texto={t("texto")}>
        <Link href="/panel" className={buttonClass("primario")}>
          {t("volver")}
        </Link>
      </EstadoVacio>
    </>
  );
}
