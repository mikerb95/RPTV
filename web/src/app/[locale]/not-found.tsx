import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { buttonClass } from "@/components/ui/Button";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal.errors.notFound");
  return { title: t("metaTitle"), robots: { index: false } };
}

const SUGERENCIAS: { href: StaticPathname; key: "producciones" | "servicios" | "agencia" | "legal" }[] = [
  { href: "/producciones", key: "producciones" },
  { href: "/servicios", key: "servicios" },
  { href: "/agencia", key: "agencia" },
  { href: "/legal", key: "legal" },
];

/** 404 localizado con el marco del sitio. Lo muestran notFound() y las rutas inexistentes bajo /[locale]. */
export default async function NotFound() {
  const t = await getTranslations("legal.errors");

  return (
    <>
      <Header />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <section className="relative overflow-hidden border-b border-line pt-36 pb-20 md:pt-48 md:pb-28">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full opacity-40 blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(251,176,64,.55), rgba(251,176,64,0) 65%)" }}
          />
          <div aria-hidden className="pointer-events-none absolute right-5 bottom-6 select-none font-serif text-[9rem] leading-none text-line md:right-12 md:text-[16rem]">
            404
          </div>
          <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
            <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-destacado">
              <span aria-hidden className="size-2 rounded-full bg-envivo motion-safe:animate-pulse" />
              {t("kicker", { code: 404 })}
            </p>
            <h1 className="max-w-3xl font-serif text-5xl leading-[1.04] tracking-[-0.015em] text-balance md:text-7xl">{t("notFound.title")}</h1>
            <p className="mt-6 max-w-[60ch] text-lg text-ink-muted md:text-xl">{t("notFound.body")}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/" className={buttonClass("primario", "lg")}>{t("notFound.home")}</Link>
              <Link href="/contacto" className={buttonClass("secundario", "lg")}>{t("notFound.contact")}</Link>
            </div>
          </div>
        </section>
        <nav aria-labelledby="sugerencias-t" className="mx-auto max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
          <h2 id="sugerencias-t" className="mb-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">{t("notFound.suggestions")}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUGERENCIAS.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="flex items-center gap-3 rounded-md border border-line bg-surface-raised px-5 py-4 font-serif text-xl transition-colors hover:border-line-strong hover:text-destacado"
                >
                  <span aria-hidden className="size-2 rounded-full bg-ambar" />
                  {t(`notFound.${s.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <Footer />
    </>
  );
}
