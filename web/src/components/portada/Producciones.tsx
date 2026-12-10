"use client";

import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { Play, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { gsap, MQ, useIsoLayoutEffect } from "./gsap";
import { useVideo } from "./VideoModal";
import { PROGRAMAS, ytThumb } from "./datos";

/**
 * "Cinco marcas propias". En escritorio la sección se fija y el scroll recorre los programas en horizontal, como
 * pasar canales; cada panel tiene la foto de rodaje con el color real del programa y su promo oficial.
 * En móvil son tarjetas apiladas. El marcado por defecto (sin JS) es una lista vertical legible.
 */
export function Producciones() {
  const t = useTranslations("home.producciones");
  const abrirVideo = useVideo();
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.escritorio, () => {
      const pista = q("[data-pista]")[0] as HTMLElement;
      const ventana = q("[data-ventana]")[0] as HTMLElement;
      el.classList.add("is-horizontal");
      const distancia = () => pista.scrollWidth - ventana.clientWidth;
      const tween = gsap.to(pista, {
        x: () => -distancia(),
        ease: "none",
        scrollTrigger: {
          trigger: ventana, start: "top top", end: () => "+=" + distancia(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (st) => {
            gsap.set(q("[data-progreso]"), { scaleX: st.progress });
            const n = Math.min(PROGRAMAS.length, Math.floor(st.progress * PROGRAMAS.length) + 1);
            const c = q("[data-contador]")[0];
            if (c) c.textContent = String(n).padStart(2, "0");
          },
        },
      });
      // Paralaje dentro de cada panel: la foto se desplaza más lento que el panel (profundidad).
      q("[data-panel-foto]").forEach((f) => {
        gsap.fromTo(f, { xPercent: -10 }, { xPercent: 10, ease: "none", scrollTrigger: { trigger: f.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
      q("[data-panel-texto]").forEach((f) => {
        gsap.from(f.children, { y: 40, opacity: 0, stagger: 0.06, ease: "expo.out", duration: 1, scrollTrigger: { trigger: f, containerAnimation: tween, start: "left 75%" } });
      });
      return () => el.classList.remove("is-horizontal");
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="programas" aria-labelledby="programas-titulo" className="group/sec relative bg-[#050506] text-white">
      <div data-ventana className="relative overflow-hidden py-20 group-[.is-horizontal]/sec:lg:flex group-[.is-horizontal]/sec:lg:h-[100svh] group-[.is-horizontal]/sec:lg:flex-col group-[.is-horizontal]/sec:lg:py-0">
        <header className="mx-auto flex w-full max-w-[1280px] flex-wrap items-end justify-between gap-6 px-5 md:px-8 group-[.is-horizontal]/sec:lg:pt-24">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ambar">{t("kicker")}</p>
            <h2 id="programas-titulo" className="mt-4 max-w-[18ch] font-serif text-4xl leading-[1.02] tracking-[-0.015em] md:text-6xl">{t("titulo")}</h2>
          </div>
          <div className="hidden items-center gap-4 font-mono text-xs tracking-[0.2em] text-white/70 group-[.is-horizontal]/sec:lg:flex" aria-hidden>
            <span data-contador className="text-ambar">01</span>
            <span className="relative h-px w-40 bg-white/20"><span data-progreso className="absolute inset-0 origin-left scale-x-0 bg-ambar" /></span>
            <span>{String(PROGRAMAS.length).padStart(2, "0")}</span>
          </div>
        </header>

        <div className="mt-10 group-[.is-horizontal]/sec:lg:flex-1 group-[.is-horizontal]/sec:lg:pb-12">
          <ul data-pista className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 md:px-8 group-[.is-horizontal]/sec:lg:mx-0 group-[.is-horizontal]/sec:lg:max-w-none group-[.is-horizontal]/sec:lg:h-full group-[.is-horizontal]/sec:lg:w-max group-[.is-horizontal]/sec:lg:flex-row group-[.is-horizontal]/sec:lg:gap-6 group-[.is-horizontal]/sec:lg:pr-[10vw] group-[.is-horizontal]/sec:lg:pl-[max(2rem,calc((100vw-1280px)/2+2rem))]">
            {PROGRAMAS.map((p, i) => (
              <li key={p.slug} className="relative h-[72svh] min-h-[460px] overflow-hidden rounded-md group-[.is-horizontal]/sec:lg:h-full group-[.is-horizontal]/sec:lg:w-[min(74vw,1080px)]">
                <div data-panel-foto className="absolute inset-[-2%_-12%]">
                  <Image src={p.foto} alt="" fill sizes="(min-width:1024px) 80vw, 100vw" className="object-cover" />
                </div>
                <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(115deg, ${p.color}f2 0%, ${p.color}b3 28%, ${p.color}00 62%)`, mixBlendMode: "multiply" }} />
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(5,5,6,.92)_0%,rgba(5,5,6,.2)_55%,rgba(5,5,6,.35)_100%)]" />

                <div data-panel-texto className="relative flex h-full flex-col justify-between p-6 md:p-10">
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-mono text-xs tracking-[0.2em] text-white/80">{String(i + 1).padStart(2, "0")} / {t(`rubros.${p.rubro}`)}</span>
                    <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: p.color, color: p.tinta }}>{p.usuario}</span>
                  </div>

                  <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
                    <div>
                      {p.logo ? (
                        <Image src={p.logo} alt={p.nombre} width={420} height={150} className="h-16 w-auto md:h-24" />
                      ) : (
                        <p className="font-serif text-5xl md:text-7xl">{p.nombre}</p>
                      )}
                      <h3 className="sr-only">{p.nombre}</h3>
                      <p className="mt-5 max-w-[44ch] text-base text-white/85 md:text-lg">{t(`sinopsis.${p.slug}`)}</p>
                      <p className="mt-6 flex items-baseline gap-3">
                        <span className="font-serif text-4xl md:text-5xl">{p.seguidores}</span>
                        <span className="text-sm text-white/75">{t("seguidores")}</span>
                      </p>
                    </div>

                    <div className="flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={() => abrirVideo({ id: p.promo, titulo: `${p.nombre}: ${t("promo")}` })}
                        className="group/v relative block w-full overflow-hidden rounded-sm ring-1 ring-white/20 md:w-[300px]"
                        aria-label={`${t("verPromo")}: ${p.nombre}`}
                      >
                        <span className="relative block aspect-video">
                          <Image src={ytThumb(p.promo, "hqdefault")} alt="" fill sizes="300px" className="object-cover transition-transform duration-700 group-hover/v:scale-105" />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover/v:bg-black/10">
                            <span className="flex size-14 items-center justify-center rounded-full bg-white pl-1 text-[#111114] shadow-xl transition-transform duration-300 group-hover/v:scale-110"><Play aria-hidden size={20} fill="currentColor" /></span>
                          </span>
                        </span>
                        <span className="flex items-center justify-between bg-black/70 px-3 py-2 text-left text-xs font-semibold tracking-wide backdrop-blur">{t("verPromo")}<span className="font-mono text-white/60">YouTube</span></span>
                      </button>
                      <Link href={{ pathname: "/producciones/[slug]", params: { slug: p.slug } }} className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                        {t("ficha")} <ArrowUpRight aria-hidden size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
