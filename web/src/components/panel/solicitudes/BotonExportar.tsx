"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Download, LoaderCircle } from "lucide-react";
import { exportarSolicitudes } from "@/app/[locale]/panel/solicitudes/acciones";

/** Descarga en Excel las solicitudes que coinciden con los filtros actuales. */
export function BotonExportar({ filtros }: { filtros: Record<string, string> }) {
  const t = useTranslations("panel.solicitudes.exportar");
  const [pendiente, iniciar] = useTransition();
  const [mensaje, setMensaje] = useState("");

  function exportar() {
    setMensaje("");
    iniciar(async () => {
      const r = await exportarSolicitudes(filtros);
      if (!r.ok) {
        setMensaje(t("error"));
        return;
      }
      const bytes = Uint8Array.from(atob(r.base64), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = r.nombre;
      a.click();
      URL.revokeObjectURL(url);
      setMensaje(t("listo", { n: r.filas }));
    });
  }

  return (
    <div className="flex items-center gap-3">
      <span aria-live="polite" className="text-[13px] text-ink-muted">
        {mensaje}
      </span>
      <button
        type="button"
        onClick={exportar}
        disabled={pendiente}
        className="inline-flex h-10 items-center gap-2 rounded-xs border border-line-strong px-4 text-[14px] font-semibold text-ink transition-colors hover:border-ink disabled:opacity-60"
      >
        {pendiente ? <LoaderCircle aria-hidden size={16} className="motion-safe:animate-spin" /> : <Download aria-hidden size={16} />}
        {pendiente ? t("generando") : t("boton")}
      </button>
    </div>
  );
}
