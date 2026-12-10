import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type StaticPathname } from "@/i18n/routing";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rafaelpovedatv.com";

type Href = StaticPathname | { pathname: "/producciones/[slug]"; params: { slug: string } };

/** URL absoluta de una ruta interna en un idioma. */
export function absoluteUrl(locale: string, href: Href) {
  return `${SITE_URL}${getPathname({ locale, href })}`;
}

/** Metadatos estándar de página interna: título, descripción, canónica, hreflang y Open Graph. */
export function pageMetadata(locale: string, href: Href, title: string, description: string): Metadata {
  const languages = Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, href)]));
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(locale, href), languages: { ...languages, "x-default": absoluteUrl(routing.defaultLocale, href) } },
    openGraph: { title, description, url: absoluteUrl(locale, href), locale: locale === "es" ? "es_CO" : "en_US", type: "website" },
  };
}
