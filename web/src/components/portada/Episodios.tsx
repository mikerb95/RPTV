"use client";

import Image from "next/image";
import { useRef } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Play } from "lucide-react";
import { gsap, MQ, useIsoLayoutEffect } from "./gsap";
import { useVideo } from "./VideoModal";
import { PROGRAMAS } from "./datos";
import type { Episodio } from "./episodios";

/** "Al aire esta semana": prueba de que RPTV produce todos los días. Datos reales del RSS de sus canales. */
export function Episodios({ items, ahora }: { items: Episodio[]; ahora: string }) {
  const t = useTranslations("home.episodios");
  const f = useFormatter();
  const abrirVideo = useVideo();
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(MQ.movimiento, () => {
      gsap.from(el.querySelectorAll("[data-ep]"), { y: 50, opacity: 0, stagger: 0.07, duration: 1, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 75%" } });
    });
    return () => mm.revert();
  }, []);

  if (!items.length) return null;

  return (
    <section ref={root} aria-labelledby="episodios-titulo" className="bg-surface py-24 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-destacado">
              <span className="inline-block size-2 rounded-full bg-envivo" aria-hidden />
              {t("kicker")}
            </p>
            <h2 id="episodios-titulo" className="mt-4 max-w-[20ch] font-serif text-4xl leading-[1.04] tracking-[-0.015em] text-ink md:text-6xl">{t("titulo")}</h2>
          </div>
          <p className="max-w-sm text-ink-muted">{t("texto")}</p>
        </div>

        <ul className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((e) => {
            const p = PROGRAMAS.find((x) => x.slug === e.programa);
            return (
              <li key={e.id} data-ep>
                <button type="button" onClick={() => abrirVideo({ id: e.id, titulo: e.titulo })} className="group block w-full text-left">
                  <span className="relative block aspect-video overflow-hidden rounded-sm bg-surface-raised">
                    <Image src={`https://i.ytimg.com/vi/${e.id}/hqdefault.jpg`} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-[cubic-bezier(.2,0,0,1)] group-hover:scale-[1.06]" />
                    <span className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/30" />
                    <span className="absolute bottom-3 left-3 flex size-11 scale-90 items-center justify-center rounded-full bg-ambar pl-0.5 text-[#111114] opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100"><Play aria-hidden size={16} fill="currentColor" /></span>
                  </span>
                  <span className="mt-4 flex items-center gap-2 text-xs font-semibold text-ink-muted">
                    <span className="size-2 rounded-full" style={{ background: p?.color }} aria-hidden />
                    {p?.nombre}
                    <span aria-hidden>·</span>
                    <time dateTime={e.fecha}>{f.relativeTime(new Date(e.fecha), new Date(ahora))}</time>
                  </span>
                  <span className="mt-2 line-clamp-3 block text-[15px] font-medium leading-snug text-ink group-hover:text-destacado">{e.titulo}</span>
                  {e.vistas > 0 && <span className="mt-2 block text-xs text-ink-muted">{t("vistas", { n: f.number(e.vistas, { notation: "compact" }) })}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
