import { tramos, esDiaFestivo } from "./clasificar";
import { emparejar, type Intervalo, type Marca } from "./emparejar";
import { resolverParametros, type Parametros, type VigenciaParametro } from "./parametros";
import { conjuntoFestivos } from "./festivos";
import { diaSemana, fechaDeMinutos, horaAMinutos, inicioDia, lunesDeSemana, minutosLocales, rangoFechas, sumarDias, type FechaISO } from "./tiempo";

/**
 * Motor de jornadas. Puro: recibe marcaciones, horario, novedades y parámetros; devuelve los minutos por
 * categoría de cada día. Información de apoyo, no liquidación de nómina.
 */

export type HorarioCalculo = {
  horaEntrada: string;
  horaSalida: string;
  cruzaMedianoche: boolean;
  diasSemana: number[];
  minutosDescanso: number;
  toleranciaMinutos: number;
};

export type NovedadCalculo = { desde: FechaISO; hasta: FechaISO; tipo: string; estado?: string };

export type EstadoJornada = "completa" | "incompleta" | "ausente" | "novedad" | "descanso" | "festivo";

export type Alerta =
  | "sin_salida"
  | "sin_entrada"
  | "duplicada"
  | "ausencia"
  | "tardanza"
  | "salida_temprana"
  | "extras_sobre_limite"
  | "trabajo_en_novedad"
  | "descanso_descontado"
  | "ajuste_semanal";

export type Buckets = {
  ordinariosDiurnos: number;
  ordinariosNocturnos: number;
  extrasDiurnas: number;
  extrasNocturnas: number;
  dominicalesDiurnos: number;
  dominicalesNocturnos: number;
  extrasDominicalesDiurnas: number;
  extrasDominicalesNocturnas: number;
};

export type JornadaCalculada = Buckets & {
  fecha: FechaISO;
  estado: EstadoJornada;
  /** Minutos locales de la primera entrada y la última salida (null si no hay). */
  entrada: number | null;
  salida: number | null;
  minutosTrabajados: number;
  tardanza: number;
  salidaTemprana: number;
  alertas: Alerta[];
  novedad: string | null;
  festivo: boolean;
  laboral: boolean;
};

export const BUCKETS: (keyof Buckets)[] = [
  "ordinariosDiurnos",
  "ordinariosNocturnos",
  "extrasDiurnas",
  "extrasNocturnas",
  "dominicalesDiurnos",
  "dominicalesNocturnos",
  "extrasDominicalesDiurnas",
  "extrasDominicalesNocturnas",
];

export const bucketsVacios = (): Buckets => ({
  ordinariosDiurnos: 0,
  ordinariosNocturnos: 0,
  extrasDiurnas: 0,
  extrasNocturnas: 0,
  dominicalesDiurnos: 0,
  dominicalesNocturnos: 0,
  extrasDominicalesDiurnas: 0,
  extrasDominicalesNocturnas: 0,
});

function bucket(extra: boolean, festivo: boolean, nocturno: boolean): keyof Buckets {
  if (festivo) {
    if (extra) return nocturno ? "extrasDominicalesNocturnas" : "extrasDominicalesDiurnas";
    return nocturno ? "dominicalesNocturnos" : "dominicalesDiurnos";
  }
  if (extra) return nocturno ? "extrasNocturnas" : "extrasDiurnas";
  return nocturno ? "ordinariosNocturnos" : "ordinariosDiurnos";
}

/** Duración programada del turno en minutos (con cruce de medianoche). */
export function duracionTurno(h: HorarioCalculo): number {
  const ini = horaAMinutos(h.horaEntrada);
  let fin = horaAMinutos(h.horaSalida);
  if (h.cruzaMedianoche || fin <= ini) fin += 24 * 60;
  return fin - ini;
}

/**
 * Minuto del día en que termina una jornada y empieza la siguiente, para emparejar marcaciones sin tipo.
 * Va antes de la hora de entrada: hasta 3 h antes, o la mitad del descanso entre turnos si es más corto.
 * 08:00 a 17:00 da 05:00; 22:00 a 06:00 da 19:00. Sin horario no hay corte.
 */
export function corteJornada(h: HorarioCalculo | null): number | null {
  if (!h) return null;
  const descansoEntreTurnos = 24 * 60 - duracionTurno(h);
  const antes = Math.min(180, Math.floor(descansoEntreTurnos / 2));
  return (((horaAMinutos(h.horaEntrada) - antes) % (24 * 60)) + 24 * 60) % (24 * 60);
}

/** Alertas que solo informan (el motor ya las resolvió) y no cuentan como inconsistencias. */
export const ALERTAS_INFORMATIVAS: Alerta[] = ["descanso_descontado", "ajuste_semanal", "duplicada"];

export function tieneInconsistencias(d: JornadaCalculada): boolean {
  return d.alertas.some((a) => !ALERTAS_INFORMATIVAS.includes(a));
}

/** Minutos ordinarios del día antes de empezar a contar extras. */
export function limiteOrdinarioDiario(horario: HorarioCalculo | null, p: Parametros): number {
  const maxDiario = p.jornadaDiariaMaxHoras * 60;
  if (!horario) return Math.min(Math.round((p.jornadaSemanalHoras * 60) / 5), maxDiario);
  return Math.min(Math.max(duracionTurno(horario) - horario.minutosDescanso, 0), maxDiario);
}

/**
 * Si la persona marcó solo entrada y salida en una jornada larga, se descuenta el descanso del horario
 * en la mitad del intervalo (cuando marca la salida y regreso de almuerzo, el hueco ya es real).
 */
export function descontarDescanso(intervalos: Intervalo[], minutosDescanso: number): { intervalos: Intervalo[]; descontado: boolean } {
  if (intervalos.length !== 1 || minutosDescanso <= 0) return { intervalos, descontado: false };
  const [iv] = intervalos;
  if (iv.fin - iv.ini < 6 * 60) return { intervalos, descontado: false };
  const medio = iv.ini + Math.floor((iv.fin - iv.ini - minutosDescanso) / 2);
  return {
    intervalos: [
      { ini: iv.ini, fin: medio },
      { ini: medio + minutosDescanso, fin: iv.fin },
    ],
    descontado: true,
  };
}

export type EntradaDia = {
  fecha: FechaISO;
  horario: HorarioCalculo | null;
  intervalos: Intervalo[];
  sueltas: { min: number; motivo: "sin_salida" | "sin_entrada" }[];
  duplicadas: number;
  novedad: string | null;
  festivos: Set<FechaISO>;
  params: (f: FechaISO) => Parametros;
};

export function calcularDia(e: EntradaDia): JornadaCalculada {
  const p = e.params(e.fecha);
  const festivo = esDiaFestivo(e.fecha, e.festivos);
  const laboral = Boolean(e.horario && e.horario.diasSemana.includes(diaSemana(e.fecha)) && !e.festivos.has(e.fecha));
  const alertas: Alerta[] = [];
  const b = bucketsVacios();

  for (const s of e.sueltas) if (!alertas.includes(s.motivo)) alertas.push(s.motivo);
  if (e.duplicadas > 0) alertas.push("duplicada");

  const intervalos = [...e.intervalos].sort((x, y) => x.ini - y.ini);
  const marcasDia = [...intervalos.flatMap((i) => [i.ini, i.fin]), ...e.sueltas.map((s) => s.min)];
  const entradas = [...intervalos.map((i) => i.ini), ...e.sueltas.filter((s) => s.motivo === "sin_salida").map((s) => s.min)];
  const entrada = entradas.length ? Math.min(...entradas) : null;
  const salidas = [...intervalos.map((i) => i.fin), ...e.sueltas.filter((s) => s.motivo === "sin_entrada").map((s) => s.min)];
  const salida = salidas.length ? Math.max(...salidas) : null;

  const base = {
    fecha: e.fecha,
    entrada,
    salida,
    novedad: e.novedad,
    festivo,
    laboral,
  };

  if (marcasDia.length === 0) {
    let estado: EstadoJornada = "descanso";
    if (e.novedad) estado = "novedad";
    else if (e.festivos.has(e.fecha)) estado = "festivo";
    else if (laboral) {
      estado = "ausente";
      alertas.push("ausencia");
    }
    return { ...base, ...b, estado, minutosTrabajados: 0, tardanza: 0, salidaTemprana: 0, alertas };
  }

  const { intervalos: netos, descontado } = descontarDescanso(intervalos, e.horario?.minutosDescanso ?? 0);
  if (descontado) alertas.push("descanso_descontado");

  const limite = limiteOrdinarioDiario(e.horario, p);
  let acumulado = 0;
  for (const iv of netos) {
    for (const t of tramos(iv, e.festivos, e.params)) {
      let ini = t.ini;
      while (ini < t.fin) {
        const extra = acumulado >= limite;
        const hasta = extra ? t.fin : Math.min(t.fin, ini + (limite - acumulado));
        const k = bucket(extra, t.festivo, t.nocturno);
        b[k] += hasta - ini;
        acumulado += hasta - ini;
        ini = hasta;
      }
    }
  }

  let tardanza = 0;
  let salidaTemprana = 0;
  if (laboral && e.horario) {
    const iniProg = inicioDia(e.fecha) + horaAMinutos(e.horario.horaEntrada);
    const finProg = iniProg + duracionTurno(e.horario);
    const tol = e.horario.toleranciaMinutos;
    if (entrada !== null && entrada - iniProg > tol) {
      tardanza = entrada - iniProg;
      alertas.push("tardanza");
    }
    const ultimaSalida = intervalos.length ? intervalos[intervalos.length - 1].fin : null;
    if (ultimaSalida !== null && finProg - ultimaSalida > tol) {
      salidaTemprana = finProg - ultimaSalida;
      alertas.push("salida_temprana");
    }
  }

  const extras = b.extrasDiurnas + b.extrasNocturnas + b.extrasDominicalesDiurnas + b.extrasDominicalesNocturnas;
  if (extras > p.extrasDiariasMaxHoras * 60) alertas.push("extras_sobre_limite");
  if (e.novedad) alertas.push("trabajo_en_novedad");

  const incompleta = e.sueltas.length > 0;
  return {
    ...base,
    ...b,
    estado: incompleta ? "incompleta" : "completa",
    minutosTrabajados: acumulado,
    tardanza,
    salidaTemprana,
    alertas,
  };
}

/**
 * Ajuste semanal: si la suma de minutos ordinarios de la semana (lunes a domingo) supera la jornada
 * máxima semanal vigente, el exceso pasa a horas extras, empezando por el último día trabajado.
 */
export function ajusteSemanal(dias: JornadaCalculada[], params: (f: FechaISO) => Parametros): JornadaCalculada[] {
  const porSemana = new Map<FechaISO, JornadaCalculada[]>();
  for (const d of dias) {
    const k = lunesDeSemana(d.fecha);
    const arr = porSemana.get(k) ?? [];
    arr.push(d);
    porSemana.set(k, arr);
  }
  const pares: [keyof Buckets, keyof Buckets][] = [
    ["ordinariosDiurnos", "extrasDiurnas"],
    ["ordinariosNocturnos", "extrasNocturnas"],
    ["dominicalesDiurnos", "extrasDominicalesDiurnas"],
    ["dominicalesNocturnos", "extrasDominicalesNocturnas"],
  ];
  for (const [lunes, semana] of porSemana) {
    const limite = params(lunes).jornadaSemanalHoras * 60;
    const ordinarios = semana.reduce((s, d) => s + pares.reduce((x, [o]) => x + d[o], 0), 0);
    let exceso = ordinarios - limite;
    const orden = [...semana].sort((a, b) => b.fecha.localeCompare(a.fecha));
    for (const d of orden) {
      if (exceso <= 0) break;
      let movido = false;
      for (const [o, x] of pares) {
        const m = Math.min(d[o], exceso);
        if (m > 0) {
          d[o] -= m;
          d[x] += m;
          exceso -= m;
          movido = true;
        }
      }
      if (movido && !d.alertas.includes("ajuste_semanal")) d.alertas.push("ajuste_semanal");
    }
  }
  return dias;
}

export type MarcaInstante = { instante: Date; tipo: Marca["tipo"] };

export type EntradaPeriodo = {
  desde: FechaISO;
  hasta: FechaISO;
  marcaciones: MarcaInstante[];
  horario: HorarioCalculo | null;
  novedades?: NovedadCalculo[];
  festivosAjustes?: { adicionales?: FechaISO[]; excluidos?: FechaISO[] };
  parametros?: VigenciaParametro[];
};

/**
 * Calcula las jornadas de un empleado entre dos fechas (ambas incluidas). Internamente amplía el rango a
 * semanas completas para el ajuste semanal y toma las marcaciones del día anterior para turnos nocturnos.
 */
export function calcularPeriodo(e: EntradaPeriodo): JornadaCalculada[] {
  const params = resolverParametros(e.parametros);
  const desdeAmp = lunesDeSemana(e.desde);
  const hastaAmp = sumarDias(lunesDeSemana(e.hasta), 6);
  const anios = [];
  for (let a = Number(desdeAmp.slice(0, 4)); a <= Number(hastaAmp.slice(0, 4)); a++) anios.push(a);
  const festivos = conjuntoFestivos(anios, e.festivosAjustes);

  const p0 = params(e.hasta);
  const marcas: Marca[] = e.marcaciones.map((m) => ({
    min: minutosLocales(m.instante),
    tipo: m.tipo,
  }));
  const { intervalos, sueltas, duplicadas } = emparejar(marcas, {
    toleranciaDuplicadoMin: p0.toleranciaDuplicadoMin,
    turnoMaxHoras: p0.turnoMaxHoras,
    corteMin: corteJornada(e.horario),
  });

  const porDia = new Map<FechaISO, { intervalos: Intervalo[]; sueltas: EntradaDia["sueltas"]; duplicadas: number }>();
  const get = (f: FechaISO) => {
    let v = porDia.get(f);
    if (!v) {
      v = { intervalos: [], sueltas: [], duplicadas: 0 };
      porDia.set(f, v);
    }
    return v;
  };
  for (const iv of intervalos) get(fechaDeMinutos(iv.ini)).intervalos.push(iv);
  for (const s of sueltas) get(fechaDeMinutos(s.min)).sueltas.push(s);
  for (const d of duplicadas) get(fechaDeMinutos(d)).duplicadas++;

  const novedadDe = (f: FechaISO) =>
    (e.novedades ?? []).find((n) => n.desde <= f && f <= n.hasta && (n.estado ?? "aprobada") === "aprobada")?.tipo ?? null;

  const dias = rangoFechas(desdeAmp, hastaAmp).map((fecha) => {
    const d = porDia.get(fecha);
    return calcularDia({
      fecha,
      horario: e.horario,
      intervalos: d?.intervalos ?? [],
      sueltas: d?.sueltas ?? [],
      duplicadas: d?.duplicadas ?? 0,
      novedad: novedadDe(fecha),
      festivos,
      params,
    });
  });
  return ajusteSemanal(dias, params).filter((d) => d.fecha >= e.desde && d.fecha <= e.hasta);
}

/** Suma de un periodo. */
export function totalizar(dias: JornadaCalculada[]) {
  const t = { ...bucketsVacios(), minutosTrabajados: 0, tardanza: 0, salidaTemprana: 0, ausencias: 0, incompletas: 0, diasTrabajados: 0 };
  for (const d of dias) {
    for (const k of BUCKETS) t[k] += d[k];
    t.minutosTrabajados += d.minutosTrabajados;
    t.tardanza += d.tardanza;
    t.salidaTemprana += d.salidaTemprana;
    if (d.estado === "ausente") t.ausencias++;
    if (d.estado === "incompleta") t.incompletas++;
    if (d.minutosTrabajados > 0) t.diasTrabajados++;
  }
  return t;
}
export type Totales = ReturnType<typeof totalizar>;
