import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/guard";
import { ROLES_TODOS } from "@/lib/asistencia/permisos";
import { LegalDocument } from "@/components/legal/LegalDocument";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/autorizacion-biometrica">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.biometricos" });
  return { title: t("short"), description: t("metaDescription") };
}

/** Autorización de datos biométricos: documento interno para el personal, solo con sesión (el layout del panel ya la exige). */
export default async function AutorizacionBiometricaPage({ params }: PageProps<"/[locale]/panel/autorizacion-biometrica">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireUser({ roles: ROLES_TODOS });
  return <LegalDocument doc="biometricos" enPanel />;
}
