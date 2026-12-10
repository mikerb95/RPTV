import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://rafaelpovedatv.com").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  // Panel e ingreso en todos los idiomas (las URL llevan prefijo de idioma), más la API.
  const privadas = routing.locales.flatMap((locale) => [`/${locale}/panel`, getPathname({ locale, href: "/ingresar" })]);
  // En previsualizaciones de Vercel no se indexa nada.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", ...privadas] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
