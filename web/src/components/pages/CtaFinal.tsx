import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import type { TipoProyecto } from "@/content/formularios";
import { CONTENEDOR } from "./Seccion";

/** Llamado final: titular grande y una sola acción. */
export function CtaFinal({ title, text, cta, tipo }: { title: string; text?: string; cta: string; tipo?: TipoProyecto }) {
  return (
    <section className="relative overflow-hidden border-t border-line py-24 md:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-50%] left-1/2 size-[720px] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(251,176,64,.6), rgba(251,176,64,0) 65%)" }}
      />
      <Reveal className={`${CONTENEDOR} relative text-center`}>
        <h2 className="mx-auto max-w-3xl font-titular text-[clamp(32px,4.6vw,60px)] leading-[1.05] tracking-[-0.015em] text-balance">{title}</h2>
        {text && <p className="mx-auto mt-5 max-w-xl text-lg text-ink-muted">{text}</p>}
        <Link
          href={tipo ? { pathname: "/contacto", query: { tipo } } : "/contacto"}
          className={`${buttonClass("primario", "lg")} group mt-10`}
        >
          {cta}
          <ArrowRight aria-hidden size={18} className="transition-transform motion-safe:group-hover:translate-x-1" />
        </Link>
      </Reveal>
    </section>
  );
}
