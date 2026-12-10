"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Play, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { gsap, SplitText, MQ, useIsoLayoutEffect } from "./gsap";
import { useVideo } from "./VideoModal";
import { VIDEO_HERO, VIDEO_REEL, ytThumb } from "./datos";
import s from "./portada.module.css";

/**
 * Hero "Al aire". La autopromo real de RPTV corre a pantalla completa; al hacer scroll la cámara "se aleja":
 * la emisión se encoge hasta quedar como el monitor de programa (PGM) dentro de la sala de control real,
 * que aparece desenfocada detrás. Tres planos de profundidad: sala (fondo), emisión (medio), titular (frente).
 */
export function Hero() {
  const t = useTranslations("home.hero");
  const abrirVideo = useVideo();
  const root = useRef<HTMLElement>(null);
  const tc = useRef<HTMLSpanElement>(null);
  const [videoListo, setVideoListo] = useState(false);
  const [usarVideo, setUsarVideo] = useState(false);

  // El video de fondo solo en pantallas grandes, con movimiento permitido y sin ahorro de datos.
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const ok = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches && !conn?.saveData;
    if (!ok) return;
    const id = window.setTimeout(() => setUsarVideo(true), 600);
    return () => window.clearTimeout(id);
  }, []);

  // Código de tiempo a 25 cuadros: solo corre mientras el hero está en pantalla.
  useEffect(() => {
    const el = tc.current;
    if (!el || !root.current) return;
    let raf = 0;
    const t0 = performance.now();
    const pad = (n: number) => String(n).padStart(2, "0");
    const loop = (now: number) => {
      const f = Math.floor(((now - t0) / 1000) * 25);
      el.textContent = `${pad(Math.floor(f / 90000) % 24)}:${pad(Math.floor(f / 1500) % 60)}:${pad(Math.floor(f / 25) % 60)}:${pad(f % 25)}`;
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
    });
    io.observe(root.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    const q = gsap.utils.selector(el);

    mm.add(MQ.movimiento, () => {
      // Entrada: el titular sube por líneas desde una máscara, como un rótulo que entra al aire.
      const split = SplitText.create(q("[data-titulo]"), { type: "lines", mask: "lines", linesClass: s.linea });
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(q("[data-media]"), { scale: 1.32, duration: 2.6, ease: "power3.out" }, 0)
        .from(q("[data-velo]"), { opacity: 1, duration: 1.6 }, 0)
        .from(split.lines, { yPercent: 115, duration: 1.3, stagger: 0.09 }, 0.35)
        .from(q("[data-sube]"), { y: 28, opacity: 0, duration: 1, stagger: 0.08 }, 0.8)
        .from(q("[data-franja] > *"), { y: 16, opacity: 0, duration: 0.8, stagger: 0.06 }, 1.1);

      // Profundidad con el cursor: el titular y la emisión se mueven en sentidos opuestos.
      const xF = gsap.quickTo(q("[data-frente]"), "x", { duration: 1.2, ease: "power3" });
      const yF = gsap.quickTo(q("[data-frente]"), "y", { duration: 1.2, ease: "power3" });
      const xM = gsap.quickTo(q("[data-media]"), "xPercent", { duration: 1.6, ease: "power3" });
      const yM = gsap.quickTo(q("[data-media]"), "yPercent", { duration: 1.6, ease: "power3" });
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        xF(nx * 14); yF(ny * 10); xM(nx * -1.4); yM(ny * -1.2);
      };
      el.addEventListener("pointermove", onMove);
      return () => { el.removeEventListener("pointermove", onMove); split.revert(); };
    });

    mm.add(MQ.escritorio, () => {
      // La cámara se aleja: la emisión se vuelve el monitor PGM dentro de la sala de control.
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q("[data-escena]")[0], start: "top top", end: "+=95%", pin: true, scrub: 0.7, anticipatePin: 1 },
      });
      tl.fromTo(q("[data-marco]"), { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: "inset(13% 15% 17% 15% round 14px)", ease: "none" }, 0)
        .to(q("[data-media]"), { scale: 1.02, ease: "none" }, 0)
        .fromTo(q("[data-sala]"), { scale: 1.18, filter: "blur(14px) brightness(0.35)" }, { scale: 1, filter: "blur(5px) brightness(0.55)", ease: "none" }, 0)
        .to(q("[data-frente]"), { yPercent: -35, opacity: 0, ease: "power1.in", duration: 0.55 }, 0)
        .to(q("[data-pista]"), { opacity: 0, duration: 0.2 }, 0)
        .fromTo(q("[data-cromo]"), { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.6);
    });

    mm.add(MQ.movil, () => {
      gsap.to(q("[data-media]"), { yPercent: 12, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="hero-titulo" className="relative bg-[#050506] text-white">
      <div data-escena className="relative h-[100svh] min-h-[640px] overflow-hidden">
        {/* Plano de fondo: la sala de control real, solo visible cuando la emisión se encoge. */}
        <div data-sala aria-hidden className="absolute inset-0" style={{ filter: "blur(14px) brightness(0.35)" }}>
          <Image src="/media/fotos/sala-de-control.jpg" alt="" fill sizes="100vw" className="object-cover" />
        </div>

        {/* Plano medio: la emisión. */}
        <div data-marco className="absolute inset-0 overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,.7)]">
          <div data-media className="absolute inset-0 origin-center will-change-transform" style={{ transform: "scale(1.12)" }}>
            <Image
              src={`/media/video/${VIDEO_HERO}.jpg`}
              alt=""
              fill
              priority
              sizes="100vw"
              className={`object-cover transition-opacity duration-[1400ms] ${videoListo ? "opacity-0" : "opacity-100"}`}
            />
            {usarVideo && (
              <iframe
                aria-hidden
                tabIndex={-1}
                title="RPTV"
                className={s.videoFondo}
                src={`https://www.youtube-nocookie.com/embed/${VIDEO_HERO}?autoplay=1&mute=1&controls=0&loop=1&playlist=${VIDEO_HERO}&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3`}
                allow="autoplay; encrypted-media"
                onLoad={() => window.setTimeout(() => setVideoListo(true), 2200)}
              />
            )}
          </div>
          <div aria-hidden className={s.veloHero} />
          <div data-velo aria-hidden className="absolute inset-0 bg-black opacity-0" />
          <div aria-hidden className={s.grano} />
        </div>

        {/* Cromo de emisión: aparece cuando la imagen ya es un monitor. */}
        <div data-cromo aria-hidden className="pointer-events-none absolute inset-[13%_15%_17%_15%] opacity-0">
          <div className="absolute -top-8 left-0 flex items-center gap-3 font-mono text-[11px] tracking-[0.18em] text-white/80">
            <span className="rounded-[2px] bg-[#e0201b] px-1.5 py-0.5 font-semibold text-white">PGM</span>
            <span>CAM 1</span>
            <span className="flex items-center gap-1.5"><span className={s.piloto} />{t("alAire")}</span>
          </div>
          <span className="absolute -top-8 right-0 font-mono text-[11px] tracking-[0.18em] text-ambar">TC 00:00:00:00</span>
          <span className="absolute -bottom-8 left-0 font-mono text-[11px] tracking-[0.18em] text-white/60">{t("sala")}</span>
          <span className="absolute -bottom-8 right-0 font-mono text-[11px] tracking-[0.18em] text-white/60">1080i 25 · STEREO</span>
        </div>

        {/* Plano frontal: titular. */}
        <div data-frente className="relative z-10 mx-auto flex h-full max-w-[1280px] flex-col justify-end px-5 pb-28 md:px-8 md:pb-32">
          <p data-sube className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-white/80">
            <span className={s.piloto} aria-hidden />
            {t("kicker")}
            <span ref={tc} aria-hidden className="hidden text-ambar sm:inline">00:00:00:00</span>
          </p>
          <h1 id="hero-titulo" data-titulo className="max-w-[14ch] font-serif text-[clamp(3rem,8.4vw,8.25rem)] leading-[0.92] tracking-[-0.025em] [text-wrap:balance]">
            {t("titulo1")} <span className="text-ambar">{t("titulo2")}</span> {t("titulo3")}
          </h1>
          <p data-sube className="mt-7 max-w-[46ch] text-lg leading-relaxed text-white/85 md:text-xl">{t("entradilla")}</p>
          <div data-sube className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/contacto" className={s.botonPrimario}>
              {t("cta")}
              <ArrowRight aria-hidden size={18} />
            </Link>
            <button type="button" onClick={() => abrirVideo({ id: VIDEO_REEL, titulo: t("reelTitulo") })} className={s.botonReel}>
              <span className={s.botonReelIcono}><Play aria-hidden size={15} fill="currentColor" /></span>
              {t("reel")}
            </button>
          </div>
          <ul data-franja className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-sm text-white/75">
            <li className="flex items-center gap-3">
              <Image src="/media/emmy-nominee-2019.png" alt={t("emmyAlt")} width={86} height={54} className="h-9 w-auto opacity-90" />
            </li>
            <li><b className="font-serif text-2xl font-normal text-white">10</b> {t("emmys")}</li>
            <li><b className="font-serif text-2xl font-normal text-white">2</b> {t("simon")}</li>
            <li><b className="font-serif text-2xl font-normal text-white">17</b> {t("anios")}</li>
          </ul>
        </div>

        <div data-pista aria-hidden className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/60 lg:flex">
          {t("desliza")}
          <span className={s.pistaLinea} />
        </div>
      </div>
    </section>
  );
}

export { ytThumb };
