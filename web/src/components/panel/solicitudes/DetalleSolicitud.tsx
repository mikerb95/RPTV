"use client";

import { useActionState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { CircleCheck, ExternalLink, Mail, Phone } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Dialogo } from "@/components/panel/ui/Dialogo";
import { Insignia } from "@/components/panel/ui/Insignia";
import { Campo, controlClass } from "@/components/panel/ui/Campo";
import type { Solicitud } from "@/db/schema/sitio";
import { actualizarSolicitud, type EstadoEdicion } from "@/app/[locale]/panel/solicitudes/acciones";
import { TONO_ESTADO } from "./tonos";
import { etiquetaAsunto, etiquetaPresupuesto } from "./etiquetas";

const ESTADOS = ["nueva", "en_gestion", "respondida", "descartada"] as const;

function Dato({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 py-2 text-[14px]">
      <dt className="text-ink-muted">{etiqueta}</dt>
      <dd className="min-w-0 break-words text-ink">{children}</dd>
    </div>
  );
}

/** Detalle de una solicitud en panel lateral, con el formulario de gestión. Cerrar quita ?id= de la URL. */
export function DetalleSolicitud({
  solicitud: s,
  responsables,
  query,
}: {
  solicitud: Solicitud;
  responsables: { id: string; name: string }[];
  /** Filtros actuales, para volver a la bandeja tal como estaba. */
  query: Record<string, string>;
}) {
  const t = useTranslations("panel.solicitudes");
  const f = useFormatter();
  const ts = useTranslations("site.forms");
  const router = useRouter();
  const [estado, enviar, pendiente] = useActionState<EstadoEdicion, FormData>(actualizarSolicitud, {});

  const cerrar = () => router.replace({ pathname: "/panel/solicitudes", query }, { scroll: false });
  const responsableActual = s.asignadoA && !responsables.some((r) => r.id === s.asignadoA) ? s.asignadoA : null;
  // Tras un error se muestran los valores enviados; si no, los guardados.
  const v = estado.error ? estado.valores : undefined;
  const enlaceSeguro = s.enlace && /^https?:\/\//i.test(s.enlace) ? s.enlace : null;

  return (
    <Dialogo abierto onCerrar={cerrar} lateral titulo={s.nombre} descripcion={`${t(`tipos.${s.tipo}`)} · ${f.dateTime(s.createdAt, { dateStyle: "long", timeStyle: "short" })}`}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <Insignia tono={TONO_ESTADO[s.estado]}>{t(`estados.${s.estado}`)}</Insignia>
          <a href={`mailto:${s.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[13px] hover:border-line-strong">
            <Mail aria-hidden size={14} />
            {t("detalle.escribir")}
          </a>
          {s.telefono && (
            <a href={`tel:${s.telefono.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[13px] hover:border-line-strong">
              <Phone aria-hidden size={14} />
              {t("detalle.llamar")}
            </a>
          )}
        </div>

        <section aria-labelledby="det-mensaje">
          <h3 id="det-mensaje" className="mb-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
            {t("detalle.mensaje")}
          </h3>
          {s.asunto && <p className="mb-1 font-semibold">{etiquetaAsunto(ts, s.tipo, s.asunto)}</p>}
          <p className="whitespace-pre-line rounded-sm bg-surface-raised p-3 text-[15px] leading-relaxed">{s.mensaje}</p>
        </section>

        <section aria-labelledby="det-datos">
          <h3 id="det-datos" className="mb-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
            {t("detalle.datos")}
          </h3>
          <dl className="divide-y divide-line">
            <Dato etiqueta={t("detalle.correo")}>{s.email}</Dato>
            {s.telefono && <Dato etiqueta={t("detalle.telefono")}>{s.telefono}</Dato>}
            {s.empresa && <Dato etiqueta={t("detalle.empresa")}>{s.empresa}</Dato>}
            {s.presupuesto && <Dato etiqueta={t("detalle.presupuesto")}>{etiquetaPresupuesto(ts, s.presupuesto)}</Dato>}
            {s.fechaTentativa && <Dato etiqueta={t("detalle.fecha")}>{s.fechaTentativa}</Dato>}
            {s.enlace && !enlaceSeguro && <Dato etiqueta={t("detalle.enlace")}>{s.enlace}</Dato>}
            {enlaceSeguro && (
              <Dato etiqueta={t("detalle.enlace")}>
                <a href={enlaceSeguro} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-enlace underline underline-offset-4">
                  {enlaceSeguro.replace(/^https?:\/\//, "").slice(0, 48)}
                  <ExternalLink aria-hidden size={13} />
                </a>
              </Dato>
            )}
            <Dato etiqueta={t("detalle.idioma")}>{s.idioma.toUpperCase()}</Dato>
            <Dato etiqueta={t("detalle.autorizacion")}>{s.aceptaDatos ? t("detalle.autorizo", { version: s.versionPolitica }) : t("detalle.noAutorizo")}</Dato>
          </dl>
        </section>

        <section aria-labelledby="det-gestion" className="rounded-md border border-line p-4">
          <h3 id="det-gestion" className="mb-4 text-[15px] font-semibold">
            {t("detalle.gestion")}
          </h3>
          <form action={enviar} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={s.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="det-estado" etiqueta={t("detalle.estado")}>
                <select key={`e-${v?.estado}`} id="det-estado" name="estado" defaultValue={v?.estado ?? s.estado} className={controlClass}>
                  {ESTADOS.map((e) => (
                    <option key={e} value={e}>
                      {t(`estados.${e}`)}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo id="det-asignado" etiqueta={t("detalle.responsable")}>
                <select key={`a-${v?.asignadoA}`} id="det-asignado" name="asignadoA" defaultValue={v?.asignadoA ?? s.asignadoA ?? ""} className={controlClass}>
                  <option value="">{t("sinAsignar")}</option>
                  {responsableActual && (
                    <option value={responsableActual}>
                      {t("detalle.desconocido")}
                    </option>
                  )}
                  {responsables.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>
            <Campo id="det-notas" etiqueta={t("detalle.notas")} ayuda={t("detalle.notasAyuda")}>
              <textarea id="det-notas" name="notasInternas" rows={4} defaultValue={v?.notasInternas ?? s.notasInternas ?? ""} aria-describedby="det-notas-ayuda" className={controlClass} />
            </Campo>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={pendiente} className="h-10 rounded-xs bg-accion px-5 text-[14px] font-semibold text-on-accion hover:bg-accion-hover disabled:opacity-60">
                {pendiente ? t("detalle.guardando") : t("detalle.guardar")}
              </button>
              <p aria-live="polite" className="text-[13px]">
                {estado.ok && (
                  <span className="inline-flex items-center gap-1.5 text-estado-disponible">
                    <CircleCheck aria-hidden size={15} />
                    {t("detalle.guardado")}
                  </span>
                )}
                {estado.error && <span className="font-medium text-estado-critico">{t(`detalle.errores.${estado.error}`)}</span>}
              </p>
            </div>
          </form>
        </section>
      </div>
    </Dialogo>
  );
}
