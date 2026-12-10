"use client";

import { useEffect, useState } from "react";

/** Índice lateral pegajoso: resalta la sección visible. En móvil es un desplegable al inicio del documento. */
export function Toc({ items, label }: { items: { id: string; title: string }[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [items]);

  const list = (
    <ol className="space-y-1 text-[15px] leading-snug">
      {items.map((item, n) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={active === item.id ? "location" : undefined}
            className="group flex gap-3 rounded-xs px-2 py-1.5 text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink aria-[current=location]:bg-surface-raised aria-[current=location]:text-ink"
          >
            <span className="w-5 shrink-0 tabular-nums text-ink-muted group-aria-[current=location]:text-destacado">{n + 1}.</span>
            <span>{item.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <details className="mb-10 rounded-sm border border-line bg-surface-raised p-4 lg:hidden print:hidden">
        <summary className="cursor-pointer font-semibold">{label}</summary>
        <nav aria-label={label} className="mt-3">
          {list}
        </nav>
      </details>
      <nav aria-label={label} className="sticky top-28 hidden max-h-[calc(100vh-8rem)] overflow-y-auto pb-6 lg:block print:hidden">
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">{label}</p>
        {list}
      </nav>
    </>
  );
}
