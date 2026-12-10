"use client";

import { useLocale, useTranslations } from "next-intl";
import { clsx } from "clsx";
import { Plus } from "lucide-react";
import { agregarMarcacionManual, anularMarcacion } from "@/lib/asistencia/acciones";
import { Dialogo } from "./Dialogo";
import { FormAccion } from "./FormAccion";
import { Insignia, MarcoTabla, ayuda, campo, etiqueta, td, th } from "./ui";
import { fechaHoraInstante, horaInstante } from "./formato";
import type { MarcacionVista } from "./tipos";

export function TablaMarcaciones({ empleadoId, marcaciones, gestion, hoy }: { empleadoId: string; marcaciones: MarcacionVista[]; gestion: boolean; hoy: string }) {
  const t = useTranslations("panel.asistencia");
  const locale = useLocale();
  return (
    <div>
      {gestion && (
        <div className="mb-3">
          <Dialogo boton={<><Plus aria-hidden className="size-4" /> {t("empleado.agregar")}</>} titulo={t("empleado.agregar")} variante="secundario" claseBoton="px-3 py-1.5">
            {(cerrar) => (
              <FormAccion accion={agregarMarcacionManual} boton={t("comun.guardar")} alGuardar={cerrar}>
                <input type="hidden" name="empleadoId" value={empleadoId} />
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="aj-fecha" className={etiqueta}>{t("comun.fecha")}</label>
                    <input id="aj-fecha" name="fecha" type="date" required max={hoy} defaultValue={hoy} className={campo} />
                  </div>
                  <div>
                    <label htmlFor="aj-hora" className={etiqueta}>{t("comun.hora")}</label>
                    <input id="aj-hora" name="hora" type="time" required className={campo} />
                  </div>
                  <div>
                    <label htmlFor="aj-tipo" className={etiqueta}>{t("empleado.tipo")}</label>
                    <select id="aj-tipo" name="tipo" className={campo}>
                      <option value="entrada">{t("marcar.entrada")}</option>
                      <option value="salida">{t("marcar.salida")}</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <label htmlFor="aj-motivo" className={etiqueta}>{t("empleado.motivo")}</label>
                  <textarea id="aj-motivo" name="motivo" required minLength={5} rows={2} className={campo} aria-describedby="aj-motivo-ayuda" />
                  <p id="aj-motivo-ayuda" className={ayuda}>{t("empleado.motivoAyuda")}</p>
                </div>
              </FormAccion>
            )}
          </Dialogo>
        </div>
      )}
      {marcaciones.length === 0 ? (
        <p className="text-[14px] text-ink-muted">{t("empleado.sinMarcaciones")}</p>
      ) : (
        <MarcoTabla etiqueta={t("empleado.marcaciones")}>
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>{t("comun.fecha")}</th>
                <th scope="col" className={th}>{t("empleado.tipo")}</th>
                <th scope="col" className={th}>{t("empleado.autor")}</th>
                <th scope="col" className={th}>{t("empleado.dispositivo")}</th>
                <th scope="col" className={th}>{t("empleado.motivo")}</th>
                {gestion && <th scope="col" className={th}><span className="sr-only">{t("comun.acciones")}</span></th>}
              </tr>
            </thead>
            <tbody>
              {marcaciones.map((m) => (
                <tr key={m.id} className={clsx(m.anulada && "text-ink-muted line-through decoration-ink-muted/60")}>
                  <td className={clsx(td, "whitespace-nowrap tabular-nums")}>{fechaHoraInstante(m.instante, locale)}</td>
                  <td className={td}>
                    {m.anulada ? (
                      <Insignia tono="inactivo">{t("empleado.anulada")}</Insignia>
                    ) : (
                      <Insignia tono={m.tipo === "entrada" ? "disponible" : m.tipo === "salida" ? "inactivo" : "uso"}>
                        {m.tipo === "entrada" ? t("marcar.entrada") : m.tipo === "salida" ? t("marcar.salida") : t("marcar.desconocido")}
                      </Insignia>
                    )}
                  </td>
                  <td className={td}>{t(`marcar.origen.${m.origen}`)}</td>
                  <td className={td}>{m.dispositivo ?? "-"}</td>
                  <td className={clsx(td, "max-w-64 truncate")} title={m.motivo ?? undefined}>{m.motivo ?? ""}</td>
                  {gestion && (
                    <td className={td}>
                      {!m.anulada && (
                        <Dialogo boton={t("empleado.anular")} titulo={t("empleado.anularTitulo", { hora: horaInstante(m.instante, locale) })} variante="texto">
                          {(cerrar) => (
                            <FormAccion accion={anularMarcacion} boton={t("empleado.anular")} alGuardar={cerrar}>
                              <input type="hidden" name="id" value={m.id} />
                              <label htmlFor={`an-${m.id}`} className={etiqueta}>{t("empleado.motivo")}</label>
                              <textarea id={`an-${m.id}`} name="motivo" required minLength={5} rows={2} className={campo} aria-describedby={`an-${m.id}-a`} />
                              <p id={`an-${m.id}-a`} className={ayuda}>{t("empleado.motivoAyuda")}</p>
                            </FormAccion>
                          )}
                        </Dialogo>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </MarcoTabla>
      )}
    </div>
  );
}
