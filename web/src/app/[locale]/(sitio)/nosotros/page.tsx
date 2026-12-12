import { Award } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Seccion, CONTENEDOR } from "@/components/pages/Seccion";
import { BandaCifras } from "@/components/pages/BandaCifras";
import { CtaFinal } from "@/components/pages/CtaFinal";
import { JsonLd } from "@/components/pages/JsonLd";
import { organizacionLd } from "@/components/pages/organizacion";
import { absoluteUrl, pageMetadata } from "@/components/pages/seo";
import { cifrasAudiencia, cifrasEmpresa, director, FECHA_CORTE_CIFRAS, principios } from "@/content/empresa";
import { pick } from "@/content/types";
import Image from "next/image";
import { Clientes } from "@/components/portada/Clientes";
import { FOTO_DIRECTOR, FOTO_PAGINA } from "@/content/medios";

export async function generateMetadata({ params }: PageProps<"/[locale]/nosotros">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.nosotros.meta" });
  return pageMetadata(locale, "/nosotros", t("title"), t("description"));
}

export default async function NosotrosPage({ params }: PageProps<"/[locale]/nosotros">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "site" });

  return (
    <>
      <PageHeader kicker={t("nosotros.kicker")} title={t("nosotros.title")} lead={t("nosotros.lead")} foto={FOTO_PAGINA.nosotros} />

      <section aria-labelledby="premios" className={`${CONTENEDOR} py-20 md:py-28`}>
        <Reveal className="max-w-3xl">
          <h2 id="premios" className="font-titular text-[clamp(2.2rem,4.2vw,3.8rem)] uppercase leading-[0.92]">
            {t.rich("nosotros.premios.title", { em: (c) => <em className="text-destacado">{c}</em> })}
          </h2>
          <p className="mt-5 text-lg text-ink-muted">{t("nosotros.premios.text")}</p>
        </Reveal>
        <Stagger className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xs border border-line bg-line lg:grid-cols-4">
          {cifrasEmpresa.map((c) => (
            <StaggerItem key={c.texto.es} className="bg-surface p-7 md:p-9">
              <Award aria-hidden size={22} strokeWidth={1.75} className="text-destacado" />
              <p className="mt-6 font-titular text-[clamp(44px,5vw,68px)] leading-none tabular-nums">{c.valor}</p>
              <p className="mt-3 text-[15px] text-ink-muted">{pick(c.texto, locale)}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <Seccion id="director" tono="elevado">
        <div className="grid items-center gap-12 md:grid-cols-[1fr_1.4fr] md:gap-20">
          <Reveal>
            <div className="relative aspect-[4/5] max-w-md overflow-hidden bg-[#161618] shadow-[var(--shadow-2)]">
              <Image src={FOTO_DIRECTOR} alt={director.nombre} fill sizes="(min-width: 768px) 28rem, 90vw" className="object-cover object-top" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-sm font-semibold text-destacado">{pick(director.cargo, locale)}</p>
            <h2 className="mt-4 font-titular text-[clamp(2.6rem,5vw,4.6rem)] uppercase leading-[0.9]">{director.nombre}</h2>
            <div className="mt-6 flex max-w-[60ch] flex-col gap-4 text-lg text-ink-muted">
              {pick(director.bio, locale).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </Seccion>

      <Seccion id="principios" kicker={t("nosotros.principios.kicker")} title={t("nosotros.principios.title")}>
        <Stagger className="grid gap-x-10 gap-y-12 md:grid-cols-2">
          {principios.map((p) => (
            <StaggerItem key={p.titulo.es} className="border-t border-line pt-6">
              <h3 className="font-titular text-3xl uppercase leading-[0.95]">{pick(p.titulo, locale)}</h3>
              <p className="mt-3 text-[15px] text-ink-muted">{pick(p.texto, locale)}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Seccion>

      <BandaCifras
        label={t("nosotros.audiencia")}
        cifras={cifrasAudiencia.map((c) => ({ valor: c.valor, texto: pick(c.texto, locale) }))}
        nota={t("cifrasNota", { fecha: pick(FECHA_CORTE_CIFRAS, locale) })}
      />

      <Clientes />

      <CtaFinal title={t("nosotros.cta.title")} text={t("nosotros.cta.text")} cta={t("nosotros.cta.button")} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: absoluteUrl(locale, "/nosotros"),
          name: t("nosotros.title"),
          mainEntity: {
            ...organizacionLd(),
            founder: { "@type": "Person", name: director.nombre, jobTitle: pick(director.cargo, locale) },
            award: [t("nosotros.premios.emmy"), t("nosotros.premios.bolivar")],
          },
        }}
      />
    </>
  );
}
