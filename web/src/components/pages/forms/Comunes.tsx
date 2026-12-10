"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { AlertCircle, Loader2, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import type { EstadoFormulario } from "@/app/actions/sitio";

/** Campo trampa (oculto a personas) y marca de tiempo para filtrar bots. */
export function Antibots({ locale }: { locale: string }) {
  const tiempo = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (tiempo.current) tiempo.current.value = String(Date.now());
  }, []);
  return (
    <>
      <div aria-hidden className="absolute left-[-10000px] top-auto size-px overflow-hidden">
        <label htmlFor="sitio_web">Sitio web</label>
        <input id="sitio_web" name="sitio_web" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input ref={tiempo} type="hidden" name="t" defaultValue="" />
      <input type="hidden" name="idioma" value={locale} />
    </>
  );
}

/** Casilla obligatoria de autorización de tratamiento de datos (Ley 1581 de 2012). */
export function AutorizacionDatos({ error, defaultChecked }: { error?: string; defaultChecked?: boolean }) {
  const t = useTranslations("site.forms");
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        <input
          id="acepta"
          name="acepta"
          type="checkbox"
          required
          defaultChecked={defaultChecked}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "acepta-error" : undefined}
          className="mt-1 size-5 shrink-0 accent-[var(--accion)]"
        />
        <label htmlFor="acepta" className="text-[15px] text-ink-muted">
          {t.rich("consent", {
            link: (chunks) => (
              <Link href="/legal/privacidad" className="text-enlace underline underline-offset-4 hover:decoration-2" target="_blank">
                {chunks}
              </Link>
            ),
          })}
          <span className="ml-1 text-destacado" aria-hidden>*</span>
        </label>
      </div>
      {error && (
        <p id="acepta-error" className="text-[14px] font-medium text-estado-critico">
          {t(`errors.${error}`)}
        </p>
      )}
    </div>
  );
}

/** Aviso general (aria-live) y botón de envío con estado de carga. */
export function PieFormulario({ state, pending, enviar }: { state: EstadoFormulario; pending: boolean; enviar: string }) {
  const t = useTranslations("site.forms");
  const aviso = state.status === "error" && state.message ? t(`status.${state.message}`) : "";
  return (
    <div className="flex flex-col gap-5">
      <div aria-live="assertive" role="status">
        {aviso && (
          <motion.p
            key={state.intento}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2 rounded-xs bg-estado-critico-fondo px-4 py-3 text-[15px] text-estado-critico"
          >
            <AlertCircle aria-hidden size={20} className="mt-0.5 shrink-0" />
            {aviso}
          </motion.p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass("primario", "lg")}>
          {pending ? <Loader2 aria-hidden size={18} className="motion-safe:animate-spin" /> : <Send aria-hidden size={18} />}
          {pending ? t("enviando") : enviar}
        </button>
        <p className="text-[13px] text-ink-muted">{t("requeridos")}</p>
      </div>
    </div>
  );
}

/** Lleva el foco al primer campo con error después de un envío fallido. */
export function useFocoEnError(state: EstadoFormulario) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.status !== "error" || !ref.current) return;
    const primero = ref.current.querySelector<HTMLElement>('[aria-invalid="true"]');
    primero?.focus();
  }, [state]);
  return ref;
}

/** Confirmación animada después de un envío correcto. */
export function Confirmacion({ titulo, texto, otra, onOtra }: { titulo: string; texto: string; otra: string; onOtra: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <motion.div
      ref={ref}
      tabIndex={-1}
      role="status"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
      className="flex flex-col items-start gap-5 rounded-xs bg-surface-raised p-8 outline-none md:p-12"
    >
      <svg viewBox="0 0 64 64" className="size-16 text-destacado" aria-hidden>
        <motion.circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: [0.2, 0, 0, 1] }} />
        <motion.path d="M20 33 l8 8 l16 -18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.55, ease: [0.2, 0, 0, 1] }} />
      </svg>
      <h3 className="font-titular text-3xl leading-tight md:text-4xl">{titulo}</h3>
      <p className="max-w-prose text-lg text-ink-muted">{texto}</p>
      <button type="button" onClick={onOtra} className={buttonClass("texto")}>
        {otra}
      </button>
    </motion.div>
  );
}
