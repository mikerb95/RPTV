/* TEMPORAL (Agente 3): vista de demostración con datos ficticios para capturas. Se borra al terminar. */
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { generarDemo, jornadasDemo, HORARIOS_DEMO } from "@/lib/asistencia/seed";
import { minutosLocales, sumarDias } from "@/lib/asistencia/calculo/tiempo";
import { resolverParametros } from "@/lib/asistencia/calculo/parametros";
import { valorarPeriodo } from "@/lib/asistencia/calculo/valores";
import { hoyBogota } from "@/lib/asistencia/datos";
import { TableroDia } from "@/components/panel/asistencia/TableroDia";
import { Importador } from "@/components/panel/asistencia/Importador";
import { RelojMarcar } from "@/components/panel/asistencia/RelojMarcar";
import { ListaEmpleados } from "@/components/panel/asistencia/ListaEmpleados";
import { Horarios } from "@/components/panel/asistencia/Horarios";
import { DetalleEmpleado } from "@/components/panel/asistencia/DetalleEmpleado";
import { FormNovedad, TablaNovedades } from "@/components/panel/asistencia/Novedades";
import { Reporte } from "@/components/panel/asistencia/Reporte";
import { Encabezado, Seccion } from "@/components/panel/asistencia/ui";
import type { EmpleadoVista } from "@/components/panel/asistencia/tipos";
import { confirmarImportacion, marcarWeb } from "@/lib/asistencia/acciones";

export default async function Demo({ params }: { params: Promise<{ locale: string; vista: string }> }) {
  const { locale, vista } = await params;
  setRequestLocale(locale);
  const hoy = hoyBogota();
  const ahoraMin = minutosLocales(new Date(`${hoy}T15:12:00Z`));
  const demo = generarDemo(hoy, 45, 10 * 60 + 12);
  const vistaEmp = (e: (typeof demo.empleados)[number]): EmpleadoVista => {
    const h = HORARIOS_DEMO.find((x) => x.id === e.horarioId) ?? null;
    return { ...e, cargo: e.cargo, email: null, fechaIngreso: null, autorizacion: e.id !== demo.empleados[7].id, horario: h };
  };
  const contenido = await (async () => {
    switch (vista) {
      case "tablero":
        return <TableroDia fecha={hoy} ahoraMin={ahoraMin} gestion calculos={jornadasDemo(demo, sumarDias(hoy, -1), hoy).map((c) => ({ empleado: vistaEmp(c.empleado), dias: c.dias }))} />;
      case "importar":
        return (
          <>
            <Encabezado titulo="Importar marcaciones" />
            <Importador fichas={demo.empleados.slice(0, 6).map((e) => ({ id: e.id, nombre: e.nombre, documento: e.documento, codigoReloj: e.codigoReloj }))} confirmar={confirmarImportacion} />
          </>
        );
      case "marcar":
        return (
          <>
            <Encabezado titulo="Marcar" />
            <RelojMarcar servidorMs={Date.parse(`${hoy}T13:05:00Z`)} siguiente="salida" marcar={marcarWeb} ultimas={demo.marcaciones.filter((m) => m.empleadoId === demo.empleados[2].id).slice(-5).reverse().map((m, i) => ({ id: String(i), instante: m.instante.toISOString(), tipo: m.tipo, origen: "reloj", dispositivo: m.dispositivo, motivo: null, anulada: false }))} />
          </>
        );
      case "empleados":
        return (
          <>
            <Encabezado titulo="Empleados" />
            <ListaEmpleados empleados={demo.empleados.map(vistaEmp)} />
            <Seccion titulo="Horarios" id="h">
              <Horarios gestion horarios={HORARIOS_DEMO} />
            </Seccion>
          </>
        );
      case "empleado": {
        const e = demo.empleados[1];
        const mes = hoy.slice(0, 7);
        const dias = jornadasDemo(demo, `${mes}-01`, sumarDias(`${mes}-01`, 30)).find((c) => c.empleado.id === e.id)!.dias.filter((d) => d.fecha.startsWith(mes));
        const marcas = demo.marcaciones.filter((m) => m.empleadoId === e.id && m.instante.toISOString().slice(0, 7) === mes);
        return (
          <DetalleEmpleado
            empleado={vistaEmp(e)}
            mes={mes}
            dias={dias}
            hoy={hoy}
            gestion
            horarios={HORARIOS_DEMO}
            valores={{ total: valorarPeriodo(dias.filter((d) => d.fecha <= hoy), e.salarioBase!, resolverParametros()).total, salario: e.salarioBase! }}
            marcaciones={marcas.map((m, i) => ({ id: String(i), instante: m.instante.toISOString(), tipo: m.tipo, origen: i === 3 ? "manual" : "reloj", dispositivo: m.dispositivo, motivo: i === 3 ? "Olvidó marcar al llegar del rodaje" : null, anulada: i === 5 }))}
          />
        );
      }
      case "novedades":
        return (
          <>
            <Encabezado titulo="Novedades" />
            <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
              <TablaNovedades gestion novedades={demo.novedades.map((n) => ({ ...n, nombre: demo.empleados.find((e) => e.id === n.empleadoId)!.nombre, observaciones: null }))} />
              <div className="rounded-md border border-line bg-surface-raised p-4">
                <FormNovedad empleados={demo.empleados} hoy={hoy} />
              </div>
            </div>
          </>
        );
      case "reportes": {
        const desde = `${hoy.slice(0, 8)}01`;
        const calc = jornadasDemo(demo, desde, hoy);
        const params = resolverParametros();
        return (
          <Reporte
            desde={desde}
            hasta={hoy}
            area={null}
            areas={["Administración", "Posproducción", "Producción", "Técnica"]}
            calculos={calc.map((c) => ({ empleado: vistaEmp(c.empleado), dias: c.dias }))}
            valores={Object.fromEntries(calc.map((c) => [c.empleado.id, valorarPeriodo(c.dias, c.empleado.salarioBase!, params).total]))}
            ajustesParametros={[]}
            festivosAjustes={[]}
            gestion
            urlExcel="#"
          />
        );
      }
      default:
        notFound();
    }
  })();
  return <main id="contenido" className="mx-auto max-w-[1280px] px-4 py-8 md:px-8">{contenido}</main>;
}
