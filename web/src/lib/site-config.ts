/**
 * Datos de la empresa que usan cabecera, pie, contacto, legal y SEO. Un solo lugar.
 * Lo marcado PENDIENTE no está confirmado por RPTV: no se muestra si es null.
 */
export const siteConfig = {
  legalName: "Rafael Poveda Televisión S.A.S.", // PENDIENTE: razón social exacta según Cámara de Comercio
  shortName: "RPTV",
  nit: null as string | null, // PENDIENTE
  city: "Bogotá, Colombia",
  address: "Carrera 15 # 31B-33, Bogotá" as string | null, // del sitio actual
  email: "comercial@rafaelpovedatv.com", // del sitio actual
  privacyEmail: "datos@rafaelpovedatv.com", // PENDIENTE: buzón para habeas data (Ley 1581 de 2012)
  phone: "+57 601 288 8512" as string | null, // del sitio actual: "+(57) 288-85-12"; se agrega el indicativo 601 de Bogotá
  whatsapp: null as string | null, // PENDIENTE, formato 57XXXXXXXXXX
  social: {
    youtube: "https://www.youtube.com/channel/UC-z6uDo1E3yukXn6cLQ86qQ", // canal enlazado en el sitio actual
    instagram: null as string | null,
    facebook: "https://www.facebook.com/RafaelPovedaTelevision" as string | null,
    x: "https://twitter.com/RafaelPovedaTv" as string | null,
    linkedin: null as string | null,
  },
  foundedYear: 2008, // el sitio actual (2025) dice 17 años de trayectoria
} as const;

/** Años de trayectoria, calculados desde la fundación para que la cifra no envejezca. */
export function aniosTrayectoria(hoy = new Date()) {
  return hoy.getFullYear() - siteConfig.foundedYear;
}
