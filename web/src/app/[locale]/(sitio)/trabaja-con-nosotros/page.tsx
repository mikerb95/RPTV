import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Seccion, CONTENEDOR } from "@/components/pages/Seccion";
import { FormularioHojaDeVida } from "@/components/pages/forms/FormularioHojaDeVida";
import { pageMetadata } from "@/components/pages/seo";
import { AREAS_EMPLEO } from "@/content/formularios";
import { FOTO_PAGINA } from "@/content/medios";

export async function generateMetadata({ params }: PageProps<"/[locale]/trabaja-con-nosotros">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.trabaja.meta" });
  return pageMetadata(locale, "/trabaja-con-nosotros", t("title"), t("description"));
}

export default async function TrabajaPage({ params }: PageProps<"/[locale]/trabaja-con-nosotros">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "site" });
  const areas = AREAS_EMPLEO.filter((a) => a !== "otra");

  return (
    <>
      <PageHeader kicker={t("trabaja.kicker")} title={t("trabaja.title")} lead={t("trabaja.lead")} foto={FOTO_PAGINA.trabaja} posicion="center 25%" />

      <Seccion id="areas" kicker={t("trabaja.areas.kicker")} title={t("trabaja.areas.title")}>
        <Stagger className="flex flex-wrap gap-3">
          {areas.map((a) => (
            <StaggerItem key={a} className="rounded-full border border-line px-5 py-2.5 text-[15px]">
              {t(`forms.areas.${a}`)}
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-12 max-w-2xl rounded-xs bg-surface-raised p-7">
          <h3 className="flex items-center gap-3 font-semibold">
            {t("trabaja.vacantes.title")}
          </h3>
          <p className="mt-2 text-[15px] text-ink-muted">{t("trabaja.vacantes.text")}</p>
        </Reveal>
      </Seccion>

      <section aria-labelledby="hoja" className="border-t border-line bg-surface-sunken py-20 md:py-28">
        <div className={`${CONTENEDOR} grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <Reveal>
            <h2 id="hoja" className="font-titular text-[clamp(2.2rem,4.2vw,3.8rem)] uppercase leading-[0.92]">
              {t("trabaja.form.title")}
            </h2>
            <p className="mt-5 text-lg text-ink-muted">{t("trabaja.form.text")}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <FormularioHojaDeVida />
          </Reveal>
        </div>
      </section>
    </>
  );
}
