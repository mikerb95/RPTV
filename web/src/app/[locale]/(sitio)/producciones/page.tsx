import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { CatalogoProducciones, type ItemCatalogo } from "@/components/pages/CatalogoProducciones";
import { CONTENEDOR } from "@/components/pages/Seccion";
import { CtaFinal } from "@/components/pages/CtaFinal";
import { JsonLd } from "@/components/pages/JsonLd";
import { absoluteUrl, pageMetadata } from "@/components/pages/seo";
import { producciones, TIPOS } from "@/content/producciones";
import { pick } from "@/content/types";
import { FOTO_PAGINA } from "@/content/medios";

export async function generateMetadata({ params }: PageProps<"/[locale]/producciones">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.producciones.meta" });
  return pageMetadata(locale, "/producciones", t("title"), t("description"));
}

export default async function ProduccionesPage({ params }: PageProps<"/[locale]/producciones">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "site.producciones" });
  const items: ItemCatalogo[] = producciones.map((p) => ({
    slug: p.slug,
    titulo: p.titulo,
    tipos: p.tipos,
    color: p.color,
    logline: pick(p.logline, locale),
    formato: pick(p.formato, locale),
    foto: p.foto,
    logo: p.logo,
  }));

  return (
    <>
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} foto={FOTO_PAGINA.producciones} />
      <section aria-label={t("catalogo")} className={`${CONTENEDOR} py-16 md:py-24`}>
        <CatalogoProducciones items={items} tipos={TIPOS} />
      </section>
      <CtaFinal title={t("cta.title")} text={t("cta.text")} cta={t("cta.button")} tipo="programa" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: t("title"),
          itemListElement: producciones.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(locale, { pathname: "/producciones/[slug]", params: { slug: p.slug } }),
            name: p.titulo,
          })),
        }}
      />
    </>
  );
}
