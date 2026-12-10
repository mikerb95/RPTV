import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { VideoFachada } from "@/components/pages/VideoFachada";
import { Poster } from "@/components/pages/Poster";
import { CONTENEDOR } from "@/components/pages/Seccion";
import { CtaFinal } from "@/components/pages/CtaFinal";
import { JsonLd } from "@/components/pages/JsonLd";
import { organizacionLd } from "@/components/pages/organizacion";
import { absoluteUrl, pageMetadata } from "@/components/pages/seo";
import { getProduccion, producciones } from "@/content/producciones";
import { pick } from "@/content/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return producciones.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/producciones/[slug]">) {
  const { locale, slug } = await params;
  const p = getProduccion(slug);
  if (!p) return {};
  return pageMetadata(locale, { pathname: "/producciones/[slug]", params: { slug } }, p.titulo, pick(p.logline, locale));
}

export default async function FichaPage({ params }: PageProps<"/[locale]/producciones/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const p = getProduccion(slug);
  if (!p) notFound();
  const t = await getTranslations({ locale, namespace: "site" });
  const tipo = t(`producciones.tipos.${p.tipos[0]}`);
  const pendiente = t("ficha.pendiente");

  const datos: { label: string; valor: string }[] = [
    { label: t("ficha.formato"), valor: pick(p.formato, locale) },
    { label: t("ficha.generos"), valor: p.tipos.map((tp) => t(`producciones.tipos.${tp}`)).join(", ") },
    { label: t("ficha.temporadas"), valor: p.temporadas ? pick(p.temporadas, locale) : pendiente },
    { label: t("ficha.emision"), valor: p.emision ? pick(p.emision, locale) : pendiente },
    { label: t("ficha.estreno"), valor: p.estreno ? String(p.estreno) : pendiente },
  ];
  const otras = producciones.filter((o) => o.slug !== p.slug);
  const url = absoluteUrl(locale, { pathname: "/producciones/[slug]", params: { slug } });

  return (
    <>
      <PageHeader kicker={tipo} title={p.titulo} lead={pick(p.logline, locale)} />

      <div className={`${CONTENEDOR} pt-10`}>
        <Link href="/producciones" className="inline-flex items-center gap-2 text-[15px] text-ink-muted hover:text-ink">
          <ArrowLeft aria-hidden size={16} />
          {t("ficha.volver")}
        </Link>
      </div>

      <section aria-label={t("ficha.video.label")} className={`${CONTENEDOR} pt-8`}>
        <Reveal>
          <VideoFachada youtubeId={p.youtubeId} titulo={p.titulo} kicker={tipo} color={p.color} />
        </Reveal>
      </section>

      <div className={`${CONTENEDOR} grid gap-14 py-16 md:py-24 lg:grid-cols-[1.6fr_1fr] lg:gap-20`}>
        <section aria-labelledby="sinopsis">
          <Reveal>
            <h2 id="sinopsis" className="font-serif text-[clamp(28px,3vw,40px)] leading-tight">
              {t("ficha.sinopsis")}
            </h2>
            <div className="mt-6 flex max-w-[68ch] flex-col gap-5 text-lg leading-relaxed">
              {pick(p.sinopsis, locale).map((par) => (
                <p key={par}>{par}</p>
              ))}
            </div>
          </Reveal>
          {p.dato && (
            <Reveal delay={0.1} className="mt-12 inline-flex flex-col rounded-xs bg-surface-raised px-8 py-6">
              <span className="font-serif text-6xl leading-none text-destacado">{p.dato.valor}</span>
              <span className="mt-2 text-[15px] text-ink-muted">{pick(p.dato.texto, locale)}</span>
            </Reveal>
          )}
        </section>

        <aside aria-labelledby="ficha-tecnica" className="flex flex-col gap-10">
          <Reveal>
            <h2 id="ficha-tecnica" className="text-xs font-semibold uppercase tracking-[0.16em] text-destacado">
              {t("ficha.tecnica")}
            </h2>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {datos.map((d) => (
                <div key={d.label} className="grid grid-cols-[9rem_1fr] gap-4 py-4">
                  <dt className="text-[14px] text-ink-muted">{d.label}</dt>
                  <dd className={d.valor === pendiente ? "text-[15px] italic text-ink-muted" : "text-[15px]"}>{d.valor}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-destacado">{t("ficha.creditos")}</h2>
            <dl className="mt-5 flex flex-col gap-4">
              {p.creditos.map((c) => (
                <div key={c.nombre + c.rol.es}>
                  <dt className="text-[13px] uppercase tracking-[0.08em] text-ink-muted">{pick(c.rol, locale)}</dt>
                  <dd className="font-serif text-xl">{c.nombre}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </aside>
      </div>

      <section aria-labelledby="otras" className="border-t border-line bg-surface-sunken py-16 md:py-24">
        <div className={CONTENEDOR}>
          <h2 id="otras" className="font-serif text-[clamp(26px,2.6vw,36px)]">
            {t("ficha.otras")}
          </h2>
          <Stagger className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {otras.map((o) => (
              <StaggerItem key={o.slug}>
                <Link href={{ pathname: "/producciones/[slug]", params: { slug: o.slug } }} className="group block">
                  <div className="overflow-hidden">
                    <div className="transition-transform duration-700 motion-safe:group-hover:scale-[1.04]">
                      <Poster titulo={o.titulo} kicker={t(`producciones.tipos.${o.tipos[0]}`)} color={o.color} />
                    </div>
                  </div>
                  <span className="mt-3 block font-serif text-xl group-hover:text-destacado">{o.titulo}</span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaFinal title={t("ficha.cta.title")} text={t("ficha.cta.text")} cta={t("ficha.cta.button")} tipo="programa" />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "TVSeries",
              name: p.titulo,
              description: pick(p.logline, locale),
              genre: p.tipos.map((tp) => t(`producciones.tipos.${tp}`)),
              url,
              inLanguage: "es",
              productionCompany: { "@id": organizacionLd()["@id"] },
              ...(p.estreno ? { startDate: String(p.estreno) } : {}),
              ...(p.youtubeId ? { trailer: { "@type": "VideoObject", name: p.titulo, embedUrl: `https://www.youtube-nocookie.com/embed/${p.youtubeId}`, thumbnailUrl: `https://i.ytimg.com/vi/${p.youtubeId}/hqdefault.jpg` } } : {}),
            },
            organizacionLd(),
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: t("producciones.title"), item: absoluteUrl(locale, "/producciones") },
                { "@type": "ListItem", position: 2, name: p.titulo, item: url },
              ],
            },
          ],
        }}
      />
    </>
  );
}
