"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { PASOS } from "./data";
import { useReducirMovimiento } from "./useEnPantalla";

const EASE = [0.2, 0, 0, 1] as const;
/** Marcas de la regla de tiempo, como en una mesa de edición. */
const REGLA = ["00:00", "00:15", "00:30", "00:45", "01:00", "01:15", "01:30", "01:45", "02:00", "02:15"];

/**
 * El proceso como una línea de tiempo de edición: al bajar, el cabezal recorre las pistas
 * y el monitor muestra la etapa bajo el cabezal. Solo en escritorio y con movimiento
 * permitido; en móvil o con "reducir movimiento" se ve como una lista quieta y completa.
 */
export function Proceso() {
  const t = useTranslations("home.proceso");
  const reducir = useReducirMovimiento();

  return (
    <section aria-labelledby="proceso-titulo" className="border-t border-line bg-surface-sunken">
      <div className="mx-auto max-w-[1280px] px-5 pt-20 md:px-8 md:pt-28">
        <p className="etiqueta flex items-center gap-2.5 text-ink-muted">
          <span aria-hidden className="inline-block size-2 rounded-full bg-ambar" />
          {t("eyebrow")}
        </p>
        <h2 id="proceso-titulo" className="mt-4 max-w-[20ch] font-serif text-[clamp(34px,1.8vw+24px,56px)] leading-[1.05] font-medium tracking-[-0.015em] text-balance text-ink">
          {t("title")}
        </h2>
        <p className="mt-4 max-w-[56ch] text-ink-muted">{t("text")}</p>
      </div>

      <div className={reducir ? "" : "lg:hidden"}>
        <ListaQuieta />
      </div>
      {!reducir && (
        <div className="hidden lg:block">
          <LineaDeTiempo />
        </div>
      )}
    </section>
  );
}

/** Versión quieta: cada etapa como un clip en una pista vertical. */
function ListaQuieta() {
  const t = useTranslations("home.proceso");
  return (
    <ol className="mx-auto max-w-[1280px] px-5 pt-10 pb-20 md:px-8 md:pb-28">
      {PASOS.map((p, i) => (
        <li key={p} className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 pb-10 last:pb-0">
          <div className="flex flex-col items-center">
            <span className="flex size-9 items-center justify-center rounded-full bg-accion font-mono text-sm font-semibold text-on-accion tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            {i < PASOS.length - 1 && <span aria-hidden className="mt-2 w-px flex-1 bg-line-strong" />}
          </div>
          <div className="pt-1">
            <h3 className="font-serif text-2xl font-medium text-ink">{t(`steps.${p}.title`)}</h3>
            <p className="mt-2 max-w-[56ch] text-ink-muted">{t(`steps.${p}.text`)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function LineaDeTiempo() {
  const t = useTranslations("home.proceso");
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [indice, setIndice] = useState(0);
  // El cabezal se queda un poco antes del final para que la última etapa se lea completa.
  const izquierda = useTransform(scrollYProgress, [0, 1], ["0%", "99.6%"]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setIndice(Math.min(PASOS.length - 1, Math.max(0, Math.floor(v * PASOS.length))));
  });

  const paso = PASOS[indice];

  return (
    <div ref={ref} className="relative h-[280vh]">
      {/* Las cinco etapas completas para lectores de pantalla; lo visual de abajo es decorativo. */}
      <ol className="sr-only">
        {PASOS.map((p) => (
          <li key={p}>
            <h3>{t(`steps.${p}.title`)}</h3>
            <p>{t(`steps.${p}.text`)}</p>
          </li>
        ))}
      </ol>
      <div className="sticky top-0 flex h-svh flex-col justify-center">
        <div className="mx-auto w-full max-w-[1280px] px-8">
          {/* Monitor de la etapa actual. */}
          <div className="grid grid-cols-12 items-end gap-12">
            <div className="col-span-3 font-serif text-[clamp(120px,10vw,168px)] leading-[0.8] font-medium text-destacado tabular-nums [font-variation-settings:'opsz'_72]" aria-hidden>
              {String(indice + 1).padStart(2, "0")}
            </div>
            <div className="col-span-9 min-h-[170px]" aria-hidden>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={paso}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <p className="font-serif text-[44px] leading-[1.08] font-medium text-ink">{t(`steps.${paso}.title`)}</p>
                  <p className="mt-3 max-w-[56ch] text-lg text-ink-muted">{t(`steps.${paso}.text`)}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Mesa de edición. */}
          <div aria-hidden className="mt-14 rounded-sm border border-line bg-surface p-4 shadow-[var(--shadow-1)]">
            <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3">
              <div aria-hidden className="flex flex-col font-mono text-xs text-ink-muted">
                <span className="h-7" />
                <span className="mt-2 flex h-6 items-center">V2</span>
                <span className="mt-2 flex h-12 items-center">V1</span>
                <span className="mt-2 flex h-10 items-center">A1</span>
              </div>
              <div className="relative">
                <div className="flex h-7 justify-between border-b border-line font-mono text-[11px] text-ink-muted tabular-nums">
                  {REGLA.map((r) => (
                    <span key={r}>{r}</span>
                  ))}
                </div>
                <Pista>
                  {PASOS.map((p, i) => (
                    <Clip key={p} i={i} activo={indice} alto="h-6">
                      <span className="truncate px-2 text-[11px] font-semibold">GFX</span>
                    </Clip>
                  ))}
                </Pista>
                <Pista>
                  {PASOS.map((p, i) => (
                    <Clip key={p} i={i} activo={indice} alto="h-12">
                      <span className="truncate px-3 text-[13px] font-semibold">{t(`steps.${p}.title`)}</span>
                    </Clip>
                  ))}
                </Pista>
                <Pista>
                  {PASOS.map((p, i) => (
                    <Clip key={p} i={i} activo={indice} alto="h-10" audio>
                      <Onda semilla={i} />
                    </Clip>
                  ))}
                </Pista>
                {/* Cabezal de reproducción. */}
                <motion.div style={{ left: izquierda }} className="pointer-events-none absolute -top-1 -bottom-1 w-0.5 bg-ambar">
                  <span className="absolute -top-1 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-ambar" />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Pista({ children }: { children: React.ReactNode }) {
  return <div className="mt-2 grid grid-cols-5 gap-1">{children}</div>;
}

/** Un clip de la pista: lo ya recorrido queda en ámbar, lo que viene, apagado. */
function Clip({ i, activo, children, alto, audio = false }: { i: number; activo: number; children: React.ReactNode; alto: string; audio?: boolean }) {
  const hecho = i <= activo;
  const tono = audio
    ? hecho
      ? "bg-estado-disponible-fondo text-estado-disponible"
      : "bg-surface-raised text-ink-muted"
    : hecho
      ? "bg-accion text-on-accion"
      : "bg-surface-raised text-ink-muted";
  return (
    <div
      className={`flex items-center overflow-hidden rounded-xs border transition-colors duration-300 ${hecho ? "border-transparent" : "border-line"} ${tono} ${alto} ${i === activo ? "ring-2 ring-ambar ring-offset-2 ring-offset-surface" : ""}`}
    >
      {children}
    </div>
  );
}

/** Forma de onda de audio con alturas fijas (mismo resultado en servidor y navegador). */
function Onda({ semilla }: { semilla: number }) {
  return (
    <svg aria-hidden viewBox="0 0 120 30" preserveAspectRatio="none" className="h-full w-full">
      {Array.from({ length: 40 }, (_, k) => {
        const h = 4 + ((k * 7 + semilla * 13) % 11) * 2.2;
        return <rect key={k} x={k * 3} y={15 - h / 2} width="1.6" height={h} fill="currentColor" />;
      })}
    </svg>
  );
}
