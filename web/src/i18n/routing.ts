import { defineRouting } from "next-intl/routing";

/**
 * Mapa único de rutas del sitio. La clave es la ruta interna (la carpeta en
 * src/app/[locale]); el valor, la URL pública por idioma.
 * Dueño: coordinación. Si un agente necesita una ruta nueva, la pide en su informe.
 */
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "always",
  pathnames: {
    "/": "/",
    "/producciones": { es: "/producciones", en: "/productions" },
    "/producciones/[slug]": { es: "/producciones/[slug]", en: "/productions/[slug]" },
    "/servicios": { es: "/servicios", en: "/services" },
    "/estudio": { es: "/estudio-y-equipos", en: "/studio-and-equipment" },
    "/agencia": { es: "/agencia-de-noticias", en: "/news-agency" },
    "/nosotros": { es: "/nosotros", en: "/about" },
    "/contacto": { es: "/contacto", en: "/contact" },
    "/trabaja-con-nosotros": { es: "/trabaja-con-nosotros", en: "/careers" },
    "/academia": { es: "/academia", en: "/academy" },
    "/legal": "/legal",
    "/legal/privacidad": { es: "/legal/politica-de-tratamiento-de-datos", en: "/legal/data-protection-policy" },
    "/legal/aviso-de-privacidad": { es: "/legal/aviso-de-privacidad", en: "/legal/privacy-notice" },
    "/legal/terminos": { es: "/legal/terminos-y-condiciones", en: "/legal/terms-and-conditions" },
    "/legal/cookies": { es: "/legal/politica-de-cookies", en: "/legal/cookie-policy" },
    "/legal/accesibilidad": { es: "/legal/accesibilidad", en: "/legal/accessibility" },
    "/ingresar": { es: "/ingresar", en: "/sign-in" },
    "/panel": "/panel",
    "/panel/asistencia": { es: "/panel/asistencia", en: "/panel/attendance" },
    "/panel/asistencia/importar": { es: "/panel/asistencia/importar", en: "/panel/attendance/import" },
    "/panel/asistencia/marcar": { es: "/panel/asistencia/marcar", en: "/panel/attendance/clock" },
    "/panel/empleados": { es: "/panel/empleados", en: "/panel/employees" },
    "/panel/empleados/[id]": { es: "/panel/empleados/[id]", en: "/panel/employees/[id]" },
    "/panel/novedades": { es: "/panel/novedades", en: "/panel/leave" },
    "/panel/reportes": { es: "/panel/reportes", en: "/panel/reports" },
    "/panel/solicitudes": { es: "/panel/solicitudes", en: "/panel/requests" },
    "/panel/configuracion": { es: "/panel/configuracion", en: "/panel/settings" },
    "/panel/autorizacion-biometrica": { es: "/panel/autorizacion-biometrica", en: "/panel/biometric-authorization" },
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;
/** Rutas sin parámetros: las que se pueden pasar directo a <Link href>. */
export type StaticPathname = Exclude<AppPathname, `${string}[${string}`>;
