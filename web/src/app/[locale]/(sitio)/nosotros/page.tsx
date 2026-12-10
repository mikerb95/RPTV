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
      <PageHeader kicker={t("nosotros.kicker")} title={t("nosotros.title")} lead={t("nosotros.lead")} />

      <section aria-labelledby="premios" className={`${CONTENEDOR} py-20 md:py-28`}>
        <Reveal className="max-w-3xl">
          <h2 id="premios" className="font-titular text-[clamp(28px,3.4vw,44px)] leading-[1.08]">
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
            {/* PENDIENTE: retrato real de Rafael Poveda (4:5). */}
            <div aria-hidden className="relative aspect-[4/5] max-w-md overflow-hidden bg-[#161618]">
              <div className="absolute inset-0" style={{ background: "radial-gradient(70% 55% at 50% 38%, rgba(251,176,64,.35), transparent 70%)" }} />
              <span className="absolute inset-0 flex items-center justify-center font-titular text-[9rem] leading-none text-white/85">RP</span>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-destacado">{pick(director.cargo, locale)}</p>
            <h2 className="mt-4 font-titular text-[clamp(32px,4vw,52px)] leading-[1.05]">{director.nombre}</h2>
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
          {principios.map((p, i) => (
            <StaggerItem key={p.titulo.es} className="grid grid-cols-[3rem_1fr] gap-4">
              <span className="font-titular text-3xl leading-none text-destacado tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-xl font-semibold">{pick(p.titulo, locale)}</h3>
                <p className="mt-2 text-[15px] text-ink-muted">{pick(p.texto, locale)}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Seccion>

      <BandaCifras
        label={t("nosotros.audiencia")}
        cifras={cifrasAudiencia.map((c) => ({ valor: c.valor, texto: pick(c.texto, locale) }))}
        nota={t("cifrasNota", { fecha: pick(FECHA_CORTE_CIFRAS, locale) })}
      />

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
