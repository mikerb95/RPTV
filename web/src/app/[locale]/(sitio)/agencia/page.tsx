import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Seccion } from "@/components/pages/Seccion";
import { Pasos } from "@/components/pages/Pasos";
import { BandaCifras } from "@/components/pages/BandaCifras";
import { CtaFinal } from "@/components/pages/CtaFinal";
import { Poster } from "@/components/pages/Poster";
import { JsonLd } from "@/components/pages/JsonLd";
import { organizacionLd } from "@/components/pages/organizacion";
import { absoluteUrl, pageMetadata } from "@/components/pages/seo";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { paraQuien, pasosAgencia } from "@/content/agencia";
import { cifrasAgencia, FECHA_CORTE_CIFRAS } from "@/content/empresa";
import { getProduccion } from "@/content/producciones";
import { pick } from "@/content/types";
import { FOTO_PAGINA, FOTOS_AGENCIA } from "@/content/medios";

export async function generateMetadata({ params }: PageProps<"/[locale]/agencia">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.agencia.meta" });
  return pageMetadata(locale, "/agencia", t("title"), t("description"));
}

export default async function AgenciaPage({ params }: PageProps<"/[locale]/agencia">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "site" });
  const noticias = getProduccion("noticias-rptv");

  return (
    <>
      <PageHeader kicker={t("agencia.kicker")} title={t("agencia.title")} lead={t("agencia.lead")} foto={FOTO_PAGINA.agencia} />

      <Seccion id="como" kicker={t("agencia.como.kicker")} title={t("agencia.como.title")}>
        <Pasos pasos={pasosAgencia.map((p) => ({ titulo: pick(p.titulo, locale), texto: pick(p.texto, locale) }))} fotos={FOTOS_AGENCIA} />
      </Seccion>

      <BandaCifras
        label={t("agencia.cifras")}
        cifras={cifrasAgencia.map((c) => ({ valor: c.valor, texto: pick(c.texto, locale) }))}
        nota={t("cifrasNota", { fecha: pick(FECHA_CORTE_CIFRAS, locale) })}
      />

      <Seccion id="para-quien" kicker={t("agencia.paraQuien.kicker")} title={t("agencia.paraQuien.title")}>
        <Stagger className="grid gap-4 md:grid-cols-3">
          {paraQuien.map((p) => (
            <StaggerItem key={p.titulo.es} className="h-full rounded-xs bg-surface-raised p-8">
              <h3 className="flex items-center gap-3 text-xl font-semibold">
                {pick(p.titulo, locale)}
              </h3>
              <p className="mt-3 text-[15px] text-ink-muted">{pick(p.texto, locale)}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Seccion>

      {noticias && (
        <Seccion id="noticias" tono="hundido">
          <div className="grid items-center gap-10 md:grid-cols-[1fr_1.2fr] md:gap-16">
            <Reveal className="max-w-sm">
              <Poster titulo={noticias.titulo} kicker={t("producciones.tipos.agencia")} color={noticias.color} foto={noticias.foto} logo={noticias.logo} sizes="(min-width: 768px) 24rem, 90vw" />
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-titular text-[clamp(2.2rem,4.2vw,3.8rem)] uppercase leading-[0.92]">{t("agencia.noticias.title")}</h2>
              <p className="mt-5 max-w-[56ch] text-lg text-ink-muted">{pick(noticias.logline, locale)}</p>
              <Link href={{ pathname: "/producciones/[slug]", params: { slug: noticias.slug } }} className={`${buttonClass("secundario")} mt-8`}>
                {t("agencia.noticias.button")}
              </Link>
            </Reveal>
          </div>
        </Seccion>
      )}

      <CtaFinal title={t("agencia.cta.title")} text={t("agencia.cta.text")} cta={t("agencia.cta.button")} tipo="agencia" />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: t("agencia.title"),
          description: t("agencia.lead"),
          serviceType: "News agency",
          url: absoluteUrl(locale, "/agencia"),
          provider: organizacionLd(),
          areaServed: "CO",
        }}
      />
    </>
  );
}
