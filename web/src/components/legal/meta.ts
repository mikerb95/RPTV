import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale, type StaticPathname } from "@/i18n/routing";

/** Metadatos de una página legal con canónica y alternativas por idioma (hreflang). */
export async function legalMetadata(locale: string, href: StaticPathname, key: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "legal" });
  const languages = Object.fromEntries(routing.locales.map((l) => [l, getPathname({ locale: l, href })]));
  return {
    title: t(`${key}.title` as never),
    description: t(`${key}.metaDescription` as never),
    alternates: { canonical: getPathname({ locale: locale as Locale, href }), languages: { ...languages, "x-default": languages.es } },
  };
}
