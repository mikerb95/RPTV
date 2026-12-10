import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/lib/site-config";
import { Insignia } from "@/components/panel/ui/Insignia";

/** Datos de la empresa de solo lectura (fuente: src/lib/site-config.ts). Lo no confirmado se marca pendiente. */
export async function DatosEmpresa() {
  const t = await getTranslations("panel.configuracion.empresa");
  const redes = Object.entries(siteConfig.social) as [string, string | null][];
  const filas: { k: string; v: string | null }[] = [
    { k: "razonSocial", v: siteConfig.legalName },
    { k: "nombreCorto", v: siteConfig.shortName },
    { k: "nit", v: siteConfig.nit },
    { k: "ciudad", v: siteConfig.city },
    { k: "direccion", v: siteConfig.address },
    { k: "correo", v: siteConfig.email },
    { k: "correoDatos", v: siteConfig.privacyEmail },
    { k: "telefono", v: siteConfig.phone },
    { k: "whatsapp", v: siteConfig.whatsapp },
    { k: "fundacion", v: String(siteConfig.foundedYear) },
  ];
  return (
    <section aria-labelledby="cfg-empresa">
      <h2 id="cfg-empresa" className="text-[19px] font-semibold">
        {t("titulo")}
      </h2>
      <p className="mb-4 mt-0.5 max-w-2xl text-[14px] text-ink-muted">{t("texto")}</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <dl className="divide-y divide-line rounded-md border border-line">
          {filas.map((f) => (
            <div key={f.k} className="grid grid-cols-[150px_minmax(0,1fr)] items-center gap-3 px-4 py-2.5 text-[14px]">
              <dt className="text-ink-muted">{t(`campos.${f.k}`)}</dt>
              <dd className="min-w-0 break-words">{f.v ?? <Insignia tono="alerta">{t("pendiente")}</Insignia>}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-muted">{t("redes")}</h3>
          <dl className="divide-y divide-line rounded-md border border-line">
            {redes.map(([red, url]) => (
              <div key={red} className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 px-4 py-2.5 text-[14px]">
                <dt className="capitalize text-ink-muted">{red}</dt>
                <dd className="min-w-0 truncate">{url ?? <Insignia tono="inactivo">{t("sinDato")}</Insignia>}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 rounded-sm bg-surface-raised p-3 text-[13px] leading-snug text-ink-muted">{t("comoCambiar")}</p>
        </div>
      </div>
    </section>
  );
}
