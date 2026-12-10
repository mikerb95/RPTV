import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { mensajesIngreso } from "@/i18n/mensajes";
import { redirect } from "@/i18n/navigation";
import { getUser } from "@/lib/auth/guard";
import { PantallaIngreso } from "@/components/panel/shell/PantallaIngreso";
import { FormularioIngreso } from "@/components/panel/shell/FormularioIngreso";

export async function generateMetadata({ params }: PageProps<"/[locale]/ingresar">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.meta.ingresar" });
  return {
    title: t("title"),
    description: t("description"),
    robots: { index: false, follow: false },
  };
}

/** Acceso al panel interno. Si ya hay sesión, va directo al panel. */
export default async function IngresarPage({ params }: PageProps<"/[locale]/ingresar">) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (await getUser()) redirect({ href: "/panel", locale });

  return (
    <NextIntlClientProvider messages={mensajesIngreso(await getMessages())}>
      <PantallaIngreso>
        <FormularioIngreso />
      </PantallaIngreso>
    </NextIntlClientProvider>
  );
}
