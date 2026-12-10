"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { enviarHojaDeVida, type EstadoFormulario } from "@/app/actions/sitio";
import { AREAS_EMPLEO } from "@/content/formularios";
import { Campo, CONTROL } from "./Campo";
import { Antibots, AutorizacionDatos, Confirmacion, PieFormulario, useFocoEnError } from "./Comunes";

const INICIAL: EstadoFormulario = { status: "idle", intento: 0 };

/** Hoja de vida: datos de contacto, área y enlace a portafolio (sin archivos). */
export function FormularioHojaDeVida() {
  const [ronda, setRonda] = useState(0);
  return <HojaDeVida key={ronda} onOtra={() => setRonda((r) => r + 1)} />;
}

function HojaDeVida({ onOtra }: { onOtra: () => void }) {
  const t = useTranslations("site.forms");
  const locale = useLocale();
  const [state, action, pending] = useActionState(enviarHojaDeVida, INICIAL);
  const ref = useFocoEnError(state);
  const e = state.errors ?? {};
  const v = state.values ?? {};

  if (state.status === "ok") {
    return <Confirmacion titulo={t("ok.hoja.titulo")} texto={t("ok.hoja.texto")} otra={t("ok.otra")} onOtra={onOtra} />;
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
      <Campo id="area" label={t("campos.area")} error={e.area} requerido>
        {(p) => (
          <select {...p} defaultValue={v.area ?? ""} className={CONTROL}>
            <option value="" disabled>
              {t("elegir")}
            </option>
            {AREAS_EMPLEO.map((a) => (
              <option key={a} value={a}>
                {t(`areas.${a}`)}
              </option>
            ))}
          </select>
        )}
      </Campo>
      <Campo id="enlace" label={t("campos.enlace")} error={e.enlace} ayuda={t("ayudas.enlace")} requerido className="md:col-span-2">
        {(p) => <input {...p} type="url" inputMode="url" placeholder="https://" maxLength={500} defaultValue={v.enlace} className={CONTROL} />}
      </Campo>
      <Campo id="mensaje" label={t("campos.mensajeHoja")} error={e.mensaje} requerido className="md:col-span-2">
        {(p) => <textarea {...p} rows={5} maxLength={2000} defaultValue={v.mensaje} className={`${CONTROL} resize-y`} />}
      </Campo>
      <div className="md:col-span-2">
        <AutorizacionDatos error={e.acepta} defaultChecked={v.acepta === "on"} />
      </div>
      <div className="md:col-span-2">
        <PieFormulario state={state} pending={pending} enviar={t("enviarHoja")} />
      </div>
    </form>
  );
}
