import type { Tono } from "@/components/panel/ui/Insignia";

export const TONO_ESTADO: Record<"nueva" | "en_gestion" | "respondida" | "descartada", Tono> = {
  nueva: "alerta",
  en_gestion: "uso",
  respondida: "disponible",
  descartada: "inactivo",
};

export type Filtros = { estado?: string; tipo?: string; q?: string; asignado?: string };

/** Filtros a query string sin claves vacías. */
export function aQuery(f: Filtros, extra: Record<string, string | undefined> = {}) {
  const q: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...f, ...extra })) if (v) q[k] = v;
  return q;
}
