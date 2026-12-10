import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Seccion } from "@/components/pages/Seccion";
import { Icono } from "@/components/pages/Icono";
import { CtaFinal } from "@/components/pages/CtaFinal";
import { pageMetadata } from "@/components/pages/seo";
import { lineasAcademia } from "@/content/academia";
import { pick } from "@/content/types";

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
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} />

      <Seccion id="lineas" kicker={t("lineas.kicker")} title={t("lineas.title")}>
        <Stagger className="grid gap-4 md:grid-cols-2">
          {lineasAcademia.map((l) => (
            <StaggerItem key={l.id} className="group flex h-full gap-6 rounded-xs bg-surface-raised p-8 transition-shadow hover:shadow-[var(--shadow-2)]">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface text-destacado">
                <Icono name={l.icono} />
              </span>
              <div>
                <h3 className="text-xl font-semibold">{pick(l.titulo, locale)}</h3>
                <p className="mt-2 text-[15px] text-ink-muted">{pick(l.texto, locale)}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Seccion>

      <Seccion id="calendario" tono="hundido">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-destacado">{t("calendario.kicker")}</p>
          <h2 className="mt-4 font-titular text-[clamp(28px,3.4vw,44px)] leading-[1.08]">{t("calendario.title")}</h2>
          <p className="mt-5 text-lg text-ink-muted">{t("calendario.text")}</p>
        </Reveal>
      </Seccion>

      <CtaFinal title={t("cta.title")} text={t("cta.text")} cta={t("cta.button")} tipo="academia" />
    </>
  );
}
