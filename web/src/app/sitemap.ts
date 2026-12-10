import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type AppPathname, type Locale, type StaticPathname } from "@/i18n/routing";
import { producciones } from "@/content/producciones";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://rafaelpovedatv.com").replace(/\/$/, "");

/** Rutas públicas. Quedan fuera el panel y el ingreso (también bloqueados en robots.ts). */
const PUBLICAS = (Object.keys(routing.pathnames) as AppPathname[]).filter(
  (p): p is StaticPathname => !p.includes("[") && !p.startsWith("/panel") && p !== "/ingresar",
);

const PRIORIDAD: Partial<Record<StaticPathname, number>> = { "/": 1, "/producciones": 0.9, "/servicios": 0.9, "/contacto": 0.8 };

type Href = Parameters<typeof getPathname>[0]["href"];

function entrada(href: Href, priority: number, changeFrequency: "weekly" | "monthly" | "yearly"): MetadataRoute.Sitemap {
  const url = (locale: Locale) => SITE_URL + getPathname({ locale, href });
  const languages = { ...Object.fromEntries(routing.locales.map((l) => [l, url(l)])), "x-default": url(routing.defaultLocale) };
  return routing.locales.map((locale) => ({ url: url(locale), changeFrequency, priority, alternates: { languages } }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const estaticas = PUBLICAS.flatMap((p) =>
    entrada(p, PRIORIDAD[p] ?? (p.startsWith("/legal") ? 0.3 : 0.7), p.startsWith("/legal") ? "yearly" : "monthly"),
  );
  const fichas = producciones.flatMap((pr) =>
    entrada({ pathname: "/producciones/[slug]", params: { slug: pr.slug } }, 0.6, "monthly"),
  );
  return [...estaticas, ...fichas];
}
