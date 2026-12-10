"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import {
  CONSENT_EVENT,
  CONSENT_OPEN_EVENT,
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
  leerConsentimiento,
  type Consentimiento,
} from "@/lib/legal";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CONSENT_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CONSENT_EVENT, cb);
  };
}
/** "pendiente" si hay que preguntar; "listo" si ya hay respuesta vigente; "servidor" durante el render del servidor. */
const snapshot = () => (leerConsentimiento() ? "listo" : "pendiente");
const serverSnapshot = () => "servidor";

/**
 * Aviso de cookies: solo pregunta por la analítica (lo demás es técnico y no requiere consentimiento).
 * No es modal ni roba el foco. Guarda la respuesta en localStorage y emite CONSENT_EVENT.
 * La analítica, si se agrega, debe cargarse solo cuando leerConsentimiento()?.analitica sea true.
 */
export function CookieConsent() {
  const t = useTranslations("legal.consent");
  const estado = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const [reabierto, setReabierto] = useState(false);

  useEffect(() => {
    const open = () => setReabierto(true);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  if (estado === "servidor" || (estado === "listo" && !reabierto)) return null;

  const responder = (analitica: boolean) => {
    const c: Consentimiento = { v: CONSENT_VERSION, analitica, fecha: new Date().toISOString() };
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(c));
    setReabierto(false);
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
  };

  return (
    <section
      data-cookie-banner
      aria-labelledby="aviso-cookies-titulo"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-md border border-line bg-surface-raised p-4 text-ink md:p-5 shadow-[var(--shadow-2)] md:inset-x-auto md:right-6 md:bottom-6 print:hidden"
    >
      <h2 id="aviso-cookies-titulo" className="flex items-center gap-2 text-sm font-semibold md:text-base">
        <span aria-hidden className="size-2 rounded-full bg-ambar" />
        {t("title")}
      </h2>
      <p className="mt-1.5 text-[13px] leading-snug text-ink-muted md:mt-2 md:text-[15px] md:leading-relaxed">
        {t("body")}{" "}
        <Link href="/legal/cookies" className="text-enlace underline decoration-1 underline-offset-4 hover:decoration-2">
          {t("policy")}
        </Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2 md:mt-4 md:flex md:flex-wrap md:gap-3">
        <button type="button" onClick={() => responder(true)} className={`${buttonClass("primario")} max-md:px-3 max-md:py-2 max-md:text-sm`}>
          {t("accept")}
        </button>
        <button type="button" onClick={() => responder(false)} className={`${buttonClass("secundario")} max-md:px-3 max-md:py-2 max-md:text-sm`}>
          {t("reject")}
        </button>
      </div>
    </section>
  );
}

/** Botón de la política de cookies que vuelve a mostrar el aviso. */
export function CookiePreferencesButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))} className={`${buttonClass("secundario")} print:hidden`}>
      {label}
    </button>
  );
}
