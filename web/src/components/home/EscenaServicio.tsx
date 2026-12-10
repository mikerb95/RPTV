import { useId } from "react";
import type { ServicioKey } from "./data";
import s from "./home.module.css";

/**
 * Mini escenas de cada servicio, en el mismo lenguaje del monitor del hero (pantalla oscura,
 * luz ámbar, gráfica al aire). Cada una muestra lo que el servicio hace. Decorativas.
 */
export function EscenaServicio({ servicio }: { servicio: ServicioKey }) {
  const luz = `es-luz-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden viewBox="0 0 640 360" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={luz} cx="0.5" cy="0.15" r="0.9">
          <stop offset="0" stopColor="#fbb040" stopOpacity="0.32" />
          <stop offset="1" stopColor="#fbb040" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="#0a0907" />
      <rect width="640" height="360" fill={`url(#${luz})`} />
      {servicio === "produccion" && <Produccion />}
      {servicio === "vivo" && <Vivo />}
      {servicio === "agencia" && <Agencia />}
      {servicio === "estudio" && <Estudio />}
      {servicio === "academia" && <Academia />}
    </svg>
  );
}

/** Claqueta que marca la toma. */
function Produccion() {
  return (
    <g transform="translate(200 110)">
      <rect x="0" y="50" width="240" height="140" fill="#161412" stroke="#fbb040" strokeOpacity="0.6" />
      <g fontFamily="ui-monospace, monospace" fontSize="15" fill="#f5f5f4" fillOpacity="0.85">
        <text x="16" y="86">ESC 12</text>
        <text x="130" y="86">TOMA 3</text>
        <text x="16" y="124" fill="#fbb040">TESTIGO DIRECTO</text>
        <text x="16" y="164" fillOpacity="0.55">CAM A  25P</text>
      </g>
      <line x1="0" y1="100" x2="240" y2="100" stroke="#f5f5f4" strokeOpacity="0.15" />
      <g style={{ transformOrigin: "0% 100%", transformBox: "fill-box" }} className={s.claqueta}>
        <rect x="0" y="22" width="240" height="28" fill="#f5f5f4" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${i * 44 + 8} 22 L${i * 44 + 30} 22 L${i * 44 + 14} 50 L${i * 44 - 8} 50 Z`} fill="#111114" />
        ))}
      </g>
    </g>
  );
}

/** Señal que sale de la antena hacia el aire. */
function Vivo() {
  return (
    <g>
      <g transform="translate(320 190)" fill="none" stroke="#fbb040" strokeWidth="3">
        {[0, 0.8, 1.6].map((d) => (
          <circle key={d} r="70" className={s.onda} style={{ animationDelay: `${d}s` }} />
        ))}
      </g>
      <path d="M320 190 L296 300 M320 190 L344 300 M304 262 L336 262 M308 236 L332 236" stroke="#f5f5f4" strokeOpacity="0.8" strokeWidth="3" fill="none" />
      <circle cx="320" cy="190" r="9" fill="#fbb040" />
      <g transform="translate(40 34)">
        <rect width="96" height="28" rx="2" fill="#ff2d20" />
        <circle cx="16" cy="14" r="5" fill="#fff" className={s.parpadeo} />
        <text x="28" y="19" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize="14" fill="#fff">LIVE</text>
      </g>
      <g transform="translate(540 300)">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 14} y={-12 - i * 10} width="9" height={12 + i * 10} fill="#fbb040" fillOpacity={0.4 + i * 0.2} />
        ))}
      </g>
    </g>
  );
}

const NODOS = [
  [110, 80],
  [530, 70],
  [580, 200],
  [500, 310],
  [140, 300],
  [70, 190],
] as const;

/** La agencia: una nota que sale de la redacción y llega a la red de medios aliados. */
function Agencia() {
  return (
    <g>
      {NODOS.map(([x, y], i) => (
        <g key={i}>
          <line x1="320" y1="180" x2={x} y2={y} stroke="#fbb040" strokeOpacity="0.25" strokeDasharray="4 6" />
          <circle cx={x} cy={y} r="14" fill="#161412" stroke="#f5f5f4" strokeOpacity="0.5" />
          <circle cx={x} cy={y} r="4" fill="#f5f5f4" fillOpacity="0.8" />
        </g>
      ))}
      {NODOS.map(([x, y], i) => (
        <circle
          key={`p${i}`}
          r="6"
          fill="#fbb040"
          className={s.viaje}
          style={{ offsetPath: `path("M320 180 L${x} ${y}")`, animationDelay: `${i * 0.5}s` }}
        />
      ))}
      <rect x="276" y="150" width="88" height="60" fill="#fbb040" />
      <text x="320" y="186" textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize="16" fill="#111114">RPTV</text>
    </g>
  );
}

/** Parrilla de luces del estudio que se enciende en secuencia sobre el set. */
function Estudio() {
  return (
    <g>
      <line x1="60" y1="50" x2="580" y2="50" stroke="#f5f5f4" strokeOpacity="0.35" strokeWidth="4" />
      {[120, 220, 320, 420, 520].map((x, i) => (
        <g key={x} className={s.encender} style={{ animationDelay: `${i * 0.35}s` }}>
          <path d={`M${x - 10} 70 L${x + 10} 70 L${x + 80} 300 L${x - 80} 300 Z`} fill="#fbb040" fillOpacity="0.16" />
          <rect x={x - 14} y="52" width="28" height="22" fill="#fbb040" />
        </g>
      ))}
      <rect x="40" y="300" width="560" height="4" fill="#fbb040" fillOpacity="0.6" />
      <rect x="250" y="250" width="140" height="50" fill="#161412" stroke="#f5f5f4" strokeOpacity="0.3" />
    </g>
  );
}

/** Academia: el encuadre por tercios que se aprende en el primer taller. */
function Academia() {
  return (
    <g>
      <g stroke="#f5f5f4" strokeOpacity="0.3">
        <line x1="213" y1="30" x2="213" y2="330" />
        <line x1="427" y1="30" x2="427" y2="330" />
        <line x1="30" y1="120" x2="610" y2="120" />
        <line x1="30" y1="240" x2="610" y2="240" />
      </g>
      <circle cx="427" cy="120" r="34" fill="none" stroke="#fbb040" strokeWidth="3" className={s.encender} />
      <circle cx="427" cy="120" r="6" fill="#fbb040" />
      <rect x="60" y="300" width="520" height="6" fill="#f5f5f4" fillOpacity="0.15" />
      <rect x="60" y="300" width="520" height="6" fill="#fbb040" className={s.progreso} />
    </g>
  );
}
