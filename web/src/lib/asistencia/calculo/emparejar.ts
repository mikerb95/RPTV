/**
 * Empareja marcaciones en intervalos de trabajo [entrada, salida).
 *
 * Reglas:
 * - Las marcaciones repetidas dentro de `toleranciaDuplicadoMin` se cuentan una sola vez (doble toque en el reloj).
 * - Si la marcación trae tipo (entrada o salida) se respeta; si no, se alternan.
 * - Una entrada seguida de otra entrada deja la primera "sin salida"; una salida sin entrada previa queda "sin entrada".
 * - Si entre entrada y salida pasan más de `turnoMaxHoras`, no se emparejan (se tratan como dos marcaciones sueltas).
 * - Los turnos que cruzan la medianoche se emparejan normal: el intervalo pertenece al día de la entrada.
 * - Corte de jornada (`corteMin`, minuto del día, sale del horario): una marcación sin tipo que llega
 *   después del corte siguiente a la entrada abierta no la cierra; abre una jornada nueva y la anterior
 *   queda "sin salida". Así una marca olvidada (p. ej. el regreso del almuerzo) no corre los pares del
 *   resto de la semana emparejando la salida de las 17:00 con la entrada de las 08:00 del día siguiente.
 *
 * Todo en minutos locales (ver tiempo.ts).
 */

const DIA = 24 * 60;

export type TipoMarca = "entrada" | "salida" | "desconocido";
export type Marca = { min: number; tipo: TipoMarca };
export type Intervalo = { ini: number; fin: number };
export type Suelta = { min: number; motivo: "sin_salida" | "sin_entrada" };

export type Emparejado = { intervalos: Intervalo[]; sueltas: Suelta[]; duplicadas: number[] };

export function emparejar(
  marcas: Marca[],
  opciones: { toleranciaDuplicadoMin?: number; turnoMaxHoras?: number; corteMin?: number | null } = {},
): Emparejado {
  const tol = opciones.toleranciaDuplicadoMin ?? 2;
  const maxTurno = (opciones.turnoMaxHoras ?? 16) * 60;
  const corte = opciones.corteMin ?? null;
  /** true si entre la entrada abierta y la marca hay un corte de jornada. */
  const pasaCorte = (desde: number, hasta: number) => {
    if (corte === null) return false;
    let c = Math.floor((desde - corte) / DIA) * DIA + corte;
    if (c <= desde) c += DIA;
    return c <= hasta;
  };
  const ordenadas = [...marcas].sort((a, b) => a.min - b.min);

  const limpias: Marca[] = [];
  const duplicadas: number[] = [];
  for (const m of ordenadas) {
    const prev = limpias[limpias.length - 1];
    if (prev && m.min - prev.min <= tol && (m.tipo === prev.tipo || m.tipo === "desconocido" || prev.tipo === "desconocido")) {
      duplicadas.push(m.min);
      continue;
    }
    limpias.push(m);
  }

  const intervalos: Intervalo[] = [];
  const sueltas: Suelta[] = [];
  let abierta: number | null = null;

  for (const m of limpias) {
    const esEntrada =
      m.tipo === "entrada" || (m.tipo === "desconocido" && (abierta === null || pasaCorte(abierta, m.min)));
    if (esEntrada) {
      if (abierta !== null) {
        // Entrada sobre entrada (tipo explícito, turno vencido o corte de jornada): la anterior queda sin salida.
        if (m.tipo === "entrada" || m.min - abierta > maxTurno || pasaCorte(abierta, m.min)) {
          sueltas.push({ min: abierta, motivo: "sin_salida" });
          abierta = m.min;
          continue;
        }
      }
      abierta = m.min;
      continue;
    }
    // Salida (explícita o desconocida con una entrada abierta).
    if (abierta === null) {
      sueltas.push({ min: m.min, motivo: "sin_entrada" });
      continue;
    }
    if (m.min - abierta > maxTurno) {
      sueltas.push({ min: abierta, motivo: "sin_salida" });
      if (m.tipo === "desconocido") {
        abierta = m.min; // Puede ser el inicio de otra jornada.
      } else {
        sueltas.push({ min: m.min, motivo: "sin_entrada" });
        abierta = null;
      }
      continue;
    }
    intervalos.push({ ini: abierta, fin: m.min });
    abierta = null;
  }
  if (abierta !== null) sueltas.push({ min: abierta, motivo: "sin_salida" });

  return { intervalos, sueltas: sueltas.sort((a, b) => a.min - b.min), duplicadas };
}
