"use server";

import { revalidatePath } from "next/cache";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import * as XLSX from "xlsx";
import { getTranslations } from "next-intl/server";
import { etiquetaAsunto, etiquetaPresupuesto } from "@/components/panel/solicitudes/etiquetas";
import { db, dbConfigured } from "@/db";
import { solicitudes } from "@/db/schema/sitio";
import { usuarios } from "@/db/schema/auth";
import { audit, requireUser } from "@/lib/auth/guard";
import { ROLES_SOLICITUDES } from "@/lib/auth/roles";
import { ESTADOS, LIMITE, leerFiltros, listarResponsables, listarSolicitudes } from "./_datos";

export type EstadoEdicion = {
  ok?: boolean;
  error?: "datos" | "servicio" | "noEncontrada";
  /** Lo enviado, para que un error no vacíe el formulario (sobre todo las notas). */
  valores?: { estado: string; asignadoA: string; notasInternas: string };
};

const esquema = z.object({
  id: z.uuid(),
  estado: z.enum(ESTADOS),
  asignadoA: z.string().max(64).optional(),
  notasInternas: z.string().max(5000).optional(),
});

/** Cambia estado, responsable y notas internas de una solicitud. Deja rastro en la bitácora. */
export async function actualizarSolicitud(_prev: EstadoEdicion, formData: FormData): Promise<EstadoEdicion> {
  const user = await requireUser({ roles: ROLES_SOLICITUDES });
  const datos = esquema.safeParse({
    id: formData.get("id"),
    estado: formData.get("estado"),
    asignadoA: formData.get("asignadoA") ?? undefined,
    notasInternas: formData.get("notasInternas") ?? undefined,
  });
  const valores = {
    estado: String(formData.get("estado") ?? ""),
    asignadoA: String(formData.get("asignadoA") ?? ""),
    notasInternas: String(formData.get("notasInternas") ?? "").slice(0, 5000),
  };
  if (!datos.success) return { error: "datos", valores };
  if (!dbConfigured) return { error: "servicio", valores };

  const { id, estado } = datos.data;
  const asignadoA = datos.data.asignadoA?.trim() || null;
  const notasInternas = datos.data.notasInternas?.trim() || null;

  try {
    const [antes] = await db
      .select({ estado: solicitudes.estado, asignadoA: solicitudes.asignadoA, notas: solicitudes.notasInternas })
      .from(solicitudes)
      .where(eq(solicitudes.id, id))
      .limit(1);
    if (!antes) return { error: "noEncontrada" };
    // Solo se valida un responsable nuevo: si se deja el que ya tenía (aunque su cuenta esté inactiva), se respeta.
    if (asignadoA && asignadoA !== antes.asignadoA) {
      const validos = await listarResponsables();
      if (!validos.some((r) => r.id === asignadoA)) return { error: "datos", valores };
    }

    await db.update(solicitudes).set({ estado, asignadoA, notasInternas, updatedAt: new Date() }).where(eq(solicitudes.id, id));

    const cambios: Record<string, { de: unknown; a: unknown }> = {};
    if (antes.estado !== estado) cambios.estado = { de: antes.estado, a: estado };
    if (antes.asignadoA !== asignadoA) cambios.asignadoA = { de: antes.asignadoA, a: asignadoA };
    if ((antes.notas ?? null) !== notasInternas) cambios.notas = { de: "(editadas)", a: "(editadas)" };
    if (Object.keys(cambios).length) await audit({ userId: user.id, accion: "solicitud.actualizar", entidad: "solicitud", entidadId: id, detalle: cambios });
  } catch (error) {
    console.error("[solicitudes] no se pudo actualizar:", error instanceof Error ? error.message : error);
    return { error: "servicio", valores };
  }

  revalidatePath("/[locale]/panel", "layout");
  return { ok: true };
}

export type ResultadoExportar = { ok: true; nombre: string; base64: string; filas: number } | { ok: false };

/**
 * Exporta a Excel las solicitudes con los filtros actuales. Contiene datos personales (Ley 1581 de 2012):
 * solo para roles autorizados y cada exportación queda en la bitácora. No incluye la huella de IP.
 */
export async function exportarSolicitudes(parametros: Record<string, string>): Promise<ResultadoExportar> {
  const user = await requireUser({ roles: ROLES_SOLICITUDES });
  const filtros = leerFiltros(parametros);
  const r = await listarSolicitudes(filtros, user.id);
  if (!r.ok) return { ok: false };

  let nombres = new Map<string, string>();
  try {
    const ids = [...new Set(r.filas.map((f) => f.asignadoA).filter(Boolean))] as string[];
    if (ids.length) {
      const us = await db.select({ id: usuarios.id, name: usuarios.name }).from(usuarios).where(inArray(usuarios.id, ids));
      nombres = new Map(us.map((u) => [u.id, u.name]));
    }
  } catch {
    // Sin nombres: se exporta el identificador.
  }

  const ts = await getTranslations("site.forms");
  const filas = r.filas.map((s) => ({
    Fecha: s.createdAt.toISOString().replace("T", " ").slice(0, 16),
    Tipo: s.tipo,
    Estado: s.estado,
    Nombre: s.nombre,
    Correo: s.email,
    "Teléfono": s.telefono ?? "",
    Empresa: s.empresa ?? "",
    Asunto: etiquetaAsunto(ts, s.tipo, s.asunto) ?? "",
    Mensaje: s.mensaje,
    Presupuesto: etiquetaPresupuesto(ts, s.presupuesto) ?? "",
    "Fecha tentativa": s.fechaTentativa ?? "",
    Enlace: s.enlace ?? "",
    Idioma: s.idioma,
    "Acepta datos": s.aceptaDatos ? "Sí" : "No",
    "Versión política": s.versionPolitica,
    Responsable: s.asignadoA ? (nombres.get(s.asignadoA) ?? s.asignadoA) : "",
    "Notas internas": s.notasInternas ?? "",
  }));

  const hoja = XLSX.utils.json_to_sheet(filas);
  hoja["!cols"] = [16, 12, 12, 24, 28, 16, 22, 28, 60, 14, 14, 30, 6, 10, 12, 20, 40].map((wch) => ({ wch }));
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, "Solicitudes");
  const base64 = XLSX.write(libro, { type: "base64", bookType: "xlsx" }) as string;

  await audit({ userId: user.id, accion: "solicitud.exportar", entidad: "solicitud", detalle: { filtros, filas: filas.length, tope: LIMITE } });
  const fecha = new Date().toISOString().slice(0, 10);
  return { ok: true, nombre: `solicitudes-rptv-${fecha}.xlsx`, base64, filas: filas.length };
}
