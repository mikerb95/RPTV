import { siteConfig } from "@/lib/site-config";
import { SITE_URL } from "./seo";

/** Nodo Organization reutilizable en el JSON-LD de las páginas internas. */
export function organizacionLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organizacion`,
    name: "Rafael Poveda Televisión",
    alternateName: siteConfig.shortName,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/rptv-icono-512.png`,
    foundingDate: String(siteConfig.foundedYear),
    email: siteConfig.email,
    ...(siteConfig.phone ? { telephone: siteConfig.phone } : {}),
    address: { "@type": "PostalAddress", addressLocality: "Bogotá", addressCountry: "CO", ...(siteConfig.address ? { streetAddress: siteConfig.address } : {}) },
    sameAs: Object.values(siteConfig.social).filter(Boolean),
  };
}
