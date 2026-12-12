import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Seccion } from "@/components/pages/Seccion";
import { Icono } from "@/components/pages/Icono";
import { CtaFinal } from "@/components/pages/CtaFinal";
import { pageMetadata } from "@/components/pages/seo";
import { lineasAcademia } from "@/content/academia";
import { pick } from "@/content/types";
import Image from "next/image";
import { FOTO_ACADEMIA, FOTO_PAGINA } from "@/content/medios";

export async function generateMetadata({ params }: PageProps<"/[locale]/academia">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.academia.meta" });
  return pageMetadata(locale, "/academia", t("title"), t("description"));
}

export default async function AcademiaPage({ params }: PageProps<"/[locale]/academia">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "site.academia" });

  return (
    <>
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} foto={FOTO_PAGINA.academia} />

      <Seccion id="lineas" kicker={t("lineas.kicker")} title={t("lineas.title")}>
        <Stagger className="grid gap-4 md:grid-cols-2">
          {lineasAcademia.map((l) => (
            <StaggerItem key={l.id} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-xs bg-[#0b0b0c] text-white md:aspect-[16/11]">
              <Image src={FOTO_ACADEMIA[l.id] ?? FOTO_PAGINA.academia} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.2,0,0,1)] motion-safe:group-hover:scale-[1.05]" />
              <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/40 to-black/0" />
              <div className="p-7 md:p-9">
                <span aria-hidden className="mb-5 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-ambar backdrop-blur-sm">
                  <Icono name={l.icono} />
                </span>
                <h3 className="font-titular text-3xl uppercase leading-[0.95] md:text-4xl">{pick(l.titulo, locale)}</h3>
                <p className="mt-3 max-w-[48ch] text-[15px] text-white/80">{pick(l.texto, locale)}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Seccion>

      <Seccion id="calendario" tono="hundido">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-destacado">{t("calendario.kicker")}</p>
          <h2 className="mt-4 font-titular text-[clamp(2.2rem,4.2vw,3.8rem)] uppercase leading-[0.92]">{t("calendario.title")}</h2>
          <p className="mt-5 text-lg text-ink-muted">{t("calendario.text")}</p>
        </Reveal>
      </Seccion>

      <CtaFinal title={t("cta.title")} text={t("cta.text")} cta={t("cta.button")} tipo="academia" />
    </>
  );
}
