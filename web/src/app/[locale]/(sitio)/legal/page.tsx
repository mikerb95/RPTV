import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { legalMetadata } from "@/components/legal/meta";
import { LEGAL_DOCS, LEGAL_VERSIONS } from "@/lib/legal";
import { siteConfig } from "@/lib/site-config";

export async function generateMetadata({ params }: PageProps<"/[locale]/legal">) {
  const { locale } = await params;
  return legalMetadata(locale, "/legal", "index");
}

export default async function LegalIndexPage({ params }: PageProps<"/[locale]/legal">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");
  const format = await getFormatter();

  return (
    <>
      <PageHeader kicker={t("common.kicker")} title={t("index.title")} lead={t("index.lead")} />
      <section aria-labelledby="docs-t" className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <h2 id="docs-t" className="sr-only">{t("index.docsTitle")}</h2>
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {LEGAL_DOCS.map((k) => {
            const { version, vigencia } = LEGAL_VERSIONS[k];
            const fecha = format.dateTime(new Date(`${vigencia}T12:00:00-05:00`), { dateStyle: "medium", timeZone: "America/Bogota" });
            return (
              <li key={k}>
                <Link
                  href={`/legal/${k}`}
                  className="group flex h-full flex-col rounded-md border border-line bg-surface-raised p-6 shadow-[var(--shadow-1)] transition-colors hover:border-line-strong hover:bg-surface-sunken"
                >
                  <span className="flex items-start justify-between gap-4">
                    <span className="flex items-center gap-2.5 font-titular text-2xl leading-tight">
                      <span aria-hidden className="size-2 shrink-0 rounded-full bg-ambar" />
                      {t(`${k}.short`)}
                    </span>
                    <ArrowUpRight aria-hidden className="size-5 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-destacado" />
                  </span>
                  <span className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-muted">{t(`${k}.summary`)}</span>
                  <span className="mt-6 text-sm text-ink-muted">
                    {t("common.version")} {version} · <time dateTime={vigencia}>{fecha}</time>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-16 grid gap-8 rounded-md bg-surface-raised p-8 md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <div className="max-w-[60ch]">
            <h2 className="font-titular text-3xl leading-tight">{t("index.contactTitle")}</h2>
            <p className="mt-3 text-ink-muted">{t("index.contactBody")}</p>
          </div>
          <a
            href={`mailto:${siteConfig.privacyEmail}`}
            className="inline-flex items-center justify-center rounded-xs bg-accion px-6 py-3 font-semibold text-on-accion transition-colors hover:bg-accion-hover"
          >
            {siteConfig.privacyEmail}
          </a>
        </div>
        <p className="mt-8 max-w-[70ch] text-sm text-ink-muted">{t("index.reviewNote")}</p>
      </section>
    </>
  );
}
