"use client";

import { Fragment, useEffect, useRef, type ComponentProps } from "react";

/*
 * Apariciones al entrar en pantalla con CSS y un solo IntersectionObserver compartido, sin librería de
 * animación: las páginas internas no cargan JS de motion. Fail-open: el contenido solo se oculta cuando
 * <html> tiene la clase "js" (la pone un script en el layout) y el usuario no pidió reducir movimiento;
 * los estilos están en globals.css (sección "Apariciones").
 */

let observador: IntersectionObserver | null = null;
function observar(el: Element) {
  if (typeof IntersectionObserver === "undefined") {
    el.setAttribute("data-visible", "");
    return () => {};
  }
  observador ??= new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.setAttribute("data-visible", "");
        observador!.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  observador.observe(el);
  return () => observador?.unobserve(el);
}

function useRevelar<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => (ref.current ? observar(ref.current) : undefined), []);
  return ref;
}

const ms = (s: number) => `${Math.round(s * 1000)}ms`;

/** Aparece al entrar en pantalla (sube y se aclara). */
export function Reveal({ delay = 0, y = 24, style, ...rest }: ComponentProps<"div"> & { delay?: number; y?: number }) {
  const ref = useRevelar<HTMLDivElement>();
  return <div ref={ref} data-revelar="" style={{ ...style, ["--revelar-retraso" as string]: ms(delay), ["--revelar-y" as string]: `${y}px` }} {...rest} />;
}

/** Contenedor que escalona a sus hijos <StaggerItem>. */
export function Stagger({ gap = 0.08, style, ...rest }: ComponentProps<"div"> & { gap?: number }) {
  const ref = useRevelar<HTMLDivElement>();
  // Cada hijo recibe su turno en la escalera.
  useEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>(":scope > [data-revelar-item]").forEach((h, i) => h.style.setProperty("--revelar-i", String(i)));
  }, [ref]);
  return <div ref={ref} data-revelar-grupo="" style={{ ...style, ["--revelar-paso" as string]: ms(gap) }} {...rest} />;
}

export function StaggerItem(props: ComponentProps<"div">) {
  return <div data-revelar-item="" {...props} />;
}

/** Titular que se revela palabra por palabra, como un rótulo al aire. */
export function SplitHeading({ text, as: Tag = "h2", className = "", delay = 0 }: { text: string; as?: "h1" | "h2" | "h3"; className?: string; delay?: number }) {
  const ref = useRevelar<HTMLHeadingElement>();
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={className} aria-label={text} data-revelar-palabras="">
      {/* El espacio va fuera del inline-block: dentro, el navegador lo colapsa y las palabras se pegan. */}
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden className="inline-block overflow-hidden pt-[0.12em] -mt-[0.12em] pb-[0.08em] align-bottom">
            <span className="inline-block" style={{ transitionDelay: ms(delay + i * 0.06) }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
