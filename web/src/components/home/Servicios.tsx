"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { SERVICIOS, type ServicioKey } from "./data";
import { EscenaServicio } from "./EscenaServicio";
import { useEnPantalla } from "./useEnPantalla";
import s from "./home.module.css";

const EASE = [0.2, 0, 0, 1] as const;

/**
 * Servicios como una escaleta de emisión: cada fila es un bloque del programa y el monitor
 * de vista previa (PVW) muestra el servicio activo. Se activa al apuntar, al enfocar con
 * teclado o al pasar por la fila con el scroll. En móvil cada fila trae su propia escena.
 */
export function Servicios() {
  const t = useTranslations("home.servicios");
  const [activo, setActivo] = useState<ServicioKey>("produccion");
  const filas = useRef<(HTMLLIElement | null)[]>([]);
  const monitor = useRef<HTMLDivElement>(null);
  const seccion = useRef<HTMLElement>(null);
  const visible = useEnPantalla(seccion);

  // La fila que cruza la franja central de la ventana pasa a ser la activa.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActivo((e.target as HTMLElement).dataset.servicio as ServicioKey);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    filas.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const indice = SERVICIOS.findIndex((x) => x.key === activo);

  return (
    <section ref={seccion} aria-labelledby="servicios-titulo" className={`${s.vivo} border-t border-line bg-surface py-20 md:py-28`} data-pausa={visible ? "0" : "1"}>
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <Reveal className="max-w-[640px]">
          <p className="etiqueta flex items-center gap-2.5 text-ink-muted">
            <span aria-hidden className="inline-block size-2 rounded-full bg-ambar" />
            {t("eyebrow")}
          </p>
          <h2 id="servicios-titulo" className="mt-4 font-serif text-[clamp(34px,1.8vw+24px,56px)] leading-[1.05] font-medium tracking-[-0.015em] text-ink">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-[52ch] text-ink-muted">{t("text")}</p>
        </Reveal>

        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-12">
          <ol className="lg:col-span-6">
            {SERVICIOS.map((sv, i) => {
              const on = sv.key === activo;
              return (
                <li
                  key={sv.key}
                  ref={(el) => {
                    filas.current[i] = el;
                  }}
                  data-servicio={sv.key}
                  onPointerEnter={() => setActivo(sv.key)}
                  onFocus={() => setActivo(sv.key)}
                  className={`group relative border-b border-line transition-colors duration-200 first:border-t ${on ? "lg:bg-surface-raised" : ""}`}
                >
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-3 py-7 sm:gap-x-8 lg:px-6">
                    <span
                      aria-hidden
                      className={`pt-1.5 font-mono text-sm tabular-nums transition-colors ${on ? "text-destacado" : "text-ink-muted"}`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="flex items-center gap-3 font-serif text-[clamp(22px,0.8vw+18px,28px)] leading-tight font-medium text-ink">
                        {t(`items.${sv.key}.title`)}
                        <span
                          aria-hidden
                          className={`inline-block size-2 shrink-0 rounded-full bg-ambar transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`}
                        />
                      </h3>
                      <p className="mt-2 max-w-[52ch] text-[16px] leading-relaxed text-ink-muted">{t(`items.${sv.key}.text`)}</p>
                      {/* En móvil, la escena va dentro de la fila. */}
                      <div className="relative mt-5 aspect-video overflow-hidden rounded-xs border border-line lg:hidden">
                        <EscenaServicio servicio={sv.key} />
                      </div>
                      <Link
                        href={sv.href}
                        className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-enlace underline decoration-1 underline-offset-4 hover:decoration-2 after:absolute after:inset-0 after:content-['']"
                      >
                        {t("more")}
                        <span className="sr-only">: {t(`items.${sv.key}.title`)}</span>
                        <ArrowRight aria-hidden size={16} strokeWidth={1.75} className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Monitor de vista previa, fijo mientras se recorre la escaleta. */}
          <div className="hidden lg:col-span-6 lg:block">
            <div ref={monitor} aria-hidden className="sticky top-28">
              <div className="flex items-center gap-3 rounded-t-sm border border-b-0 border-white/10 bg-[#111113] px-3 py-2 font-mono text-xs tracking-wider text-white/70">
                <span className="rounded-xs bg-estado-disponible px-1.5 py-0.5 font-sans font-bold text-[#0b2e33]">PVW</span>
                <span>{t("preview")}</span>
                <span className="ml-auto tabular-nums text-ambar">
                  {String(indice + 1).padStart(2, "0")} / {String(SERVICIOS.length).padStart(2, "0")}
                </span>
              </div>
              <div className="relative aspect-video overflow-hidden rounded-b-sm border border-white/10 bg-[#0a0907] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)]">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={activo}
                    className="absolute inset-0"
                    initial={{ clipPath: "inset(0% 0% 0% 100%)" }}
                    animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                  >
                    <EscenaServicio servicio={activo} />
                  </motion.div>
                </AnimatePresence>
                {/* Rótulo del servicio activo, como la gráfica de un bloque. */}
                <div className="absolute bottom-[8%] left-[6%] flex items-stretch [font-stretch:75%]">
                  <span className="w-2 bg-white" />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={activo}
                      initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
                      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                      exit={{ clipPath: "inset(0% 0% 0% 100%)" }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="bg-ambar px-3 py-1.5 text-lg font-bold text-[#111114]"
                    >
                      {t(`items.${activo}.title`)}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
