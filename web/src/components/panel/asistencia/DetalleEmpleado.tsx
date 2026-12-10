import { getLocale, getTranslations } from "next-intl/server";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { totalizar, type JornadaCalculada } from "@/lib/asistencia/calculo/jornada";
import { Encabezado, Insignia, Seccion } from "./ui";
import { CalendarioMes } from "./CalendarioMes";
import { ResumenHoras } from "./ResumenHoras";
import { TablaMarcaciones } from "./TablaMarcaciones";
import { AvisoApoyo } from "./AvisoApoyo";
import { Dialogo } from "./Dialogo";
import { FormEmpleado } from "./FormEmpleado";
import { fechaLarga } from "./formato";
import type { EmpleadoVista, MarcacionVista } from "./tipos";

const mesMas = (mes: string, n: number) => {
  const [y, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};

export async function DetalleEmpleado({
  empleado,
  mes,
  dias,
  marcaciones,
  valores,
  gestion,
  horarios,
  hoy,
}: {
  empleado: EmpleadoVista;
  mes: string;
  dias: JornadaCalculada[];
  marcaciones: MarcacionVista[];
  valores: { total: number; salario: number } | null | undefined;
  gestion: boolean;
  horarios: { id: string; nombre: string }[];
  hoy: string;
}) {
  const t = await getTranslations("panel.asistencia");
  const locale = await getLocale();
  const nombreMes = fechaLarga(`${mes}-01`, locale, { month: "long", year: "numeric" });
  const enlaceMes = (m: string) => ({ pathname: "/panel/empleados/[id]" as const, params: { id: empleado.id }, query: { mes: m } });
  return (
    <>
      <Encabezado
        titulo={empleado.nombre}
        texto={[empleado.cargo, empleado.area, empleado.horario ? `${empleado.horario.nombre} (${empleado.horario.horaEntrada} - ${empleado.horario.horaSalida})` : null].filter(Boolean).join(" · ")}
        antes={
          gestion ? (
            <Link href="/panel/empleados" className="mb-1 inline-flex items-center gap-1 text-[14px] text-enlace hover:underline">
              <ChevronLeft aria-hidden className="size-4" /> {t("empleado.volver")}
            </Link>
          ) : null
        }
      >
        {!empleado.activo && <Insignia tono="inactivo">{t("empleados.tabla.activo")}: {t("comun.no")}</Insignia>}
        <Insignia tono={empleado.autorizacion ? "disponible" : "alerta"}>
          {t("empleados.tabla.autorizacion")}: {empleado.autorizacion ? t("comun.si") : t("comun.no")}
        </Insignia>
        {gestion && (
          <Dialogo boton={t("comun.editar")} titulo={t("empleados.form.tituloEditar")} variante="secundario">
            {(cerrar) => <FormEmpleado empleado={empleado} horarios={horarios} alGuardar={cerrar} />}
          </Dialogo>
        )}
      </Encabezado>

      <nav aria-label={t("empleado.mes")} className="mb-4 flex items-center gap-2">
        <Link href={enlaceMes(mesMas(mes, -1))} className={buttonClass("secundario")} aria-label={t("empleado.mesAnterior")}>
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
        <p className="min-w-44 text-center text-lg font-semibold capitalize text-ink" aria-live="polite">{nombreMes}</p>
        <Link href={enlaceMes(mesMas(mes, 1))} className={buttonClass("secundario")} aria-label={t("empleado.mesSiguiente")}>
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      </nav>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label={t("empleado.calendario", { mes: nombreMes })}>
          <CalendarioMes dias={dias} titulo={t("empleado.calendario", { mes: nombreMes })} />
        </section>
        <section aria-labelledby="resumen-mes">
          <h2 id="resumen-mes" className="mb-3 text-lg font-semibold text-ink">{t("empleado.resumen")}</h2>
          <ResumenHoras totales={totalizar(dias.filter((d) => d.fecha <= hoy))} valores={valores} />
        </section>
      </div>

      <Seccion titulo={t("empleado.marcaciones")} id="marcaciones-mes">
        <TablaMarcaciones empleadoId={empleado.id} marcaciones={marcaciones} gestion={gestion} hoy={hoy} />
      </Seccion>
      <AvisoApoyo />
    </>
  );
}
