"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Cifra que cuenta desde cero hasta su valor al montarse. Anima cada número dentro del texto ("12/30" cuenta
 * los dos). El servidor ya pinta el valor final; sin JS o con movimiento reducido se queda quieta. El lector
 * de pantalla solo oye el valor final.
 */
export function Cifra({ valor, retraso = 0.18, duracion = 1.1 }: { valor: number | string; retraso?: number; duracion?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const texto = String(valor);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const partes = texto.split(/(\d+)/);
    const numeros = partes.flatMap((p, i) => (i % 2 === 1 ? [Number(p)] : []));
    if (numeros.length === 0 || numeros.every((n) => n === 0)) return;
    const avance = { p: 0 };
    const pintar = () => {
      let k = 0;
      el.textContent = partes.map((p, i) => (i % 2 === 1 ? String(Math.round(numeros[k++] * avance.p)) : p)).join("");
    };
    pintar();
    const tween = gsap.to(avance, { p: 1, duration: duracion, delay: retraso, ease: "expo.out", onUpdate: pintar });
    return () => {
      tween.kill();
      el.textContent = texto;
    };
  }, [texto, retraso, duracion]);

  return (
    <>
      <span key={texto} ref={ref} aria-hidden>
        {texto}
      </span>
      <span className="sr-only">{texto}</span>
    </>
  );
}
