import { setRequestLocale } from "next-intl/server";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { legalMetadata } from "@/components/legal/meta";

export async function generateMetadata({ params }: PageProps<"/[locale]/legal/privacidad">) {
  const { locale } = await params;
  return legalMetadata(locale, "/legal/privacidad", "privacidad");
}

export default async function Page({ params }: PageProps<"/[locale]/legal/privacidad">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalDocument doc="privacidad" />;
}
