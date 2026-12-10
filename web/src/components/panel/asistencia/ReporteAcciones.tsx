"use client";

import { useTranslations } from "next-intl";
import { Printer, Download } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { guardarFestivo, guardarParametro, recalcular } from "@/lib/asistencia/acciones";
import { CLAVES_PARAMETRO } from "@/lib/asistencia/calculo/parametros";
import { FormAccion } from "./FormAccion";
import { Dialogo } from "./Dialogo";
import { ayuda, campo, etiqueta } from "./ui";

export function BotonesReporte({ urlExcel }: { urlExcel: string }) {
  const t = useTranslations("panel.asistencia.reportes");
  return (
    <>
      <a href={urlExcel} className={buttonClass("secundario")} download>
        <Download aria-hidden className="size-4" /> {t("exportar")}
      </a>
      <button type="button" onClick={() => window.print()} className={buttonClass("secundario")}>
        <Printer aria-hidden className="size-4" /> {t("imprimir")}
      </button>
    </>
  );
}

export function DialogoParametro({ hoy }: { hoy: string }) {
  const t = useTranslations("panel.asistencia.reportes.parametros");
  const tc = useTranslations("panel.asistencia.comun");
  return (
    <Dialogo boton={t("nuevo")} titulo={t("nuevo")} variante="secundario" claseBoton="px-3 py-1.5">
      {(cerrar) => (
        <FormAccion accion={guardarParametro} boton={tc("guardar")} alGuardar={cerrar}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="par-clave" className={etiqueta}>{t("clave")}</label>
              <select id="par-clave" name="clave" className={campo}>
                {CLAVES_PARAMETRO.map((c) => (
                  <option key={c} value={c}>{t(`nombres.${c}`)}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="par-valor" className={etiqueta}>{t("valor")}</label>
              <input id="par-valor" name="valor" type="number" step="any" min={0} required className={`${campo} tabular-nums`} aria-describedby="par-valor-a" />
              <p id="par-valor-a" className={ayuda}>0,35 = 35 % · 19:00 = 1140</p>
            </div>
            <div>
              <label htmlFor="par-desde" className={etiqueta}>{t("vigente")}</label>
              <input id="par-desde" name="desde" type="date" required defaultValue={hoy} className={campo} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="par-fuente" className={etiqueta}>{t("fuente")}</label>
              <input id="par-fuente" name="fuente" required minLength={3} className={campo} />
            </div>
          </div>
        </FormAccion>
      )}
    </Dialogo>
  );
}

export function DialogoFestivo({ hoy }: { hoy: string }) {
  const t = useTranslations("panel.asistencia.reportes.festivos");
  const tc = useTranslations("panel.asistencia.comun");
  return (
    <Dialogo boton={t("agregar")} titulo={t("agregar")} variante="secundario" claseBoton="px-3 py-1.5">
      {(cerrar) => (
        <FormAccion accion={guardarFestivo} boton={tc("guardar")} alGuardar={cerrar}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fes-fecha" className={etiqueta}>{tc("fecha")}</label>
              <input id="fes-fecha" name="fecha" type="date" required defaultValue={hoy} className={campo} />
            </div>
            <div>
              <label htmlFor="fes-tipo" className={etiqueta}>{t("tipo")}</label>
              <select id="fes-tipo" name="tipo" className={campo}>
                <option value="adicional">{t("adicional")}</option>
                <option value="excluido">{t("excluido")}</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="fes-nombre" className={etiqueta}>{t("nombre")}</label>
              <input id="fes-nombre" name="nombre" required minLength={2} className={campo} />
            </div>
          </div>
        </FormAccion>
      )}
    </Dialogo>
  );
}

export function FormRecalcular({ desde, hasta }: { desde: string; hasta: string }) {
  const t = useTranslations("panel.asistencia");
  return (
    <FormAccion accion={recalcular} boton={t("reportes.recalcular.boton")} variante="secundario" className="flex flex-wrap items-end gap-3 [&>div]:mt-0">
      <div>
        <label htmlFor="rec-desde" className={etiqueta}>{t("comun.desde")}</label>
        <input id="rec-desde" name="desde" type="date" required defaultValue={desde} className={campo} />
      </div>
      <div>
        <label htmlFor="rec-hasta" className={etiqueta}>{t("comun.hasta")}</label>
        <input id="rec-hasta" name="hasta" type="date" required defaultValue={hasta} className={campo} />
      </div>
    </FormAccion>
  );
}
