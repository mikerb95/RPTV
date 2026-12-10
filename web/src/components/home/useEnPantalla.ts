"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { useInView } from "motion/react";

/**
 * Verdadero cuando el elemento está en pantalla y la pestaña visible.
 * Las piezas animadas lo usan para no gastar CPU donde nadie mira.
 */
export function useEnPantalla(ref: RefObject<Element | null>, margin = "0px") {
  const enVista = useInView(ref, { margin: margin as `${number}px` });
  const [pestanaVisible, setPestanaVisible] = useState(true);
  useEffect(() => {
    const onChange = () => setPestanaVisible(document.visibilityState === "visible");
    onChange();
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return enVista && pestanaVisible;
}

/**
 * "Reducir movimiento" sin desajuste de hidratación: durante la hidratación React usa la
 * instantánea del servidor (false) y luego pasa a la preferencia real del navegador.
 */
const CONSULTA = "(prefers-reduced-motion: reduce)";
function suscribir(cb: () => void) {
  const mq = window.matchMedia(CONSULTA);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useReducirMovimiento() {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(CONSULTA).matches,
    () => false,
  );
}
