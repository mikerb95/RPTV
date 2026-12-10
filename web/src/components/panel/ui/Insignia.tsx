import { clsx } from "clsx";

export type Tono = "disponible" | "uso" | "alerta" | "critico" | "inactivo" | "acento";

const TONOS: Record<Tono, { caja: string; punto: string }> = {
  disponible: { caja: "bg-estado-disponible-fondo text-estado-disponible", punto: "bg-estado-disponible" },
  uso: { caja: "bg-estado-uso-fondo text-estado-uso", punto: "bg-estado-uso" },
  alerta: { caja: "bg-estado-alerta-fondo text-estado-alerta", punto: "bg-estado-alerta" },
  critico: { caja: "bg-estado-critico-fondo text-estado-critico", punto: "bg-estado-critico" },
  inactivo: { caja: "bg-estado-inactivo-fondo text-estado-inactivo", punto: "bg-estado-inactivo" },
  acento: { caja: "bg-surface-raised text-destacado ring-1 ring-inset ring-line", punto: "bg-ambar" },
};

/** Insignia de estado: punto de color y texto (el color nunca es la única señal). */
export function Insignia({ tono = "inactivo", children, className }: { tono?: Tono; children: React.ReactNode; className?: string }) {
  const t = TONOS[tono];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-medium leading-5", t.caja, className)}>
      <span aria-hidden className={clsx("size-1.5 rounded-full", t.punto)} />
      {children}
    </span>
  );
}
