import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CookieConsent } from "@/components/legal/CookieConsent";

/** Marco del sitio público: cabecera fija, contenido y pie. El panel tiene su propio marco. */
export default async function SitioLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <Header />
      <main id="contenido" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
      <CookieConsent />
    </>
  );
}
