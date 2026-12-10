import { Stagger, StaggerItem } from "@/components/motion/Reveal";

/** Pasos numerados en fila, como una escaleta. */
export function Pasos({ pasos }: { pasos: { titulo: string; texto: string }[] }) {
  return (
    <Stagger className="grid gap-px overflow-hidden rounded-xs border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {pasos.map((p, i) => (
        <StaggerItem key={p.titulo} className="bg-surface p-7 md:p-8">
          <p className="font-titular text-5xl leading-none text-destacado tabular-nums">{String(i + 1).padStart(2, "0")}</p>
          <h3 className="mt-6 text-xl font-semibold">{p.titulo}</h3>
          <p className="mt-2 text-[15px] text-ink-muted">{p.texto}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
