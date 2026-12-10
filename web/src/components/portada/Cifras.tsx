"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { gsap, MQ, useIsoLayoutEffect } from "./gsap";

/** Odómetro: cada dígito es una columna "0123456789" x2 que rueda hasta su valor. El servidor pinta el valor final. */
function Odometro({ valor }: { valor: string }) {
  return (
    <span aria-label={valor} className="inline-flex leading-none tabular-nums">
      {valor.split("").map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} aria-hidden className="relative inline-block h-[1em] overflow-hidden">
            <span data-digito={c} className="flex flex-col" style={{ transform: `translateY(${-((10 + Number(c)) / 20) * 100}%)` }}>
              {"01234567890123456789".split("").map((d, j) => <span key={j} className="h-[1em]">{d}</span>)}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden>{c}</span>
        ),
      )}
    </span>
  );
}

export function Cifras() {
  const t = useTranslations("home.cifras");
  const root = useRef<HTMLElement>(null);
  const items = t.raw("items") as { valor: string; etiqueta: string }[];

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.movimiento, () => {
      const cols = q("[data-digito]");
      // El servidor dejó cada columna en su valor final con un transform en línea: se limpia y se anima desde 0.
      gsap.set(cols, { clearProps: "transform" });
      gsap.fromTo(cols, { yPercent: 0 }, {
        yPercent: (i, c) => -((10 + Number((c as HTMLElement).dataset.digito)) / 20) * 100,
        duration: 2.2, ease: "expo.out", stagger: 0.035,
        scrollTrigger: { trigger: el, start: "top 75%", once: true },
      });
      gsap.from(q("[data-etiqueta]"), { y: 14, opacity: 0, stagger: 0.1, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 75%", once: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="cifras-titulo" className="bg-banda text-on-banda">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="cifras-titulo" className="max-w-[20ch] font-serif text-3xl leading-tight md:text-5xl">{t("titulo")}</h2>
          <p className="max-w-xs text-sm opacity-75">{t("nota")}</p>
        </div>
        <dl className="mt-14 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => (
            <div key={it.etiqueta} className="flex flex-col-reverse justify-end border-t border-current/25 pt-6">
              <dt data-etiqueta className="mt-4 text-[15px] leading-snug opacity-80">{it.etiqueta}</dt>
              <dd className="font-serif text-[clamp(2.4rem,3.7vw,3.6rem)] tracking-[-0.02em] whitespace-nowrap"><Odometro valor={it.valor} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
