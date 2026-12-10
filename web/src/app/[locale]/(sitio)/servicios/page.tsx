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
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} />

      <nav aria-label={t("indice")} className="sticky top-0 z-10 hidden border-b border-line bg-surface/90 backdrop-blur md:block">
        <ul className={`${CONTENEDOR} flex gap-1 overflow-x-auto py-3`}>
          {servicios.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="block whitespace-nowrap rounded-full px-4 py-2 text-[14px] text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink">
                {pick(s.titulo, locale)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className={`${CONTENEDOR} flex flex-col py-10 md:py-16`}>
        {servicios.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titulo`} className="grid gap-8 border-b border-line py-14 last:border-b-0 md:grid-cols-[5rem_1.2fr_1fr] md:gap-10 md:py-20">
            <Reveal>
              <span className="font-serif text-5xl leading-none text-destacado tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            </Reveal>
            <Reveal delay={0.05}>
              <span className="mb-5 inline-flex size-12 items-center justify-center rounded-full bg-surface-raised text-destacado">
                <Icono name={s.icono} />
              </span>
              <h2 id={`${s.id}-titulo`} className="font-serif text-[clamp(28px,3vw,42px)] leading-[1.08] text-balance">
                {pick(s.titulo, locale)}
              </h2>
              <p className="mt-5 max-w-[60ch] text-lg text-ink-muted">{pick(s.resumen, locale)}</p>
              <Link href={{ pathname: "/contacto", query: { tipo: s.tipoProyecto } }} className={`${"group mt-8 inline-flex items-center gap-2 font-semibold text-enlace underline decoration-1 underline-offset-4 hover:decoration-2"}`}>
                {t("cotizar")}
                <ArrowRight aria-hidden size={16} className="transition-transform motion-safe:group-hover:translate-x-1" />
              </Link>
            </Reveal>
            <Reveal delay={0.1} className="rounded-xs bg-surface-raised p-7">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">{t("incluye")}</h3>
              <ul className="mt-5 flex flex-col gap-3">
                {pick(s.incluye, locale).map((item) => (
                  <li key={item} className="flex gap-3 text-[15px]">
                    <Check aria-hidden size={18} className="mt-1 shrink-0 text-destacado" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>
        ))}
      </div>

      <Seccion id="proceso" tono="hundido" kicker={t("proceso.kicker")} title={t("proceso.title")}>
        <Pasos pasos={proceso.map((p) => ({ titulo: pick(p.titulo, locale), texto: pick(p.texto, locale) }))} />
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
