"use client";

import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { gsap, SplitText, MQ, useIsoLayoutEffect } from "./gsap";

/**
 * "Bajo un mismo techo". El texto se ilumina palabra por palabra con el scroll mientras tres fotos reales de
 * rodaje flotan a distintas profundidades: la más cercana se mueve más y va nítida; la lejana, lenta y desenfocada.
 */
const FOTOS = [
  { src: "/media/fotos/camara-estudio.jpg", clase: "left-[3%] top-[8%] w-[19vw] aspect-[3/4]", vel: -260, prof: "cerca" },
  { src: "/media/fotos/reportera-en-calle.jpg", clase: "right-[4%] top-[18%] w-[17vw] aspect-[4/5]", vel: -420, prof: "cerca" },
  { src: "/media/fotos/editor.jpg", clase: "left-[14%] bottom-[2%] w-[12vw] aspect-square", vel: -120, prof: "lejos" },
  { src: "/media/fotos/iluminacion.jpg", clase: "right-[17%] bottom-[6%] w-[11vw] aspect-[4/3]", vel: -90, prof: "lejos" },
] as const;

export function Manifiesto() {
  const t = useTranslations("home.manifiesto");
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.movimiento, () => {
      const split = SplitText.create(q("[data-texto]"), { type: "words" });
      gsap.fromTo(split.words, { opacity: 0.14 }, {
        opacity: 1, stagger: 0.08, ease: "none",
        scrollTrigger: { trigger: q("[data-texto]")[0], start: "top 78%", end: "bottom 45%", scrub: 0.6 },
      });
      gsap.from(q("[data-formato]"), { y: 20, opacity: 0, stagger: 0.05, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: q("[data-formatos]")[0], start: "top 88%" } });
      return () => split.revert();
    });
    mm.add(MQ.escritorio, () => {
      q("[data-foto]").forEach((f) => {
        gsap.fromTo(f, { y: 0 }, { y: Number(f.getAttribute("data-vel")), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="manifiesto-titulo" className="relative overflow-hidden bg-surface py-28 md:py-44 lg:min-h-[115vh]">
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        {FOTOS.map((f) => (
          <div
            key={f.src}
            data-foto
            data-vel={f.vel}
            className={`absolute overflow-hidden rounded-sm shadow-[0_30px_80px_rgba(0,0,0,.45)] ${f.clase} ${f.prof === "lejos" ? "opacity-60 blur-[2px]" : ""}`}
          >
            <Image src={f.src} alt="" fill sizes="20vw" className="object-cover" />
          </div>
        ))}
      </div>

      <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
        <p className="text-center font-mono text-xs uppercase tracking-[0.22em] text-destacado">{t("kicker")}</p>
        <h2 id="manifiesto-titulo" className="sr-only">{t("kicker")}</h2>
        <p data-texto className="mx-auto mt-8 max-w-[21ch] text-center font-serif text-[clamp(2.1rem,4.6vw,4.4rem)] leading-[1.08] tracking-[-0.015em] text-ink [text-wrap:balance]">
          {t("texto")}
        </p>
        <ul data-formatos className="mx-auto mt-14 flex max-w-3xl flex-wrap justify-center gap-2.5">
          {(t.raw("formatos") as string[]).map((f) => (
            <li key={f} data-formato className="rounded-full border border-line-strong px-4 py-2 text-sm text-ink">{f}</li>
          ))}
        </ul>

        <div aria-hidden className="mt-16 grid grid-cols-3 gap-3 lg:hidden">
          {FOTOS.slice(0, 3).map((f) => (
            <div key={f.src} className="relative aspect-[3/4] overflow-hidden rounded-sm">
              <Image src={f.src} alt="" fill sizes="33vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
