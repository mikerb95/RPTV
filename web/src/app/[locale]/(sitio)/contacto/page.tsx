import { Mail, MapPin, Phone } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { CONTENEDOR } from "@/components/pages/Seccion";
import { FormularioCotizacion } from "@/components/pages/forms/FormularioCotizacion";
import { JsonLd } from "@/components/pages/JsonLd";
import { organizacionLd } from "@/components/pages/organizacion";
import { absoluteUrl, pageMetadata } from "@/components/pages/seo";
import { esTipoProyecto } from "@/content/formularios";
import { siteConfig } from "@/lib/site-config";
import { FOTO_PAGINA } from "@/content/medios";

export async function generateMetadata({ params }: PageProps<"/[locale]/contacto">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.contacto.meta" });
  return pageMetadata(locale, "/contacto", t("title"), t("description"));
}

export default async function ContactoPage({ params, searchParams }: PageProps<"/[locale]/contacto">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { tipo } = await searchParams;
  const tipoInicial = esTipoProyecto(tipo) ? tipo : undefined;
  const t = await getTranslations({ locale, namespace: "site.contacto" });

  return (
    <>
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} foto={FOTO_PAGINA.contacto} posicion="center 40%" />

      <div className={`${CONTENEDOR} grid gap-14 py-16 md:py-24 lg:grid-cols-[1fr_2fr] lg:gap-20`}>
        <aside aria-labelledby="datos" className="flex flex-col gap-10">
          <Reveal>
            <h2 id="datos" className="text-sm font-semibold text-destacado">
              {t("datos.title")}
            </h2>
            <ul className="mt-6 flex flex-col gap-5 text-[16px]">
              <li className="flex gap-3">
                <Mail aria-hidden size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink-muted" />
                <a href={`mailto:${siteConfig.email}`} className="text-enlace underline underline-offset-4 hover:decoration-2">
                  {siteConfig.email}
                </a>
              </li>
              {siteConfig.phone && (
                <li className="flex gap-3">
                  <Phone aria-hidden size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink-muted" />
                  <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="text-enlace underline underline-offset-4">
                    {siteConfig.phone}
                  </a>
                </li>
              )}
              <li className="flex gap-3">
                <MapPin aria-hidden size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink-muted" />
                <span>{siteConfig.address ? `${siteConfig.address}, ${siteConfig.city}` : siteConfig.city}</span>
              </li>
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="rounded-xs bg-surface-raised p-7">
            <h2 className="font-titular text-2xl leading-tight">{t("respuesta.title")}</h2>
            <p className="mt-3 text-[15px] text-ink-muted">{t("respuesta.text")}</p>
          </Reveal>
        </aside>

        <section aria-labelledby="cotizar" className="order-first lg:order-none">
          <Reveal>
            <h2 id="cotizar" className="font-titular text-[clamp(28px,3vw,40px)] leading-tight">
              {t("form.title")}
            </h2>
            <p className="mb-10 mt-3 text-lg text-ink-muted">{t("form.text")}</p>
            <FormularioCotizacion key={tipoInicial ?? "ninguno"} tipoInicial={tipoInicial} />
          </Reveal>
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: absoluteUrl(locale, "/contacto"),
          name: t("title"),
          mainEntity: { ...organizacionLd(), contactPoint: { "@type": "ContactPoint", contactType: "sales", email: siteConfig.email, availableLanguage: ["es", "en"] } },
        }}
      />
    </>
  );
}
