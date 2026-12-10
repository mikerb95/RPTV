"use server";

import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { isAPIError } from "better-auth/api";
import { z } from "zod";
import { dbConfigured } from "@/db";
import { redirect } from "@/i18n/navigation";
import { audit, getUser } from "./guard";
import { getAuth } from "./server";

export type EstadoIngreso = { error?: "credenciales" | "bloqueado" | "servicio" | "datos"; email?: string };

const esquema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

/**
 * Acceso con correo y contraseña. El mensaje de error es el mismo exista o no la cuenta,
 * y el bloqueo por intentos también se aplica a correos que no existen.
 */
export async function ingresar(_prev: EstadoIngreso, formData: FormData): Promise<EstadoIngreso> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const datos = esquema.safeParse({ email, password: formData.get("password") });
  if (!datos.success) return { error: "datos", email };
  if (!dbConfigured) return { error: "servicio", email };

  try {
    await getAuth().api.signInEmail({ body: datos.data, headers: await headers() });
  } catch (error) {
    if (isAPIError(error)) {
      if (error.statusCode === 429) return { error: "bloqueado", email };
      if (error.statusCode >= 500) return { error: "servicio", email };
      return { error: "credenciales", email };
    }
    console.error("[auth] fallo al ingresar:", error instanceof Error ? error.message : error);
    return { error: "servicio", email };
  }

  const locale = await getLocale();
  return redirect({ href: "/panel", locale });
}

export async function salir() {
  const user = await getUser();
  try {
    await getAuth().api.signOut({ headers: await headers() });
    if (user) await audit({ userId: user.id, accion: "sesion.cierre", entidad: "usuario", entidadId: user.id });
  } catch (error) {
    console.error("[auth] fallo al salir:", error instanceof Error ? error.message : error);
  }
  const locale = await getLocale();
  redirect({ href: "/ingresar", locale });
}
