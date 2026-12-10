import { getTranslations } from "next-intl/server";
import { Info, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";

/** Aviso fijo del módulo: no es nómina y las marcaciones son datos sensibles (Ley 1581 de 2012). */
export async function AvisoApoyo({ privacidad = true }: { privacidad?: boolean }) {
  const t = await getTranslations("panel.asistencia.comun");
  return (
    <aside className="mt-10 grid gap-3 text-[13px] text-ink-muted md:grid-cols-2 print:mt-4 print:block">
      <p className="flex gap-2 rounded-md bg-surface-sunken p-3">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span>{t("apoyo")}</span>
      </p>
      {privacidad && (
        <p className="flex gap-2 rounded-md bg-surface-sunken p-3 print:hidden">
          <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            {t("privacidad")}{" "}
            <Link href="/panel/autorizacion-biometrica" className="text-enlace underline underline-offset-2">
              {t("verAutorizacion")}
            </Link>
          </span>
        </p>
      )}
    </aside>
  );
}
