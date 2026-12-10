"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { clsx } from "clsx";
import { LogIn, LogOut } from "lucide-react";
import type { RespuestaAccion } from "@/lib/asistencia/acciones";
import type { MarcacionVista } from "./tipos";
import { fechaHoraInstante, horaInstante } from "./formato";
import { Insignia } from "./ui";

type Marcar = () => Promise<RespuestaAccion<{ tipo: "entrada" | "salida"; instante: string }>>;

function formatoReloj(ms: number, locale: string) {
  return new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "America/Bogota" }).format(ms);
}

/** Marcación web. Muestra la hora del servidor (corrigiendo el desfase del reloj del dispositivo). */
export function RelojMarcar({ servidorMs, siguiente, ultimas, marcar }: { servidorMs: number; siguiente: "entrada" | "salida"; ultimas: MarcacionVista[]; marcar: Marcar }) {
  const t = useTranslations("panel.asistencia");
  const locale = useLocale();
  const desfase = useRef<number | null>(null);
  const [ahora, setAhora] = useState(servidorMs);
  const [tipo, setTipo] = useState(siguiente);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendiente, iniciar] = useTransition();
  const [lista, setLista] = useState(ultimas);

  useEffect(() => {
    desfase.current = servidorMs - Date.now();
    const id = setInterval(() => setAhora(Date.now() + (desfase.current ?? 0)), 1000);
    return () => clearInterval(id);
  }, [servidorMs]);

  function onMarcar() {
    setMensaje(null);
    iniciar(async () => {
      try {
        const r = await marcar();
        if (r.ok && r.datos) {
          const { tipo: hecho, instante } = r.datos;
          setMensaje({ ok: true, texto: t("marcar.exito", { tipo: t(`marcar.${hecho}`), hora: horaInstante(instante, locale) }) });
          setTipo(hecho === "entrada" ? "salida" : "entrada");
          setLista((l): MarcacionVista[] => [{ id: instante, instante, tipo: hecho, origen: "web" as const, dispositivo: "web", motivo: null, anulada: false }, ...l].slice(0, 6));
        } else if (!r.ok) setMensaje({ ok: false, texto: t(`errores.${r.error}` as "errores.inesperado") });
      } catch {
        setMensaje({ ok: false, texto: t("errores.inesperado") });
      }
    });
  }

  const Icono = tipo === "entrada" ? LogIn : LogOut;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div className="flex flex-col items-center rounded-lg border border-line bg-surface-raised px-6 py-10 text-center shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
        <p className="text-[13px] font-medium uppercase tracking-wide text-ink-muted">{t("marcar.horaServidor")}</p>
        <p className="mt-2 text-6xl font-semibold tabular-nums text-ink md:text-7xl">
          {formatoReloj(ahora, locale)}
        </p>
        <button
          type="button"
          onClick={onMarcar}
          disabled={pendiente}
          className={clsx(
            "mt-8 inline-flex min-h-14 items-center gap-3 rounded-md px-8 py-4 text-lg font-semibold transition-colors disabled:opacity-60",
            tipo === "entrada" ? "bg-accion text-on-accion hover:bg-accion-hover" : "border-2 border-ink bg-surface text-ink hover:bg-surface-sunken",
          )}
        >
          <Icono aria-hidden className="size-6" />
          {pendiente ? t("marcar.marcando") : tipo === "entrada" ? t("marcar.marcarEntrada") : t("marcar.marcarSalida")}
        </button>
        <p aria-live="assertive" role="status" className={clsx("mt-4 min-h-6 text-[15px] font-medium", mensaje?.ok ? "text-estado-disponible" : "text-estado-critico")}>
          {mensaje?.texto}
        </p>
        <p className="mt-2 max-w-sm text-[13px] text-ink-muted">{t("marcar.ayuda")}</p>
      </div>
      <section aria-labelledby="ultimas" className="rounded-lg border border-line bg-surface-raised p-4">
        <h2 id="ultimas" className="mb-3 text-base font-semibold text-ink">{t("marcar.ultimas")}</h2>
        {lista.length === 0 ? (
          <p className="text-[14px] text-ink-muted">{t("marcar.sinMarcas")}</p>
        ) : (
          <ul className="divide-y divide-line">
            {lista.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 py-2 text-[14px]">
                <span className="tabular-nums text-ink">{fechaHoraInstante(m.instante, locale)}</span>
                <span className="flex items-center gap-2">
                  <span className="text-[12px] text-ink-muted">{t(`marcar.origen.${m.origen}`)}</span>
                  <Insignia tono={m.tipo === "entrada" ? "disponible" : "inactivo"}>{m.tipo === "salida" ? t("marcar.salida") : t("marcar.entrada")}</Insignia>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
