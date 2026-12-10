"use client";

import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { gsap, MQ, useIsoLayoutEffect } from "./gsap";

const FOTOS = ["/media/fotos/rodaje-entrevista.jpg", "/media/fotos/dolly-set.jpg", "/media/fotos/edicion-audio.jpg"];

/**
 * "Del guion a la emisión". Tres tarjetas fijas que se apilan: cuando llega la siguiente, la anterior se hunde
 * (escala y oscurece), como capas de una línea de tiempo de edición. La foto de cada tarjeta tiene su propio paralaje.
 */
export function Proceso() {
  const t = useTranslations("home.proceso");
  const pasos = t.raw("pasos") as { titulo: string; texto: string; detalle: string }[];
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.movimiento, () => {
      const cartas = q("[data-carta]");
      cartas.forEach((c, i) => {
        const sig = cartas[i + 1];
        if (sig) {
          gsap.fromTo(c, { scale: 1, filter: "brightness(1)" }, { scale: 0.9, filter: "brightness(0.45)", ease: "none", scrollTrigger: { trigger: sig, start: "top bottom", end: "top 14%", scrub: true } });
        }
        const foto = c.querySelector("[data-foto]");
        if (foto) gsap.fromTo(foto, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="proceso-titulo" className="bg-surface-sunken py-24 md:py-36">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="max-w-3xl">
          <h2 id="proceso-titulo" className="font-titular text-5xl uppercase leading-[0.9] text-ink md:text-7xl">{t("titulo")}</h2>
        </div>
        <ol className="mt-16 flex flex-col gap-[8vh]">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="sticky" style={{ top: `calc(12vh + ${i * 18}px)` }}>
              <article data-carta className="grid origin-top overflow-hidden rounded-md bg-surface-raised shadow-[0_30px_80px_rgba(0,0,0,.35)] md:grid-cols-[1.15fr_1fr]">
                <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[62vh]">
                  <div data-foto className="absolute inset-[-10%_0]"><Image src={FOTOS[i]} alt={p.detalle} fill sizes="(min-width:768px) 55vw, 100vw" className="object-cover" /></div>
                </div>
                <div className="flex flex-col justify-end p-7 md:p-12">
                  <div>
                    <h3 className="font-titular text-4xl uppercase leading-[0.92] text-ink md:text-6xl">{p.titulo}</h3>
                    <p className="mt-5 text-lg leading-relaxed text-ink-muted">{p.texto}</p>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
