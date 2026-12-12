import { ArrowRight, Check } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Seccion, CONTENEDOR } from "@/components/pages/Seccion";
import { Pasos } from "@/components/pages/Pasos";
import { Icono } from "@/components/pages/Icono";
import { CtaFinal } from "@/components/pages/CtaFinal";
import { JsonLd } from "@/components/pages/JsonLd";
import { organizacionLd } from "@/components/pages/organizacion";
import { absoluteUrl, pageMetadata } from "@/components/pages/seo";
import { proceso, servicios } from "@/content/servicios";
import { pick } from "@/content/types";
import Image from "next/image";
import { FOTO_PAGINA, FOTO_SERVICIO, FOTOS_PROCESO } from "@/content/medios";

export async function generateMetadata({ params }: PageProps<"/[locale]/servicios">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.servicios.meta" });
  return pageMetadata(locale, "/servicios", t("title"), t("description"));
}

export default async function ServiciosPage({ params }: PageProps<"/[locale]/servicios">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "site.servicios" });

  return (
    <>
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} foto={FOTO_PAGINA.servicios} />

      <nav aria-label={t("indice")} className="hidden border-b border-line md:block">
        <ul className={`${CONTENEDOR} flex gap-1 relative overflow-x-auto py-3`}>
          {servicios.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="block whitespace-nowrap rounded-full px-4 py-2 text-[14px] text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink">
                {pick(s.titulo, locale)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className={`${CONTENEDOR} flex flex-col gap-24 py-20 md:gap-32 md:py-28`}>
        {servicios.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titulo`} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
            <Reveal className={`group relative aspect-[4/3] overflow-hidden bg-surface-raised ${i % 2 ? "md:order-last" : ""}`}>
              <Image
                src={FOTO_SERVICIO[s.id] ?? FOTO_PAGINA.servicios}
                alt=""
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.2,0,0,1)] motion-safe:group-hover:scale-[1.05]"
              />
              <span aria-hidden className="absolute left-5 top-5 inline-flex size-12 items-center justify-center rounded-full bg-black/55 text-ambar backdrop-blur-sm">
                <Icono name={s.icono} />
              </span>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 id={`${s.id}-titulo`} className="font-titular text-[clamp(2.2rem,4vw,3.6rem)] uppercase leading-[0.92] text-balance">
                {pick(s.titulo, locale)}
              </h2>
              <p className="mt-5 max-w-[56ch] text-lg text-ink-muted">{pick(s.resumen, locale)}</p>
              <h3 className="mt-8 text-sm font-semibold text-destacado">{t("incluye")}</h3>
              <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {pick(s.incluye, locale).map((item) => (
                  <li key={item} className="flex gap-3 text-[15px]">
                    <Check aria-hidden size={18} className="mt-1 shrink-0 text-destacado" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href={{ pathname: "/contacto", query: { tipo: s.tipoProyecto } }} className="group mt-9 inline-flex items-center gap-2 font-semibold text-enlace underline decoration-1 underline-offset-4 hover:decoration-2">
                {t("cotizar")}
                <ArrowRight aria-hidden size={16} className="transition-transform motion-safe:group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </section>
        ))}
      </div>

      <Seccion id="proceso" tono="hundido" kicker={t("proceso.kicker")} title={t("proceso.title")}>
        <Pasos pasos={proceso.map((p) => ({ titulo: pick(p.titulo, locale), texto: pick(p.texto, locale) }))} fotos={FOTOS_PROCESO} />
      </Seccion>

      <CtaFinal title={t("cta.title")} text={t("cta.text")} cta={t("cta.button")} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organizacionLd(),
            {
              "@type": "OfferCatalog",
              name: t("title"),
              url: absoluteUrl(locale, "/servicios"),
              itemListElement: servicios.map((s) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: pick(s.titulo, locale), description: pick(s.resumen, locale), provider: { "@id": organizacionLd()["@id"] }, areaServed: "CO" },
              })),
            },
          ],
        }}
      />
    </>
  );
}
