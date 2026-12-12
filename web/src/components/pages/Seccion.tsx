import { clsx } from "clsx";
import { Reveal } from "@/components/motion/Reveal";

export const CONTENEDOR = "mx-auto w-full max-w-[1280px] px-5 md:px-8";

/** Sección de página interna con antetítulo y título opcionales. */
export function Seccion({
  id,
  kicker,
  title,
  lead,
  tono = "base",
  className,
  children,
}: {
  id?: string;
  kicker?: string;
  title?: string;
  lead?: string;
  tono?: "base" | "elevado" | "hundido";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={title && id ? `${id}-titulo` : undefined}
      className={clsx(
        "py-20 md:py-28",
        tono === "elevado" && "bg-surface-raised",
        tono === "hundido" && "bg-surface-sunken",
        className,
      )}
    >
      <div className={CONTENEDOR}>
        {(kicker || title) && (
          <Reveal className="mb-12 max-w-3xl md:mb-16">
            {kicker && <p className="mb-5 flex items-center gap-2.5 text-sm font-semibold text-destacado"><span aria-hidden className="size-2 rounded-full bg-ambar" />{kicker}</p>}
            {title && (
              <h2 id={id ? `${id}-titulo` : undefined} className="font-titular text-[clamp(2.4rem,5vw,4.6rem)] uppercase leading-[0.9] text-balance">
                {title}
              </h2>
            )}
            {lead && <p className="mt-5 text-lg text-ink-muted">{lead}</p>}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
