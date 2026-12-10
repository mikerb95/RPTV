import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SmoothScroll } from "@/components/portada/SmoothScroll";
import { VideoProvider } from "@/components/portada/VideoModal";
import { Hero } from "@/components/portada/Hero";
import { Manifiesto } from "@/components/portada/Manifiesto";
import { Cifras } from "@/components/portada/Cifras";
import { Producciones } from "@/components/portada/Producciones";
import { Proceso } from "@/components/portada/Proceso";
import { Episodios } from "@/components/portada/Episodios";
import { Clientes } from "@/components/portada/Clientes";
import { Director } from "@/components/portada/Director";
import { Cierre } from "@/components/portada/Cierre";
import { ultimosEpisodios } from "@/components/portada/episodios";
import { aniosTrayectoria } from "@/lib/site-config";

// Los episodios vienen del RSS de YouTube: la portada se regenera cada hora.
export const revalidate = 3600;

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.meta" });
  return { title: { absolute: t("title") }, description: t("description", { anios: aniosTrayectoria() }) };
}

/** Portada "Al aire": cada sección muestra material real de RPTV (videos, rodajes, programas, clientes). */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const episodios = await ultimosEpisodios(8);
  return (
    <VideoProvider>
      <SmoothScroll />
      <Hero />
      <Manifiesto />
      <Cifras />
      <Producciones />
      <Proceso />
      <Episodios items={episodios} ahora={new Date().toISOString()} />
      <Clientes />
      <Director />
      <Cierre />
    </VideoProvider>
  );
}
