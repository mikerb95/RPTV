import { getLocale, getTranslations } from "next-intl/server";
import { Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { estadoTablero } from "@/lib/asistencia/tablero";
import { horaAMinutos, inicioDia, minutosAHora, sumarDias, type FechaISO } from "@/lib/asistencia/calculo/tiempo";
import { Encabezado, Indicador, Seccion, SinDatos } from "./ui";
import { TablaTablero, type FilaTablero } from "./TablaTablero";
import { AvisoApoyo } from "./AvisoApoyo";
import { fechaLarga, reloj } from "./formato";
import type { CalculoVista } from "./tipos";

export async function TableroDia({ fecha, ahoraMin, calculos, gestion }: { fecha: FechaISO; ahoraMin: number; calculos: CalculoVista[]; gestion: boolean }) {
  const t = await getTranslations("panel.asistencia");
  const locale = await getLocale();
  const filas: FilaTablero[] = calculos.map(({ empleado: e, dias }) => {
    // Un turno nocturno que empezó ayer sigue siendo "el de hoy" hasta 2 h después de su salida.
    const ayer = dias.find((x) => x.fecha === sumarDias(fecha, -1));
    const sigueAyer = e.horario?.cruzaMedianoche && ayer && ayer.entrada !== null && ahoraMin < inicioDia(fecha) + horaAMinutos(e.horario.horaSalida) + 120;
    const d = sigueAyer ? ayer : dias.find((x) => x.fecha === fecha)!;
    const estado = estadoTablero(d, e.horario, ahoraMin);
    return {
      id: e.id,
      nombre: e.nombre,
      area: e.area,
      turno: e.horario ? `${e.horario.horaEntrada} - ${e.horario.horaSalida}` : null,
      estado,
      entrada: reloj(d.entrada),
      salida: d.alertas.includes("sin_salida") ? "" : reloj(d.salida),
      // Presente: tiempo desde su entrada hasta ahora (sin descontar descansos).
      trabajado: estado === "presente" && d.entrada !== null ? d.minutosTrabajados + Math.max(0, ahoraMin - d.entrada) : d.minutosTrabajados,
      alertas: d.alertas,
    };
  });
  const orden = { sinLlegar: 0, incompleta: 1, presente: 2, pendiente: 3, novedad: 4, salio: 5, descanso: 6 };
  filas.sort((a, b) => orden[a.estado] - orden[b.estado] || a.nombre.localeCompare(b.nombre, "es"));
  const conTurno = filas.filter((f) => f.estado !== "descanso").length;
  const n = (e: FilaTablero["estado"][]) => filas.filter((f) => e.includes(f.estado)).length;
  const alertas = filas.filter((f) => f.alertas.some((a) => ["tardanza", "duplicada", "sin_entrada", "salida_temprana"].includes(a)) || f.estado === "incompleta").length;

  return (
    <>
      <Encabezado titulo={t("tablero.titulo")} texto={t("tablero.fechaHoy", { fecha: fechaLarga(fecha, locale), hora: minutosAHora(ahoraMin) })}>
        {gestion && (
          <Link href="/panel/asistencia/importar" className={buttonClass("secundario")}>
            {t("tablero.importar")}
          </Link>
        )}
        <Link href="/panel/asistencia/marcar" className={buttonClass("primario")}>
          {t("tablero.marcar")}
        </Link>
      </Encabezado>

      {filas.length === 0 ? (
        <SinDatos icono={Users} titulo={t("tablero.vacio")} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Indicador tono="disponible" etiqueta={t("tablero.kpi.presentes")} valor={n(["presente", "salio", "incompleta"])} detalle={t("tablero.kpi.deTotal", { n: conTurno })} />
            <Indicador tono="critico" etiqueta={t("tablero.kpi.sinLlegar")} valor={n(["sinLlegar"])} />
            <Indicador tono="uso" etiqueta={t("tablero.kpi.novedad")} valor={n(["novedad"])} />
            <Indicador tono="alerta" etiqueta={t("tablero.kpi.alertas")} valor={alertas} />
          </div>
          <Seccion titulo={t("tablero.tabla.titulo")} id="tablero-personas">
            <TablaTablero filas={filas} enlazar={gestion} />
          </Seccion>
        </>
      )}
      <AvisoApoyo />
    </>
  );
}
