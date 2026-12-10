"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { Logo } from "@/components/site/Logo";

/** Error de una página bajo /[locale]. Conserva <html>, tema e idioma del layout raíz. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("legal.errors");
  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="contenido" tabIndex={-1} className="relative flex min-h-dvh flex-col overflow-hidden outline-none">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(251,176,64,.55), rgba(251,176,64,0) 65%)" }}
      />
      <div className="relative mx-auto w-full max-w-[1280px] px-5 pt-8 md:px-8">
        <Link href="/" aria-label="Rafael Poveda Televisión" className="inline-block">
          <Logo height={48} />
        </Link>
      </div>
      <div className="relative mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 py-20 md:px-8">
        <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-destacado">
          <span aria-hidden className="size-2 rounded-full bg-envivo" />
          {t("kicker", { code: 500 })}
        </p>
        <h1 className="max-w-3xl font-titular text-5xl leading-[1.04] tracking-[-0.015em] text-balance md:text-7xl">{t("error.title")}</h1>
        <p role="alert" className="mt-6 max-w-[60ch] text-lg text-ink-muted md:text-xl">{t("error.body")}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <button type="button" onClick={() => retry()} className={buttonClass("primario", "lg")}>
            <RotateCcw aria-hidden className="size-4" />
            {t("error.retry")}
          </button>
          <Link href="/" className={buttonClass("secundario", "lg")}>{t("error.home")}</Link>
        </div>
        {digest && (
          <p className="mt-10 text-sm text-ink-muted">
            {t("error.digest")}: <code className="font-mono">{digest}</code>
          </p>
        )}
      </div>
    </main>
  );
}
