"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useEffect, useLayoutEffect } from "react";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Condiciones compartidas por toda la portada. El marcado del servidor ya es el estado final: sin JS o con
 * movimiento reducido no se anima nada. */
export const MQ = {
  movimiento: "(prefers-reduced-motion: no-preference)",
  escritorio: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  movil: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
} as const;

export const EASE = "expo.out";
