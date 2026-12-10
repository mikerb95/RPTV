import type { EmpleadoVista, MarcacionVista } from "@/components/panel/asistencia/tipos";
import type { Marcacion } from "@/db/schema/asistencia";
import type { EmpleadoConHorario } from "./datos";
import { horarioCalculo } from "./datos";

/** Convierte filas de la base en los tipos que usan las vistas. `conSalario` solo para gestión. */
export function empleadoAVista(e: EmpleadoConHorario, conSalario: boolean): EmpleadoVista {
  const h = horarioCalculo(e.horario);
  return {
    id: e.id,
    nombre: e.nombre,
    documento: e.documento,
    cargo: e.cargo,
    area: e.area,
    tipoContrato: e.tipoContrato,
    codigoReloj: e.codigoReloj,
    activo: e.activo,
    salarioBase: conSalario && e.salarioBase !== null ? Number(e.salarioBase) : null,
    horarioId: e.horarioId,
    email: e.email,
    fechaIngreso: e.fechaIngreso,
    autorizacion: e.autorizacionBiometricosEn !== null,
    horario: h && e.horario ? { ...h, id: e.horario.id, nombre: e.horario.nombre } : null,
  };
}

export function marcacionAVista(m: Marcacion): MarcacionVista {
  return { id: m.id, instante: m.instante.toISOString(), tipo: m.tipo, origen: m.origen, dispositivo: m.dispositivo, motivo: m.motivo, anulada: m.anulada };
}
