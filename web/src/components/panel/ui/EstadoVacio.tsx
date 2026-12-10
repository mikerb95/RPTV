import { Inbox, type LucideIcon } from "lucide-react";

/** Estado vacío: icono discreto, título, explicación y una acción opcional. */
export function EstadoVacio({ titulo, texto, icono: Icono = Inbox, children }: { titulo: string; texto?: string; icono?: LucideIcon; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-line px-6 py-12 text-center">
      <span aria-hidden className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-surface-raised text-destacado">
        <Icono size={20} />
      </span>
      <p className="text-[15px] font-semibold text-ink">{titulo}</p>
      {texto && <p className="mt-1 max-w-md text-sm text-ink-muted">{texto}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
