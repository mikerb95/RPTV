/**
 * Datos de la empresa que usan cabecera, pie, contacto, legal y SEO. Un solo lugar.
 * Lo marcado PENDIENTE no está confirmado por RPTV: no se muestra si es null.
 */
export const siteConfig = {
  legalName: "Rafael Poveda Televisión S.A.S.", // PENDIENTE: razón social exacta según Cámara de Comercio
  shortName: "RPTV",
  nit: null as string | null, // PENDIENTE
  city: "Bogotá, Colombia",
  address: null as string | null, // PENDIENTE
  email: "contacto@rafaelpovedatv.com", // PENDIENTE: confirmar buzón
  privacyEmail: "datos@rafaelpovedatv.com", // PENDIENTE: buzón para habeas data (Ley 1581 de 2012)
  phone: null as string | null, // PENDIENTE
  whatsapp: null as string | null, // PENDIENTE, formato 57XXXXXXXXXX
  social: {
    youtube: "https://www.youtube.com/@RafaelPovedaTV", // PENDIENTE: verificar URL del canal
    instagram: null as string | null,
    facebook: null as string | null,
    x: null as string | null,
    linkedin: null as string | null,
  },
  foundedYear: 2008, // 17 años de trayectoria según el sitio actual (2025)
} as const;
