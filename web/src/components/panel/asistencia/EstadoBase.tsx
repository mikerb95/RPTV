import { getTranslations } from "next-intl/server";
import { DatabaseZap, UserX } from "lucide-react";
import { SinDatos } from "./ui";

/** Estado vacío cuando la base no está lista o la cuenta no tiene ficha. */
export async function EstadoBase({ motivo }: { motivo: "sinBase" | "error" | "sinFicha" }) {
  const t = await getTranslations("panel.asistencia.comun");
  if (motivo === "sinFicha") return <SinDatos icono={UserX} titulo={t("sinFicha.titulo")} texto={t("sinFicha.texto")} />;
  return <SinDatos icono={DatabaseZap} titulo={t("sinBase.titulo")} texto={t(`sinBase.${motivo}`)} />;
}
