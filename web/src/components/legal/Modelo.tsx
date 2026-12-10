import type { ModeloContent } from "./types";

/** Modelo imprimible de autorización de datos biométricos: casillas y líneas para diligenciar a mano. */
export function Modelo({ m }: { m: ModeloContent }) {
  return (
    <div className="modelo-autorizacion my-8 rounded-sm border border-line-strong bg-surface p-6 md:p-8 print:break-before-page print:border-black print:p-0">
      <p className="text-center font-titular text-2xl leading-tight">{m.title}</p>
      <p className="mt-5">{m.intro}</p>
      <dl className="mt-6 space-y-5">
        {m.fields.map((f) => (
          <div key={f} className="grid gap-1 sm:grid-cols-[12rem_1fr] sm:items-end">
            <dt className="text-[15px] font-semibold">{f}</dt>
            <dd aria-hidden className="h-7 border-b border-line-strong print:border-black" />
          </div>
        ))}
      </dl>
      <ul className="mt-8 space-y-3">
        {m.options.map((o) => (
          <li key={o} className="flex gap-3">
            <span aria-hidden className="mt-1 size-4 shrink-0 rounded-xs border border-line-strong print:border-black" />
            <span>{o}</span>
          </li>
        ))}
      </ul>
      <p className="mt-8">{m.closing}</p>
      <div className="mt-14 grid gap-10 sm:grid-cols-2">
        <p className="border-t border-line-strong pt-2 text-sm print:border-black">{m.signature}</p>
      </div>
    </div>
  );
}
