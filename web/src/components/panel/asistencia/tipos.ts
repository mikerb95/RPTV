import type { HorarioCalculo, JornadaCalculada } from "@/lib/asistencia/calculo/jornada";

/** Lo mínimo que las vistas necesitan de un empleado (lo llenan la base o los datos demo). */
export type EmpleadoVista = {
  id: string;
  nombre: string;
  documento: string;
  cargo: string | null;
  area: string | null;
  tipoContrato: string;
  codigoReloj: string | null;
  activo: boolean;
  salarioBase: number | null;
  horarioId: string | null;
  email: string | null;
  fechaIngreso: string | null;
  autorizacion: boolean;
  horario: (HorarioCalculo & { id: string; nombre: string }) | null;
};

export type CalculoVista = { empleado: EmpleadoVista; dias: JornadaCalculada[] };

export type MarcacionVista = {
  id: string;
  instante: string;
  tipo: "entrada" | "salida" | "desconocido";
  origen: "reloj" | "web" | "manual";
  dispositivo: string | null;
  motivo: string | null;
  anulada: boolean;
};

export type NovedadVista = {
  id: string;
  empleadoId: string;
  nombre: string;
  tipo: string;
  desde: string;
  hasta: string;
  estado: "pendiente" | "aprobada" | "rechazada";
  soporte: string | null;
  observaciones: string | null;
};
