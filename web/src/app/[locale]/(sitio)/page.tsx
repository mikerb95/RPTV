import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/Hero";
import { Cifras } from "@/components/home/Cifras";
import { Producciones } from "@/components/home/Producciones";
import { Servicios } from "@/components/home/Servicios";
import { Proceso } from "@/components/home/Proceso";
import { Cierre } from "@/components/home/Cierre";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.meta" });
  // Título absoluto: la portada no lleva el sufijo "· RPTV" de las páginas internas.
  return { title: { absolute: t("title") }, description: t("description"), alternates: { languages: { es: "/es", en: "/en" } } };
}

/** Portada: hero al aire, cifras, producciones, servicios, proceso y cierre para cotizar. */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <Hero />
      <Cifras />
      <Producciones />
      <Servicios />
      <Proceso />
      <Cierre />
    </>
  );
}
