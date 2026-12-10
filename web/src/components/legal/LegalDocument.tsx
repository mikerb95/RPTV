import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { LEGAL_DOCS, LEGAL_VERSIONS, type LegalDocKey } from "@/lib/legal";
import { Rich, type RichLabels } from "./rich";
import { Toc } from "./Toc";
import { PrintButton } from "./PrintButton";
import { Modelo } from "./Modelo";
import { CookiePreferencesButton } from "./CookieConsent";
import type { LegalBlock, LegalDocContent, ModeloContent } from "./types";

/** Estilos de impresión: sin cabecera, pie, aviso de cookies ni adornos; texto negro sobre blanco. */
const PRINT_CSS = `@media print {
  :root, [data-theme] { --surface:#fff; --surface-raised:#fff; --ink:#000; --ink-muted:#222; --line:#bbb; --line-strong:#555; --enlace:#000; --destacado:#000; --estado-alerta:#000; --estado-alerta-fondo:#fff; color-scheme: light; }
  body > header, body > footer, .skip-link, [data-cookie-banner] { display: none !important; }
  main > header { padding: 0 0 12pt !important; border: 0 !important; }
  main > header > div[aria-hidden] { display: none !important; }
  main > header h1 { font-size: 26pt !important; }
  body { font-size: 11pt; line-height: 1.5; }
  .legal-section { break-inside: auto; }
  .legal-section h2 { break-after: avoid; }
  a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 9pt; }
  @page { margin: 18mm 16mm; }
}`;

export async function richLabels(): Promise<RichLabels> {
  const t = await getTranslations("legal");
  return {
    pending: t("common.pending"),
    toConfirm: t("common.toConfirm"),
    fields: t.raw("common.fields") as Record<string, string>,
    // Enlaces dentro del texto: título completo, para que la frase concuerde ("en la Política de...").
    docs: Object.fromEntries(LEGAL_DOCS.map((k) => [k, t(`${k}.title` as never)])),
  };
}

function Block({ b, labels, extra }: { b: LegalBlock; labels: RichLabels; extra: { modelo?: ModeloContent; prefs?: string } }) {
  if (typeof b === "string") return <p><Rich text={b} labels={labels} /></p>;
  if ("h3" in b) return <h3 className="pt-3 text-lg font-semibold text-ink"><Rich text={b.h3} labels={labels} /></h3>;
  if ("list" in b || "ol" in b) {
    const items = "list" in b ? b.list : b.ol;
    const Tag = "list" in b ? "ul" : "ol";
    return (
      <Tag className={`space-y-2 pl-6 ${"list" in b ? "list-disc marker:text-destacado" : "list-decimal marker:font-semibold marker:text-ink-muted"}`}>
        {items.map((it, i) => (
          <li key={i} className="pl-1"><Rich text={it} labels={labels} /></li>
        ))}
      </Tag>
    );
  }
  if ("note" in b)
    return (
      <p className="rounded-sm bg-surface-raised px-5 py-4 text-[16px] text-ink shadow-[var(--shadow-1)] print:border print:border-black">
        <Rich text={b.note} labels={labels} />
      </p>
    );
  if ("table" in b) {
    const { head, rows, caption } = b.table;
    // Nombres técnicos (NEXT_LOCALE, theme) en monoespaciada; etiquetas con espacios en la fuente normal.
    const rowHead = (c: string) => (/^[a-z0-9_-]+$|^[A-Z0-9_]+$/.test(c) ? "font-mono text-[13px] font-medium" : "font-semibold");
    return (
      <>
        {/* Móvil: cada fila es una tarjeta, sin desplazamiento horizontal. */}
        <ul aria-label={caption} className="space-y-3 md:hidden print:hidden">
          {rows.map((row, i) => (
            <li key={i} className="rounded-sm border border-line bg-surface-raised p-4 text-[15px] leading-snug">
              <p className={`flex items-center gap-2 text-ink ${rowHead(row[0])}`}>
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-ambar" />
                {row[0]}
              </p>
              <dl className="mt-3 space-y-2.5">
                {row.slice(1).map((c, j) => (
                  <div key={j}>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">{head[j + 1]}</dt>
                    <dd className="mt-0.5 text-ink"><Rich text={c} labels={labels} /></dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-sm border border-line md:block print:block">
          <table className="w-full border-collapse text-left text-[15px] leading-snug">
            {caption && <caption className="sr-only">{caption}</caption>}
            <thead className="bg-surface-raised">
              <tr>
                {head.map((h) => (
                  <th key={h} scope="col" className="border-b border-line px-4 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  {row.map((c, j) =>
                    j === 0 ? (
                      <th key={j} scope="row" className={`px-4 py-3 align-top ${rowHead(c)}`}>{c}</th>
                    ) : (
                      <td key={j} className="px-4 py-3 align-top text-ink-muted"><Rich text={c} labels={labels} /></td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }
  if ("modelo" in b && extra.modelo) return <Modelo m={extra.modelo} />;
  if ("prefs" in b && extra.prefs) return <div><CookiePreferencesButton label={extra.prefs} /></div>;
  return null;
}

/**
 * Plantilla de documento legal: encabezado, vigencia y versión, índice lateral pegajoso, cuerpo de ~70 caracteres e impresión.
 * Con enPanel se pinta dentro del panel interno (documentos para el personal): encabezado compacto y sin márgenes propios.
 */
export async function LegalDocument({ doc, enPanel = false }: { doc: LegalDocKey; enPanel?: boolean }) {
  const t = await getTranslations("legal");
  const format = await getFormatter();
  const content = t.raw(doc) as LegalDocContent;
  const labels = await richLabels();
  const { version, vigencia } = LEGAL_VERSIONS[doc];
  const fecha = format.dateTime(new Date(`${vigencia}T12:00:00-05:00`), { dateStyle: "long", timeZone: "America/Bogota" });
  const extra = {
    modelo: doc === "biometricos" ? (t.raw("biometricos.modelo") as ModeloContent) : undefined,
    prefs: doc === "cookies" ? t("cookies.prefsButton") : undefined,
  };

  return (
    <>
      <style>{PRINT_CSS}</style>
      {enPanel ? (
        <header className="border-b border-line pb-5">
          <h1 className="font-titular text-3xl leading-tight tracking-[-0.01em] text-ink md:text-[40px]">{content.title}</h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-ink-muted">{content.lead}</p>
        </header>
      ) : (
        <PageHeader kicker={t("common.kicker")} title={content.title} lead={content.lead} />
      )}
      <div className={enPanel ? "border-b border-line print:border-0" : "border-b border-line bg-surface-sunken print:border-0 print:bg-transparent"}>
        <div className={`flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between ${enPanel ? "" : "mx-auto max-w-[1280px] px-5 md:px-8"}`}>
          <dl className="flex flex-wrap gap-x-8 gap-y-2 text-[15px]">
            <div className="flex gap-2">
              <dt className="text-ink-muted">{t("common.version")}</dt>
              <dd className="font-semibold">{version}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-ink-muted">{t("common.effective")}</dt>
              <dd className="font-semibold"><time dateTime={vigencia}>{fecha}</time></dd>
            </div>
          </dl>
          <PrintButton label={t("common.print")} />
        </div>
      </div>

      <div className={`${enPanel ? "py-10" : "mx-auto max-w-[1280px] px-5 py-14 md:px-8 md:py-20"} lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16 print:block print:py-4`}>
        <aside className="lg:order-none">
          <Toc label={t("common.toc")} items={content.sections.map((s) => ({ id: s.id, title: s.title }))} />
        </aside>
        <article className="max-w-[70ch] text-[17px] leading-[1.7] text-ink">
          <p className="mb-12 rounded-sm bg-surface-raised px-5 py-4 text-[15px] text-ink-muted print:mb-6 print:border print:border-black">
            {t("common.languageNote")}
          </p>
          {content.sections.map((s, n) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`} className="legal-section mb-14 scroll-mt-28 print:mb-6">
              <h2 id={`${s.id}-t`} className="mb-5 flex items-baseline gap-3 font-titular text-[1.75rem] leading-tight md:text-3xl">
                <span className="text-xl tabular-nums text-destacado">{n + 1}.</span>
                <span>{s.title}</span>
              </h2>
              <div className="space-y-4 text-ink [&_p]:text-pretty">
                {s.blocks.map((b, i) => (
                  <Block key={i} b={b} labels={labels} extra={extra} />
                ))}
              </div>
            </section>
          ))}
          <nav aria-label={t("common.otherDocs")} className="mt-16 border-t border-line pt-8 print:hidden">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">{t("common.otherDocs")}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-3 text-[15px]">
              <li>
                <Link href="/legal" className="text-enlace underline decoration-1 underline-offset-4 hover:decoration-2">{t("index.short")}</Link>
              </li>
              {LEGAL_DOCS.filter((k) => k !== doc).map((k) => (
                <li key={k}>
                  <Link href={`/legal/${k}`} className="text-enlace underline decoration-1 underline-offset-4 hover:decoration-2">{t(`${k}.short`)}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </div>
    </>
  );
}
