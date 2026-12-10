import { setRequestLocale } from "next-intl/server";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { legalMetadata } from "@/components/legal/meta";

export async function generateMetadata({ params }: PageProps<"/[locale]/legal/cookies">) {
  const { locale } = await params;
  return legalMetadata(locale, "/legal/cookies", "cookies");
}

export default async function Page({ params }: PageProps<"/[locale]/legal/cookies">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalDocument doc="cookies" />;
}
