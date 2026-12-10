"use client";

import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site-config";
import { gsap, SplitText, MQ, useIsoLayoutEffect } from "./gsap";
import s from "./portada.module.css";

/** Cierre sobre el set real: la imagen se acerca lentamente con el scroll, como un travelling final. */
export function Cierre() {
  const t = useTranslations("home.cierre");
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.movimiento, () => {
      gsap.fromTo(q("[data-foto]"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
      const split = SplitText.create(q("[data-titulo]"), { type: "lines", mask: "lines" });
      gsap.from(split.lines, { yPercent: 110, stagger: 0.1, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 60%" } });
      return () => split.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="cierre-titulo" className="relative overflow-hidden bg-[#050506] text-white">
      <div data-foto aria-hidden className="absolute inset-0">
        <Image src="/media/fotos/dolly-set.jpg" alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,6,.9),rgba(5,5,6,.55)_55%,rgba(5,5,6,.25)),linear-gradient(0deg,rgba(5,5,6,.8),transparent_50%)]" />
      <div className="relative mx-auto flex min-h-[88svh] max-w-[1280px] flex-col justify-center px-5 py-28 md:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-ambar">{t("kicker")}</p>
        <h2 id="cierre-titulo" data-titulo className="mt-5 max-w-[15ch] font-serif text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.98] tracking-[-0.02em]">{t("titulo")}</h2>
        <p className="mt-7 max-w-[48ch] text-lg text-white/85">{t("texto")}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/contacto" className={s.botonPrimario}>{t("cta")}<ArrowRight aria-hidden size={18} /></Link>
          <Link href="/estudio" className="inline-flex items-center rounded-[2px] border border-white/40 px-6 py-4 font-semibold text-white transition-colors hover:border-white hover:bg-white/10">{t("estudio")}</Link>
        </div>
        <address className="mt-16 grid gap-6 border-t border-white/15 pt-8 text-sm not-italic text-white/75 sm:grid-cols-3">
          <span><b className="block font-mono text-[11px] font-normal uppercase tracking-[0.2em] text-ambar">{t("direccion")}</b>{siteConfig.address}</span>
          <a href={`tel:${siteConfig.phone?.replace(/\s/g, "")}`} className="hover:text-white"><b className="block font-mono text-[11px] font-normal uppercase tracking-[0.2em] text-ambar">{t("telefono")}</b>{siteConfig.phone}</a>
          <a href={`mailto:${siteConfig.email}`} className="hover:text-white"><b className="block font-mono text-[11px] font-normal uppercase tracking-[0.2em] text-ambar">{t("correo")}</b>{siteConfig.email}</a>
        </address>
      </div>
    </section>
  );
}
