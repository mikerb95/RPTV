import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";

/** Migas de pan del panel. La última es la página actual (sin enlace, con aria-current). */
export async function Migas({ items }: { items: { label: string; href?: StaticPathname }[] }) {
  const t = await getTranslations("panel.ui");
  return (
    <nav aria-label={t("migas")} className="mb-2">
      <ol className="flex flex-wrap items-center gap-1 text-[13px] text-ink-muted">
        {items.map((item, i) => {
          const ultima = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1">
              {i > 0 && <ChevronRight aria-hidden size={13} className="opacity-60" />}
              {item.href && !ultima ? (
                <Link href={item.href} className="hover:text-ink hover:underline hover:underline-offset-4">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={ultima ? "page" : undefined} className={ultima ? "text-ink" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
