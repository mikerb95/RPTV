import { Fragment } from "react";

/**
 * Texto que entra palabra a palabra desde un riel invisible (cada palabra sube desde debajo de su línea).
 * Es marcado puro, sin JS: el CSS (`.mg-palabras` en globals.css) solo anima si se permite el movimiento.
 * `inicio` desplaza el orden cuando el texto sigue a otro que ya se está animando.
 */
export function TituloAnimado({ texto, inicio = 0, className }: { texto: string; inicio?: number; className?: string }) {
  const palabras = texto.split(/\s+/).filter(Boolean);
  return (
    <span className={["mg-palabras", className].filter(Boolean).join(" ")}>
      {palabras.map((p, i) => (
        <Fragment key={i}>
          <span>
            <span style={{ "--mg-i": inicio + i } as React.CSSProperties}>{p}</span>
          </span>
          {i < palabras.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
