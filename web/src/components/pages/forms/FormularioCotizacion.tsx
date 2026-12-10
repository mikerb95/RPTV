"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { enviarCotizacion, type EstadoFormulario } from "@/app/actions/sitio";
import { PRESUPUESTOS, TIPOS_PROYECTO, type TipoProyecto } from "@/content/formularios";
import { Campo, CONTROL } from "./Campo";
import { Antibots, AutorizacionDatos, Confirmacion, PieFormulario, useFocoEnError } from "./Comunes";

const INICIAL: EstadoFormulario = { status: "idle", intento: 0 };

/** Formulario de cotización de contacto. Se vuelve a montar con "Enviar otra solicitud". */
export function FormularioCotizacion({ tipoInicial }: { tipoInicial?: TipoProyecto }) {
  const [ronda, setRonda] = useState(0);
  return <Cotizacion key={ronda} tipoInicial={tipoInicial} onOtra={() => setRonda((r) => r + 1)} />;
}

function Cotizacion({ tipoInicial, onOtra }: { tipoInicial?: TipoProyecto; onOtra: () => void }) {
  const t = useTranslations("site.forms");
  const locale = useLocale();
  const [state, action, pending] = useActionState(enviarCotizacion, INICIAL);
  const ref = useFocoEnError(state);
  const e = state.errors ?? {};
  const v = state.values ?? {};
  const hoy = new Date().toISOString().slice(0, 10);

  if (state.status === "ok") {
    return <Confirmacion titulo={t("ok.cotizacion.titulo")} texto={t("ok.cotizacion.texto")} otra={t("ok.otra")} onOtra={onOtra} />;
  }

  return (
    <form key={state.intento} ref={ref} action={action} noValidate className="relative grid gap-6 md:grid-cols-2">
      <Antibots locale={locale} />
      <Campo id="nombre" label={t("campos.nombre")} error={e.nombre} requerido>
        {(p) => <input {...p} type="text" autoComplete="name" maxLength={120} defaultValue={v.nombre} className={CONTROL} />}
      </Campo>
      <Campo id="email" label={t("campos.email")} error={e.email} requerido>
        {(p) => <input {...p} type="email" autoComplete="email" maxLength={160} defaultValue={v.email} className={CONTROL} />}
      </Campo>
      <Campo id="telefono" label={t("campos.telefono")} error={e.telefono}>
        {(p) => <input {...p} type="tel" autoComplete="tel" maxLength={40} defaultValue={v.telefono} className={CONTROL} />}
      </Campo>
      <Campo id="empresa" label={t("campos.empresa")} error={e.empresa}>
        {(p) => <input {...p} type="text" autoComplete="organization" maxLength={120} defaultValue={v.empresa} className={CONTROL} />}
      </Campo>
      <Campo id="tipoProyecto" label={t("campos.tipoProyecto")} error={e.tipoProyecto} requerido>
        {(p) => (
          <select {...p} defaultValue={v.tipoProyecto ?? tipoInicial ?? ""} className={CONTROL}>
            <option value="" disabled>
              {t("elegir")}
            </option>
            {TIPOS_PROYECTO.map((tp) => (
              <option key={tp} value={tp}>
                {t(`tipos.${tp}`)}
              </option>
            ))}
          </select>
        )}
      </Campo>
      <Campo id="fecha" label={t("campos.fecha")} error={e.fecha} ayuda={t("ayudas.fecha")}>
        {(p) => <input {...p} type="date" min={hoy} defaultValue={v.fecha} className={CONTROL} />}
      </Campo>
      <Campo id="presupuesto" label={t("campos.presupuesto")} error={e.presupuesto} ayuda={t("ayudas.presupuesto")} requerido className="md:col-span-2">
        {(p) => (
          <select {...p} defaultValue={v.presupuesto ?? ""} className={CONTROL}>
            <option value="" disabled>
              {t("elegir")}
            </option>
            {PRESUPUESTOS.map((pr) => (
              <option key={pr} value={pr}>
                {t(`presupuestos.${pr}`)}
              </option>
            ))}
          </select>
        )}
      </Campo>
      <Campo id="mensaje" label={t("campos.mensajeCotizacion")} error={e.mensaje} ayuda={t("ayudas.mensajeCotizacion")} requerido className="md:col-span-2">
        {(p) => <textarea {...p} rows={6} maxLength={3000} defaultValue={v.mensaje} className={`${CONTROL} resize-y`} />}
      </Campo>
      <div className="md:col-span-2">
        <AutorizacionDatos error={e.acepta} defaultChecked={v.acepta === "on"} />
      </div>
      <div className="md:col-span-2">
        <PieFormulario state={state} pending={pending} enviar={t("enviarCotizacion")} />
      </div>
    </form>
  );
}
