import type { Locale } from "@/i18n/routing";

/** Texto con versión en cada idioma del sitio. */
export type L<T = string> = Record<Locale, T>;

/** Devuelve la versión del idioma pedido (español si el idioma no existe). */
export function pick<T>(value: L<T>, locale: string): T {
  return value[locale as Locale] ?? value.es;
}
