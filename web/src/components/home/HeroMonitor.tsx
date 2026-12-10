"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { timecode } from "./data";
import { useEnPantalla, useReducirMovimiento } from "./useEnPantalla";
import s from "./home.module.css";

const EASE = [0.2, 0, 0, 1] as const;
/** El código de tiempo arranca a las 7:00 p. m.: la franja prime. */
const INICIO_TC = 19 * 3600 * 25;
const CICLO_ROTULO_MS = 5200;

type Rotulo = { name: string; role: string };

/**
 * Pieza central del hero: un monitor de programa (PGM) con un set de noticias de noche
 * frente a los cerros de Bogotá, visor de cámara, vúmetros, código de tiempo y un rótulo
 * que entra y sale como en una emisión real. Todo es SVG y CSS (sin video ni fotos de stock).
 * La pantalla siempre es oscura, también en tema claro, porque representa una imagen al aire.
 */
export function HeroMonitor() {
  const t = useTranslations("home.hero");
  const rotulos = t.raw("rotulos") as Rotulo[];
  const ref = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const reducir = useReducirMovimiento();
  const activo = useEnPantalla(ref) && !reducir;
  const [indice, setIndice] = useState(0);

  // Código de tiempo a 25 cuadros por segundo; escribe directo en el DOM para no re-renderizar.
  useEffect(() => {
    if (!activo) return;
    let raf = 0;
    const t0 = performance.now();
    const base = INICIO_TC + Math.floor(((Date.now() / 1000) % 3600) * 25);
    const tick = (now: number) => {
      if (tcRef.current) tcRef.current.textContent = timecode(base + ((now - t0) / 1000) * 25);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activo]);

  // Rotación de rótulos: solo corre cuando alguien está mirando.
  useEffect(() => {
    if (!activo) return;
    const id = window.setInterval(() => setIndice((i) => (i + 1) % rotulos.length), CICLO_ROTULO_MS);
    return () => window.clearInterval(id);
  }, [activo, rotulos.length]);

  const rotulo = rotulos[indice];

  return (
    <div ref={ref} className={`${s.vivo} relative`} data-pausa={activo ? "0" : "1"}>
      <figure className="m-0">
        <figcaption className="sr-only">{t("monitor.label")}</figcaption>

        {/* Barra superior del monitor: fuente, cámara, señal y código de tiempo. */}
        <div
          aria-hidden
          className="flex items-center gap-3 rounded-t-sm border border-b-0 border-white/10 bg-[#111113] px-3 py-2 font-mono text-[11px] tracking-wider text-white/70 sm:text-xs"
        >
          <span className="rounded-xs bg-envivo px-1.5 py-0.5 font-sans font-bold text-white">{t("monitor.pgm")}</span>
          <span>{t("monitor.cam")}</span>
          <span className="ml-1 inline-flex items-center gap-1.5 font-sans font-semibold text-white uppercase">
            <span className={`${s.pulso} inline-block size-2 rounded-full bg-envivo`} />
            {t("monitor.live")}
          </span>
          <span ref={tcRef} className="ml-auto text-ambar tabular-nums">
            19:00:00:00
          </span>
        </div>

        <div aria-hidden className="@container relative aspect-video overflow-hidden rounded-b-sm border border-white/10 bg-[#070605] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)]">
          <Escena />
          <Visor rec={t("monitor.rec")} activo={activo} />

          {/* Mosca del canal: el logo oficial, nunca un redibujo. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/rptv-logo-negativo.png"
            alt=""
            width={500}
            height={500}
            className="absolute top-[9%] right-[11%] h-auto w-[9%] opacity-80"
          />

          {/* Rótulo al aire: barrido de entrada y salida, como la gráfica de una emisión. */}
          <div className="absolute bottom-[12%] left-[10%] w-[62%]">
            {reducir ? (
              <RotuloVisual rotulo={rotulos[0]} />
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={indice}
                  initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={{ clipPath: "inset(0% 0% 0% 100%)" }}
                  transition={{ duration: 0.55, ease: EASE }}
                >
                  <RotuloVisual rotulo={rotulo} animado />
                </motion.div>
              </AnimatePresence>
            )}
          </div>
          <div className={`${s.grano} pointer-events-none absolute -inset-[10%]`} />
        </div>
      </figure>
    </div>
  );
}

function RotuloVisual({ rotulo, animado = false }: { rotulo: Rotulo; animado?: boolean }) {
  return (
    <div className="[font-stretch:75%]">
      <div className="inline-flex items-stretch">
        <span className="w-[1.4cqi] bg-white" />
        <span className="bg-ambar px-[1.6cqi] py-[0.7cqi] text-[3.4cqi] leading-none font-bold tracking-[-0.01em] text-[#111114]">
          {rotulo.name}
        </span>
      </div>
      <motion.div
        initial={animado ? { opacity: 0, x: "-4%" } : false}
        animate={{ opacity: 1, x: "0%" }}
        transition={{ duration: 0.45, delay: 0.25, ease: EASE }}
        className="ml-[1.4cqi] inline-block bg-[#111114]/90 px-[1.6cqi] py-[0.6cqi] text-[1.9cqi] leading-tight font-medium text-white"
      >
        {rotulo.role}
      </motion.div>
    </div>
  );
}

/** Overlay del visor de cámara: esquinas, zona segura, mira, foco que busca y fija, lecturas y vúmetros. */
function Visor({ rec, activo }: { rec: string; activo: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 font-mono text-[1.45cqi] tracking-wider text-white/80">
      {/* Esquinas del encuadre. */}
      {["top-[5%] left-[4%] border-t border-l", "top-[5%] right-[4%] border-t border-r", "bottom-[5%] left-[4%] border-b border-l", "bottom-[5%] right-[4%] border-b border-r"].map((c) => (
        <span key={c} className={`absolute size-[5cqi] border-white/70 ${c}`} />
      ))}
      {/* Zona segura de títulos. */}
      <span className="absolute inset-x-[10%] inset-y-[10%] border border-dashed border-white/15" />
      {/* Mira central. */}
      <span className="absolute top-1/2 left-1/2 h-px w-[3cqi] -translate-x-1/2 bg-white/50" />
      <span className="absolute top-1/2 left-1/2 h-[3cqi] w-px -translate-y-1/2 bg-white/50" />

      {/* Lecturas de cámara. */}
      <div className="absolute top-[6.5%] left-[7%] flex items-center gap-[1cqi]">
        <span className={`${s.parpadeo} inline-block size-[1.2cqi] rounded-full bg-envivo`} />
        <span className="font-sans font-semibold text-white">{rec}</span>
      </div>
      <div className="absolute top-[6.5%] left-1/2 -translate-x-1/2 text-white/70">4K 25P&nbsp;&nbsp;ISO 800&nbsp;&nbsp;F2.8&nbsp;&nbsp;1/50</div>
      <div className="absolute bottom-[6.5%] left-[7%] text-white/60">WB 3200K</div>
      <div className="absolute right-[7%] bottom-[6.5%] flex items-center gap-[0.6cqi] text-white/60">
        <span className="relative inline-block h-[1.3cqi] w-[3cqi] rounded-[1px] border border-white/60">
          <span className="absolute inset-[1px] right-[30%] bg-white/70" />
        </span>
        72%
      </div>

      {/* Foco automático: busca, duda y fija sobre el escritorio. */}
      <motion.span
        className="absolute size-[9cqi] border"
        initial={{ left: "44%", top: "52%", borderColor: "#fbb040" }}
        animate={
          activo
            ? {
                left: ["44%", "60%", "57%", "57%", "40%", "44%", "44%"],
                top: ["52%", "34%", "38%", "38%", "46%", "52%", "52%"],
                borderColor: ["rgba(255,255,255,0.6)", "rgba(255,255,255,0.6)", "#fbb040", "#fbb040", "rgba(255,255,255,0.6)", "#fbb040", "#fbb040"],
              }
            : undefined
        }
        transition={{ duration: 9, times: [0, 0.18, 0.3, 0.55, 0.7, 0.8, 1], ease: EASE, repeat: Infinity }}
      />

      {/* Vúmetros de audio, canal 1 y 2. */}
      <div className="absolute top-[24%] right-[5.5%] flex h-[34%] items-end gap-[0.5cqi]">
        {[0, 1].map((i) => (
          <span key={i} className="relative h-full w-[0.9cqi] overflow-hidden bg-white/10">
            <span
              className={`${s.vumetro} absolute inset-0 bg-[linear-gradient(to_top,#5ed0dc_0%,#5ed0dc_55%,#fbb040_75%,#ff2d20_100%)]`}
              style={{ animationDelay: `${i * -0.37}s`, animationDuration: `${0.8 + i * 0.23}s` }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Ciudades de luz al pie de los cerros: posiciones fijas para que el servidor y el navegador coincidan. */
const LUCES = Array.from({ length: 46 }, (_, i) => {
  const x = 240 + ((i * 97) % 1120);
  const y = 420 + ((i * 53) % 48);
  return { x, y, r: i % 5 === 0 ? 2.6 : 1.6, d: (i * 0.37) % 3.2 };
});

/** El set: ventana a los cerros orientales, paneles de luz, escritorio y el foco ámbar. */
function Escena() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="hm-fondo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0b0a" />
          <stop offset="1" stopColor="#1b1309" />
        </linearGradient>
        <linearGradient id="hm-cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120f0d" />
          <stop offset="1" stopColor="#3a240c" />
        </linearGradient>
        <radialGradient id="hm-foco" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#ffd28a" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#fbb040" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fbb040" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hm-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c2410c" stopOpacity="0.45" />
          <stop offset="1" stopColor="#c2410c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hm-mesa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2118" />
          <stop offset="1" stopColor="#0b0907" />
        </linearGradient>
        <filter id="hm-difuso" x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation="28" />
        </filter>
        <linearGradient id="hm-panel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbb040" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fbb040" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fbb040" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#hm-fondo)" />

      {/* Ventanal del estudio con los cerros orientales de noche. */}
      <g>
        <rect x="200" y="80" width="1200" height="420" fill="url(#hm-cielo)" />
        <path
          d="M200 330 L300 300 L380 318 L470 262 L540 240 L600 252 L660 214 L720 196 L770 210 L840 250 L930 236 L1010 268 L1090 252 L1170 286 L1260 276 L1400 312 L1400 500 L200 500 Z"
          fill="#0a0807"
        />
        {LUCES.map((l, i) => (
          <circle key={i} cx={l.x} cy={l.y} r={l.r} fill="#ffd28a" className={i % 3 === 0 ? s.titila : undefined} style={{ animationDelay: `${l.d}s` }} />
        ))}
        {/* Parteluces del ventanal. */}
        {[500, 800, 1100].map((x) => (
          <rect key={x} x={x - 4} y="80" width="8" height="420" fill="#0b0907" />
        ))}
        <rect x="200" y="80" width="1200" height="420" fill="none" stroke="#0b0907" strokeWidth="14" />
      </g>

      {/* Paneles LED verticales a los lados. */}
      {[110, 150, 1450, 1490].map((x, i) => (
        <rect key={x} x={x} y="60" width="14" height="560" fill="url(#hm-panel)" className={s.halo} style={{ animationDelay: `${i * -2}s` }} />
      ))}

      {/* Contraluz cobre detrás del escritorio. */}
      <ellipse cx="800" cy="610" rx="620" ry="200" fill="url(#hm-halo)" className={s.halo} />

      {/* Piso y escritorio de noticias. */}
      <rect x="0" y="640" width="1600" height="260" fill="#0a0806" />
      <path d="M330 640 L1270 640 L1380 900 L220 900 Z" fill="url(#hm-mesa)" />
      <path d="M330 640 L1270 640" stroke="#fbb040" strokeWidth="4" strokeOpacity="0.9" />
      <path d="M300 712 L1300 712" stroke="#fbb040" strokeWidth="1.5" strokeOpacity="0.35" />

      {/* Foco principal que barre el set. */}
      <g className={s.foco} style={{ mixBlendMode: "screen" }}>
        <path d="M250 -60 L380 -60 L1180 900 L-200 900 Z" fill="url(#hm-foco)" filter="url(#hm-difuso)" opacity="0.85" />
      </g>
    </svg>
  );
}
