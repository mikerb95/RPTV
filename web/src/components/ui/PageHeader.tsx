import { SplitHeading, Reveal } from "@/components/motion/Reveal";

/** Encabezado estándar de página interna: antetítulo, titular revelado y entradilla. */
export function PageHeader({ kicker, title, lead }: { kicker?: string; title: string; lead?: string }) {
  return (
    <header className="relative overflow-hidden border-b border-line pt-36 pb-16 md:pt-44 md:pb-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(251,176,64,.55), rgba(251,176,64,0) 65%)" }}
      />
      <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
        {kicker && <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-destacado">{kicker}</p>}
        <SplitHeading as="h1" text={title} className="max-w-4xl font-titular text-5xl leading-[1.04] tracking-[-0.015em] md:text-7xl" />
        {lead && (
          <Reveal delay={0.25}>
            <p className="mt-6 max-w-2xl text-lg text-ink-muted md:text-xl">{lead}</p>
          </Reveal>
        )}
      </div>
    </header>
  );
}
