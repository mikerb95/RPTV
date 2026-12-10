"use client";

import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

/** ES / EN. Conserva la página actual con su URL traducida. */
export function LocaleSwitcher({ className = "" }: { className?: string }) {
  const t = useTranslations("common.locale");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [pending, start] = useTransition();

  return (
    <div role="group" aria-label={t("label")} className={`flex items-center gap-1 text-sm ${className}`}>
      {routing.locales.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden className="text-ink-muted">/</span>}
          <button
            type="button"
            lang={l}
            disabled={pending || l === locale}
            aria-current={l === locale ? "true" : undefined}
            aria-label={t(l)}
            onClick={() =>
              start(() => {
                // @ts-expect-error params coinciden con la ruta actual
                router.replace({ pathname, params }, { locale: l, scroll: false });
              })
            }
            className={l === locale ? "font-semibold text-ink" : "text-ink-muted hover:text-ink"}
          >
            {l.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );
}
