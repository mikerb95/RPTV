"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { and, count, eq, gt, sql } from "drizzle-orm";
import { db, dbConfigured } from "@/db";
import { solicitudes, type NuevaSolicitud } from "@/db/schema/sitio";
import { POLITICA_DATOS_VERSION } from "@/lib/legal";
import { AREAS_EMPLEO, PRESUPUESTOS, TIPOS_PROYECTO } from "@/content/formularios";

/**
 * Formularios del sitio público: cotización (contacto) y hoja de vida (trabaja con nosotros).
 * Insertan en `solicitudes`, que el panel (Agente 4) lista y gestiona.
 * Los errores vuelven como códigos; el cliente los traduce con site.forms.errors.<código>.
 */

export type CampoError = "required" | "min" | "max" | "email" | "url" | "consent" | "option";
export type EstadoFormulario = {
  status: "idle" | "ok" | "error";
  /** Error general: "validacion" | "limite" | "servidor". */
  message?: "validacion" | "limite" | "servidor";
  errors?: Partial<Record<string, CampoError>>;
  /** Valores enviados, para no perder lo escrito si hay errores. */
  values?: Record<string, string>;
  /** Aumenta en cada envío: el formulario se vuelve a montar con los valores. */
  intento: number;
};

const texto = (min: number, max: number) =>
  z.string().trim().min(1, { error: "required" }).min(min, { error: "min" }).max(max, { error: "max" });
const opcional = (max: number) => z.string().trim().max(max, { error: "max" });

const base = {
  nombre: texto(2, 120),
  email: z.string().trim().min(1, { error: "required" }).pipe(z.email({ error: "email" })).pipe(z.string().max(160, { error: "max" })),
  telefono: opcional(40),
  acepta: z.literal("on", { error: "consent" }),
  idioma: z.enum(["es", "en"]).catch("es"),
};

const cotizacionSchema = z.object({
  ...base,
  empresa: opcional(120),
  tipoProyecto: z.enum(TIPOS_PROYECTO, { error: "option" }),
  fecha: opcional(20),
  presupuesto: z.enum(PRESUPUESTOS, { error: "option" }),
  mensaje: texto(10, 3000),
});

const hojaDeVidaSchema = z.object({
  ...base,
  area: z.enum(AREAS_EMPLEO, { error: "option" }),
  enlace: z
    .string()
    .trim()
    .min(1, { error: "required" })
    .pipe(z.url({ protocol: /^https?$/, error: "url" }))
    .pipe(z.string().max(500, { error: "max" })),
  mensaje: texto(10, 2000),
});

/*
 * Límite de envíos por IP: 5 cada 10 minutos. Se cuenta en la base (las solicitudes guardan una huella
 * de la IP), así vale para todas las instancias de Vercel y no solo para la que atiende la petición.
 * Si la base no responde, cae a un contador en memoria para no dejar el formulario sin freno.
 */
const VENTANA_MIN = 10;
const MAX_ENVIOS = 5;
const envios = new Map<string, number[]>();

function superaLimiteLocal(clave: string) {
  const ahora = Date.now();
  const recientes = (envios.get(clave) ?? []).filter((t) => ahora - t < VENTANA_MIN * 60_000);
  if (recientes.length >= MAX_ENVIOS) return true;
  recientes.push(ahora);
  envios.set(clave, recientes);
  if (envios.size > 5000) envios.clear();
  return false;
}

async function superaLimite(clave: string) {
  if (!dbConfigured) return superaLimiteLocal(clave);
  try {
    const [fila] = await db
      .select({ n: count() })
      .from(solicitudes)
      .where(and(eq(solicitudes.ipHash, clave), gt(solicitudes.createdAt, sql`now() - make_interval(mins => ${VENTANA_MIN})`)));
    return Number(fila?.n ?? 0) >= MAX_ENVIOS;
  } catch {
    return superaLimiteLocal(clave);
  }
}

async function huellaIp() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "desconocida";
  const sal = process.env.SOLICITUDES_SAL ?? "rptv-solicitudes";
  return createHash("sha256").update(`${sal}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * Bots: campo trampa lleno, o primer envío en menos de 2 segundos desde que se pintó el formulario.
 * La prueba de tiempo solo aplica al primer intento: al corregir errores el formulario se vuelve a montar y la marca se reinicia.
 */
function esBot(form: FormData, intentoPrevio: number) {
  const trampa = String(form.get("sitio_web") ?? "");
  const desde = Number(form.get("t") ?? 0);
  return trampa.length > 0 || (intentoPrevio === 0 && desde > 0 && Date.now() - desde < 2000);
}

function valores(form: FormData, campos: string[]) {
  return Object.fromEntries(campos.map((c) => [c, String(form.get(c) ?? "")]));
}

function erroresPorCampo(error: z.ZodError) {
  const out: Partial<Record<string, CampoError>> = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? "");
    if (campo && !out[campo]) out[campo] = issue.message as CampoError;
  }
  return out;
}

async function guardar(fila: Omit<NuevaSolicitud, "aceptaDatos" | "versionPolitica" | "ipHash">, ipHash: string) {
  if (!dbConfigured) throw new Error("Base de datos sin configurar");
  await db.insert(solicitudes).values({ ...fila, aceptaDatos: true, versionPolitica: POLITICA_DATOS_VERSION, ipHash });
}

const nulo = (v: string | undefined) => (v && v.length > 0 ? v : null);

/** Tipo de solicitud según el tipo de proyecto elegido en contacto. */
function tipoSolicitud(tipo: (typeof TIPOS_PROYECTO)[number]) {
  if (tipo === "agencia") return "agencia" as const;
  if (tipo === "academia") return "academia" as const;
  return "cotizacion" as const;
}

const CAMPOS_COTIZACION = ["nombre", "email", "telefono", "empresa", "tipoProyecto", "fecha", "presupuesto", "mensaje", "acepta"];
const CAMPOS_HOJA = ["nombre", "email", "telefono", "area", "enlace", "mensaje", "acepta"];

export async function enviarCotizacion(prev: EstadoFormulario, form: FormData): Promise<EstadoFormulario> {
  const intento = prev.intento + 1;
  if (esBot(form, prev.intento)) return { status: "ok", intento };
  const values = valores(form, CAMPOS_COTIZACION);
  const parsed = cotizacionSchema.safeParse({ ...values, idioma: form.get("idioma") });
  if (!parsed.success) return { status: "error", message: "validacion", errors: erroresPorCampo(parsed.error), values, intento };

  const ipHash = await huellaIp();
  if (await superaLimite(ipHash)) return { status: "error", message: "limite", values, intento };

  const d = parsed.data;
  try {
    await guardar(
      {
        tipo: tipoSolicitud(d.tipoProyecto),
        nombre: d.nombre,
        email: d.email.toLowerCase(),
        telefono: nulo(d.telefono),
        empresa: nulo(d.empresa),
        asunto: d.tipoProyecto,
        mensaje: d.mensaje,
        presupuesto: d.presupuesto,
        fechaTentativa: nulo(d.fecha),
        idioma: d.idioma,
      },
      ipHash,
    );
  } catch (e) {
    console.error("[sitio] No se pudo guardar la cotización", e instanceof Error ? e.message : e);
    return { status: "error", message: "servidor", values, intento };
  }
  return { status: "ok", intento };
}

export async function enviarHojaDeVida(prev: EstadoFormulario, form: FormData): Promise<EstadoFormulario> {
  const intento = prev.intento + 1;
  if (esBot(form, prev.intento)) return { status: "ok", intento };
  const values = valores(form, CAMPOS_HOJA);
  const parsed = hojaDeVidaSchema.safeParse({ ...values, idioma: form.get("idioma") });
  if (!parsed.success) return { status: "error", message: "validacion", errors: erroresPorCampo(parsed.error), values, intento };

  const ipHash = await huellaIp();
  if (await superaLimite(ipHash)) return { status: "error", message: "limite", values, intento };

  const d = parsed.data;
  try {
    await guardar(
      {
        tipo: "hoja_de_vida",
        nombre: d.nombre,
        email: d.email.toLowerCase(),
        telefono: nulo(d.telefono),
        asunto: d.area,
        mensaje: d.mensaje,
        enlace: d.enlace,
        idioma: d.idioma,
      },
      ipHash,
    );
  } catch (e) {
    console.error("[sitio] No se pudo guardar la hoja de vida", e instanceof Error ? e.message : e);
    return { status: "error", message: "servidor", values, intento };
  }
  return { status: "ok", intento };
}
