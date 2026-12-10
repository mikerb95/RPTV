import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

/**
 * Los textos viven en messages/<idioma>/<espacio>.json. Cada agente es dueño de su espacio:
 * common (coordinación), home (portada), site (páginas internas), legal (legal), panel (módulo de asistencia).
 */
const NAMESPACES = ["common", "home", "site", "legal", "panel"] as const;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const entries = await Promise.all(
    NAMESPACES.map(async (ns) => [ns, (await import(`../../messages/${locale}/${ns}.json`)).default] as const),
  );
  const messages = Object.fromEntries(entries) as Record<string, Record<string, unknown>>;
  // Textos del módulo de asistencia (Agente 3) en archivo propio, montados bajo panel.asistencia.
  messages.panel = { ...messages.panel, asistencia: (await import(`../../messages/${locale}/panel-asistencia.json`)).default };
  return { locale, messages, timeZone: "America/Bogota" };
});
