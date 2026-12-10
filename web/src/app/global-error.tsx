"use client";

import { useEffect, useState } from "react";
import es from "../../messages/es/legal.json";
import en from "../../messages/en/legal.json";
import "./globals.css";

const TEXTOS = { es: es.errors, en: en.errors };

/**
 * Error del layout raíz: reemplaza todo el documento, así que no hay proveedor de idioma ni de tema.
 * El idioma sale de la URL y el tema del localStorage de next-themes (oscuro por defecto).
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const [locale, setLocale] = useState<"es" | "en">("es");
  const t = TEXTOS[locale];

  useEffect(() => {
    console.error(error);
    if (window.location.pathname.startsWith("/en")) setLocale("en");
    try {
      const tema = localStorage.getItem("theme");
      if (tema === "light" || tema === "dark") document.documentElement.dataset.theme = tema;
    } catch {}
  }, [error]);

  return (
    <html lang={locale} data-theme="dark" suppressHydrationWarning>
      <body>
        <title>{t.error.title}</title>
        <main className="relative flex min-h-dvh flex-col justify-center overflow-hidden px-5 py-20 md:px-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full opacity-30 blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(251,176,64,.55), rgba(251,176,64,0) 65%)" }}
          />
          <div className="relative mx-auto w-full max-w-[1280px]">
            <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-destacado">
              <span aria-hidden className="size-2 rounded-full bg-envivo" />
              {t.kicker.replace("{code}", "500")}
            </p>
            <h1 className="max-w-3xl font-serif text-5xl leading-[1.04] text-balance md:text-7xl">{t.error.title}</h1>
            <p role="alert" className="mt-6 max-w-[60ch] text-lg text-ink-muted md:text-xl">{t.error.body}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => retry()}
                className="inline-flex items-center justify-center rounded-xs bg-accion px-7 py-3.5 font-semibold text-on-accion hover:bg-accion-hover"
              >
                {t.error.retry}
              </button>
              {/* Recarga completa a propósito: el layout raíz falló y hay que reconstruirlo. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href={`/${locale}`} className="inline-flex items-center justify-center rounded-xs border border-line-strong px-7 py-3.5 font-semibold text-ink hover:border-ink">
                {t.error.home}
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
