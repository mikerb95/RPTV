import { Stagger, StaggerItem } from "@/components/motion/Reveal";

/** Pasos en fila, como una escaleta: el orden lo da la lectura, sin numeración. */
export function Pasos({ pasos }: { pasos: { titulo: string; texto: string }[] }) {
  return (
    <Stagger className="grid gap-px overflow-hidden rounded-xs border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {pasos.map((p) => (
        <StaggerItem key={p.titulo} className="bg-surface p-7 md:p-8">
          <h3 className="font-titular text-3xl uppercase leading-[0.95]">{p.titulo}</h3>
          <p className="mt-2 text-[15px] text-ink-muted">{p.texto}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
