"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { partesCifra } from "./data";

/**
 * Cifra que rueda como el contador de una mesa de edición.
 * Fail-open: el servidor pinta el valor final; solo si el bloque aún no se ve, el navegador
 * lo pone en cero y lo hace rodar al entrar. Los lectores de pantalla leen el valor real.
 */
export function Odometro({ valor, className = "" }: { valor: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reducir = useReducedMotion();
  // Se dispara un poco antes de entrar, para que nunca se lea un "00" quieto como dato.
  const enVista = useInView(ref, { once: true, margin: "0px 0px 10% 0px" });
  const [armado, setArmado] = useState(false);

  useEffect(() => {
    if (reducir || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- se arma una sola vez al montar, fuera de pantalla
    if (r.top > window.innerHeight) setArmado(true);
  }, [reducir]);

  const enCero = armado && !enVista;
  const partes = partesCifra(valor);
  let d = 0;

  return (
    <span ref={ref} className={`inline-flex items-baseline ${className}`}>
      <span className="sr-only">{valor}</span>
      <span aria-hidden className="inline-flex tabular-nums">
        {partes.map((p, i) => {
          if (p.tipo === "fijo") return <span key={i} className="whitespace-pre">{p.ch}</span>;
          const orden = d++;
          return (
            <span key={i} className="relative inline-block h-[1em] overflow-hidden leading-none">
              {/* Reserva el ancho del dígito para que no haya saltos de diseño. */}
              <span className="invisible">0</span>
              <span
                className="absolute inset-x-0 top-0 flex flex-col"
                style={{
                  transform: `translateY(-${(enCero ? 0 : p.n) * 10}%)`,
                  transition: armado ? `transform 1.8s cubic-bezier(0.2, 0, 0, 1) ${orden * 0.09}s` : "none",
                }}
              >
                {Array.from({ length: 10 }, (_, n) => (
                  <span key={n} className="block h-[1em] leading-none">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
