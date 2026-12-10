import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { mensajesPublicos } from "@/i18n/mensajes";
import { routing } from "@/i18n/routing";
import { Providers } from "@/components/providers";
import "../globals.css";

// Titulares: grotesca condensada, como los rótulos de noticiero y los logos de los programas de RPTV.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-instrument", display: "swap" });

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rafaelpovedatv.com";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "common.meta" });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("title"), template: `%s · RPTV` },
    description: t("description"),
    applicationName: "Rafael Poveda Televisión",
    icons: { icon: "/brand/rptv-icono-512.png", apple: "/brand/rptv-icono-512.png" },
    openGraph: { siteName: "Rafael Poveda Televisión", locale: locale === "es" ? "es_CO" : "en_US", type: "website" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });
  // Solo textos públicos: los del panel los añade su propio layout, detrás de la sesión.
  const messages = mensajesPublicos(await getMessages());

  return (
    <html lang={locale} suppressHydrationWarning className={`${archivo.variable} ${instrument.variable}`}>
      <head>
        {/* Marca que hay JS antes de pintar: las apariciones solo ocultan contenido si esta clase existe. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#contenido" className="skip-link">{t("a11y.skip")}</a>
        <NextIntlClientProvider messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
