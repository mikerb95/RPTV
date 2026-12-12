import Image from "next/image";
import { SplitHeading, Reveal } from "@/components/motion/Reveal";
import s from "./PageHeader.module.css";

/**
 * Encabezado de página interna. Con `foto`, un plano real de RPTV a sangre (siempre oscuro, como el hero de la
 * portada) y la cabecera del sitio pasa a tinta clara encima. Sin foto, el encabezado sobrio de siempre.
 */
export function PageHeader({
  kicker,
  title,
  lead,
  foto,
  posicion = "center",
  children,
}: {
  kicker?: string;
  title: string;
  lead?: string;
  foto?: string;
  /** object-position de la foto, para no cortar caras. */
  posicion?: string;
  children?: React.ReactNode;
}) {
  if (foto) {
    return (
      <header data-cabecera-oscura data-theme="dark" className="relative isolate flex min-h-[68svh] items-end overflow-hidden bg-[#050506] text-white md:min-h-[78svh]">
        <div aria-hidden className="absolute inset-0 -z-10">
          <Image src={foto} alt="" fill priority sizes="100vw" className={`${s.foto} object-cover`} style={{ objectPosition: posicion }} />
          <div className={s.velo} />
          <div className={s.grano} />
        </div>
        <div className="mx-auto w-full max-w-[1280px] px-5 pt-36 pb-14 md:px-8 md:pb-20">
          {kicker && (
            <p className="mb-5 flex items-center gap-2.5 text-sm font-semibold text-ambar">
              <span aria-hidden className="size-2 rounded-full bg-ambar" />
              {kicker}
            </p>
          )}
          <SplitHeading
            as="h1"
            text={title}
            className="max-w-[16ch] font-titular text-[clamp(2.8rem,6.4vw,6.4rem)] uppercase leading-[0.9] [text-wrap:balance]"
          />
          {lead && (
            <Reveal delay={0.25}>
              <p className="mt-7 max-w-[54ch] text-lg leading-relaxed text-white/85 md:text-xl">{lead}</p>
            </Reveal>
          )}
          {children}
        </div>
      </header>
    );
  }

  return (
    <header className="relative overflow-hidden border-b border-line pt-36 pb-16 md:pt-44 md:pb-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(251,176,64,.55), rgba(251,176,64,0) 65%)" }}
      />
      <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
        {kicker && <p className="mb-5 text-sm font-semibold text-destacado">{kicker}</p>}
        <SplitHeading as="h1" text={title} className="max-w-4xl font-titular text-5xl leading-[1.04] tracking-[-0.015em] md:text-7xl" />
        {lead && (
          <Reveal delay={0.25}>
            <p className="mt-6 max-w-2xl text-lg text-ink-muted md:text-xl">{lead}</p>
          </Reveal>
        )}
        {children}
      </div>
    </header>
  );
}
