"use client";

import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { gsap, MQ, useIsoLayoutEffect } from "./gsap";
import s from "./portada.module.css";

/** Rafael Poveda. Tres planos: nombre gigante en contorno al fondo (se desliza), retrato en medio, datos al frente. */
export function Director() {
  const t = useTranslations("home.director");
  const root = useRef<HTMLElement>(null);
  const premios = t.raw("premios") as string[];

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.movimiento, () => {
      gsap.fromTo(q("[data-fondo]"), { xPercent: 6 }, { xPercent: -22, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(q("[data-retrato]"), { yPercent: 8 }, { yPercent: -6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(q("[data-dato]"), { y: 30, opacity: 0, stagger: 0.07, duration: 1, ease: "expo.out", scrollTrigger: { trigger: q("[data-datos]")[0], start: "top 80%" } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="director-titulo" className="relative overflow-hidden bg-surface-sunken py-24 md:py-36">
      <p data-fondo aria-hidden className={`${s.contorno} pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 whitespace-nowrap font-serif text-[22vw] leading-none tracking-[-0.03em]`}>
        Rafael Poveda
      </p>
      <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div data-retrato className="relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-md">
          <Image src="/media/fotos/rafael-poveda.jpg" alt={t("alt")} fill sizes="(min-width:1024px) 460px, 90vw" className="object-cover object-top" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(5,5,6,.75),rgba(5,5,6,0)_45%)]" />
          <p className="absolute bottom-5 left-5 font-mono text-xs uppercase tracking-[0.2em] text-white/85">{t("cargo")}</p>
        </div>
        <div data-datos>
          <p data-dato className="font-mono text-xs uppercase tracking-[0.22em] text-destacado">{t("kicker")}</p>
          <h2 data-dato id="director-titulo" className="mt-4 font-serif text-5xl leading-none tracking-[-0.02em] text-ink md:text-7xl">Rafael Poveda</h2>
          <p data-dato className="mt-7 max-w-[52ch] text-lg leading-relaxed text-ink-muted">{t("bio")}</p>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {premios.map((p) => (
              <li key={p} data-dato className="flex items-baseline gap-4 py-4 text-ink">
                <span aria-hidden className="size-1.5 shrink-0 translate-y-[-3px] rounded-full bg-ambar" />
                {p}
              </li>
            ))}
          </ul>
          <p data-dato className="mt-6 text-sm text-ink-muted">{t("estudios")}</p>
        </div>
      </div>
    </section>
  );
}
