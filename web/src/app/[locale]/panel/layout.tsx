import type { Metadata } from "next";
import { cookies } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { PanelShell } from "@/components/panel/shell/PanelShell";
import { COOKIE_MENU } from "@/components/panel/shell/constantes";
import { ClaveObligatoria } from "@/components/panel/shell/ClaveObligatoria";
import { claveTemporalPendiente, requireUser } from "@/lib/auth/guard";
import { menuPara } from "@/lib/auth/roles";
import { cambiarMiClave, salir } from "@/lib/auth/acciones";

export async function generateMetadata({ params }: LayoutProps<"/[locale]/panel">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.meta.panel" });
  return {
    title: { default: t("title"), template: "%s · RPTV Central" },
    description: t("description"),
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  };
}

/** Marco del panel interno. Toda página bajo /panel exige sesión; cada página además pide sus roles. */
export default async function PanelLayout({ children, params }: LayoutProps<"/[locale]/panel">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser();
  const temporal = await claveTemporalPendiente();
  const colapsado = (await cookies()).get(COOKIE_MENU)?.value === "colapsado";
  // El layout raíz solo manda textos públicos; aquí, ya con sesión, van todos (panel y documentos internos).
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <PanelShell usuario={{ name: user.name, email: user.email, rol: user.rol }} entradas={menuPara(user.rol)} colapsadoInicial={colapsado} accionSalir={salir} accionClave={cambiarMiClave}>
        {/* Con una contraseña temporal sin cambiar, ninguna página del panel se muestra hasta que la cambie. */}
        {temporal ? <ClaveObligatoria accion={cambiarMiClave} correo={user.email} /> : children}
      </PanelShell>
    </NextIntlClientProvider>
  );
}
