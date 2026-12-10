/* RUTA TEMPORAL DE DEMOSTRACIÓN (Agente 4). Se borra al terminar la verificación. Datos ficticios. */
import { setRequestLocale } from "next-intl/server";
import { PanelShell } from "@/components/panel/shell/PanelShell";
import { TableroInicio } from "@/components/panel/shell/TableroInicio";
import { EncabezadoPanel } from "@/components/panel/ui/EncabezadoPanel";
import { Migas } from "@/components/panel/ui/Migas";
import { BandejaSolicitudes } from "@/components/panel/solicitudes/BandejaSolicitudes";
import { PestanasEstado } from "@/components/panel/solicitudes/PestanasEstado";
import { FiltrosBandeja } from "@/components/panel/solicitudes/FiltrosBandeja";
import { BotonExportar } from "@/components/panel/solicitudes/BotonExportar";
import { DetalleSolicitud } from "@/components/panel/solicitudes/DetalleSolicitud";
import { UsuariosAdmin } from "../../panel/configuracion/_componentes/UsuariosAdmin";
import { Bitacora } from "../../panel/configuracion/_componentes/Bitacora";
import { DatosEmpresa } from "../../panel/configuracion/_componentes/DatosEmpresa";
import { menuPara } from "@/lib/auth/roles";
import type { Solicitud } from "@/db/schema/sitio";

export const metadata = { robots: { index: false } };

const ahora = Date.now();
const h = (n: number) => new Date(ahora - n * 3600_000);
const base = { telefono: null, empresa: null, presupuesto: null, fechaTentativa: null, enlace: null, idioma: "es", aceptaDatos: true, versionPolitica: "2026-12", ipHash: null, notasInternas: null, asignadoA: null };
const sol: Solicitud[] = [
  { ...base, id: "00000000-0000-4000-8000-000000000001", tipo: "cotizacion", estado: "nueva", nombre: "Persona Demo Uno", email: "demo1@ejemplo.com", empresa: "Empresa Demo", asunto: "Transmisión en vivo", mensaje: "Mensaje de prueba para la demostración del panel.", presupuesto: "Por definir", createdAt: h(2), updatedAt: h(2) },
  { ...base, id: "00000000-0000-4000-8000-000000000002", tipo: "hoja_de_vida", estado: "en_gestion", nombre: "Persona Demo Dos", email: "demo2@ejemplo.com", asunto: "Editor", mensaje: "Texto de ejemplo.", asignadoA: "u1", createdAt: h(20), updatedAt: h(5) },
  { ...base, id: "00000000-0000-4000-8000-000000000003", tipo: "agencia", estado: "respondida", nombre: "Persona Demo Tres", email: "demo3@ejemplo.com", asunto: null, mensaje: "Consulta de ejemplo sobre la agencia.", idioma: "en", createdAt: h(50), updatedAt: h(40) },
  { ...base, id: "00000000-0000-4000-8000-000000000004", tipo: "academia", estado: "descartada", nombre: "Persona Demo Cuatro", email: "demo4@ejemplo.com", asunto: "Curso", mensaje: "Ejemplo.", createdAt: h(90), updatedAt: h(80) },
];
const usuarios = [
  { id: "u1", name: "Admin Demo", email: "admin@ejemplo.com", rol: "admin" as const, activo: true, empleadoId: null, ultimoAcceso: h(1), createdAt: h(500) },
  { id: "u2", name: "Talento Demo", email: "th@ejemplo.com", rol: "talento_humano" as const, activo: true, empleadoId: "e1", ultimoAcceso: null, createdAt: h(400) },
  { id: "u3", name: "Producción Demo", email: "prod@ejemplo.com", rol: "produccion" as const, activo: false, empleadoId: null, ultimoAcceso: h(300), createdAt: h(300) },
];

export default async function Demo({ params, searchParams }: PageProps<"/[locale]/ingresar">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const vista = typeof sp.vista === "string" ? sp.vista : "inicio";
  const rol = vista === "empleado" ? "empleado" : "admin";
  let c: React.ReactNode;
  if (vista === "solicitudes" || vista === "detalle") {
    c = (
      <>
        <EncabezadoPanel titulo="Solicitudes" texto="Demo" migas={<Migas items={[{ label: "Inicio", href: "/panel" }, { label: "Solicitudes" }]} />}>
          <BotonExportar filtros={{}} />
        </EncabezadoPanel>
        <PestanasEstado filtros={{}} conteos={{ nueva: 1, en_gestion: 1, respondida: 1, descartada: 1 }} />
        <FiltrosBandeja filtros={{}} />
        <BandejaSolicitudes filas={sol} filtros={{}} nombres={{ u1: "Admin Demo" }} />
        {vista === "detalle" && <DetalleSolicitud solicitud={{ ...sol[0], telefono: "+57 300 000 0000" }} responsables={[{ id: "u1", name: "Admin Demo" }]} query={{}} />}
      </>
    );
  } else if (vista === "usuarios") {
    c = <UsuariosAdmin usuarios={usuarios} yoId="u1" empleados={[]} />;
  } else if (vista === "bitacora") {
    c = <Bitacora filas={[{ id: "b1", createdAt: h(1), accion: "solicitud.actualizar", entidad: "solicitud", entidadId: sol[1].id, detalle: { estado: { de: "nueva", a: "en_gestion" } }, userId: "u1", nombre: "Admin Demo" }, { id: "b2", createdAt: h(3), accion: "sesion.inicio", entidad: "usuario", entidadId: "u1", detalle: null, userId: "u1", nombre: "Admin Demo" }]} entidades={["solicitud", "usuario"]} usuarios={usuarios} filtros={{}} limite={300} />;
  } else if (vista === "empresa") {
    c = <DatosEmpresa />;
  } else {
    c = <TableroInicio datos={{ nombre: "Admin Demo", verSolicitudes: rol === "admin", verAsistencia: rol === "admin", nuevas: 1, presentes: null, activos: null, alertas: null, ultimas: sol, accesos: menuPara(rol).filter((e) => e.href !== "/panel") }} />;
  }
  return (
    <PanelShell usuario={{ name: "Admin Demo", email: "admin@ejemplo.com", rol }} entradas={menuPara(rol)} colapsadoInicial={sp.menu === "colapsado"}>
      {c}
    </PanelShell>
  );
}
