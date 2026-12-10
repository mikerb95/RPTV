import type { Motivo } from "./data";
import s from "./home.module.css";

/**
 * Póster 2:3 generado con CSS y SVG en el color de cada programa (sin fotos de stock).
 * Cada motivo dice algo del programa: la rendija de luz de un testimonio, los meridianos
 * de la actualidad internacional, el semitono gráfico del humor, la cinta de la agencia.
 * Es una imagen oscura fija: por eso lleva texto blanco en los dos temas.
 */
export function Poster({ titulo, genero, color, motivo }: { titulo: string; genero: string; color: string; motivo: Motivo }) {
  return (
    <div
      className="@container relative aspect-[2/3] overflow-hidden bg-[#0b0b0c] text-white"
      style={{ backgroundImage: `linear-gradient(165deg, ${color} 0%, color-mix(in srgb, ${color} 55%, #0b0b0c) 55%, #0b0b0c 100%)` }}
    >
      <Motivo motivo={motivo} />
      {/* Velo inferior para que el título se lea siempre. */}
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(to_top,rgba(5,5,6,0.92),rgba(5,5,6,0.4)_55%,transparent)]" />
      {/* Barrido de luz al pasar el cursor. */}
      <div aria-hidden className={`${s.barridoLuz} pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,210,138,0.28),transparent)]`} />

      <div className="absolute inset-x-[8cqi] bottom-[8cqi]">
        <p className="text-[5.6cqi] font-semibold tracking-[0.12em] text-ambar-300 uppercase">{genero}</p>
        <h3 className="mt-[2cqi] text-[15cqi] leading-[0.92] font-bold tracking-[-0.01em] uppercase [font-stretch:75%]">{titulo}</h3>
        <p className="mt-[4cqi] flex items-center gap-[2cqi] text-[4.4cqi] font-medium tracking-[0.04em] text-white/75">
          <span aria-hidden className="inline-block h-px w-[8cqi] bg-ambar" />
          RPTV
        </p>
      </div>
    </div>
  );
}

function Motivo({ motivo }: { motivo: Motivo }) {
  switch (motivo) {
    case "testigo":
      // Una rendija de luz vertical sobre negro: la puerta entreabierta del testimonio.
      return (
        <svg aria-hidden viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
          <defs>
            <linearGradient id="p-rendija" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffd28a" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ffd28a" stopOpacity="0.95" />
              <stop offset="1" stopColor="#ffd28a" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="p-derrame" cx="0.5" cy="0.4" r="0.6">
              <stop offset="0" stopColor="#fbb040" stopOpacity="0.35" />
              <stop offset="1" stopColor="#fbb040" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="300" fill="url(#p-derrame)" />
          <rect x="118" y="10" width="10" height="210" fill="url(#p-rendija)" />
          <path d="M123 220 L200 300 L40 300 Z" fill="#ffd28a" opacity="0.08" />
        </svg>
      );
    case "mundo":
      // Meridianos y paralelos: el globo de la actualidad internacional.
      return (
        <svg aria-hidden viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
          <g fill="none" stroke="#ffd28a" strokeOpacity="0.45" strokeWidth="0.8" transform="translate(130 110)">
            <circle r="92" />
            {[24, 50, 72].map((rx) => (
              <ellipse key={rx} rx={rx} ry="92" />
            ))}
            {[-60, -30, 0, 30, 60].map((y) => (
              <ellipse key={y} cy={y} rx={Math.sqrt(92 * 92 - y * y)} ry={Math.max(4, 14 - Math.abs(y) / 6)} />
            ))}
          </g>
          <circle cx="104" cy="96" r="3" fill="#fbb040" />
          <circle cx="104" cy="96" r="9" fill="none" stroke="#fbb040" strokeOpacity="0.7" />
        </svg>
      );
    case "kurda":
      // Semitono gráfico en diagonal: el humor como cartel pop.
      return (
        <svg aria-hidden viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
          <defs>
            <pattern id="p-semitono" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
              <circle cx="6" cy="6" r="2.6" fill="#ffd28a" fillOpacity="0.28" />
            </pattern>
          </defs>
          <rect width="200" height="300" fill="url(#p-semitono)" />
          <path d="M-20 160 L220 40 L220 90 L-20 210 Z" fill="#fbb040" opacity="0.85" />
          <path d="M-20 222 L220 102 L220 112 L-20 232 Z" fill="#0b0b0c" opacity="0.6" />
        </svg>
      );
    case "noticias":
      // Rejilla de redacción con cinta informativa.
      return (
        <div aria-hidden className="absolute inset-0">
          <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
            <g stroke="#ffffff" strokeOpacity="0.08">
              {Array.from({ length: 11 }, (_, i) => (
                <line key={`v${i}`} x1={i * 20} y1="0" x2={i * 20} y2="300" />
              ))}
              {Array.from({ length: 16 }, (_, i) => (
                <line key={`h${i}`} x1="0" y1={i * 20} x2="200" y2={i * 20} />
              ))}
            </g>
            <rect x="20" y="40" width="80" height="6" fill="#fbb040" />
            <rect x="20" y="54" width="130" height="3" fill="#ffffff" fillOpacity="0.35" />
            <rect x="20" y="62" width="110" height="3" fill="#ffffff" fillOpacity="0.35" />
            <rect x="20" y="70" width="120" height="3" fill="#ffffff" fillOpacity="0.35" />
          </svg>
          <div className="absolute inset-x-0 top-[38%] overflow-hidden bg-ambar py-[1.6cqi] text-[4.6cqi] font-bold tracking-[0.06em] whitespace-nowrap text-[#111114] uppercase [font-stretch:75%]">
            <div className={`${s.cinta} inline-flex`}>
              {Array.from({ length: 2 }, (_, k) => (
                <span key={k} className="flex shrink-0 gap-[6cqi] pr-[6cqi]">
                  {["Bogotá", "Medellín", "Cali", "Barranquilla", "Cartagena", "Bucaramanga"].map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
  }
}
