import Image from "next/image";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";

/**
 * Pasos en fila, como una escaleta: el orden lo da la lectura, sin numeración.
 * Con `fotos`, cada paso muestra un plano real del trabajo (se reparten en orden y se repiten si faltan).
 */
export function Pasos({ pasos, fotos }: { pasos: { titulo: string; texto: string }[]; fotos?: string[] }) {
  if (fotos?.length) {
    return (
      <Stagger className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {pasos.map((p, i) => (
          <StaggerItem key={p.titulo} className="group">
            <div className="relative aspect-[4/5] overflow-hidden bg-surface-raised">
              <Image
                src={fotos[i % fotos.length]}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.2,0,0,1)] motion-safe:group-hover:scale-[1.06]"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
              <h3 className="absolute inset-x-0 bottom-0 p-6 font-titular text-3xl uppercase leading-[0.95] text-white">{p.titulo}</h3>
            </div>
            <p className="mt-4 text-[15px] text-ink-muted">{p.texto}</p>
          </StaggerItem>
        ))}
      </Stagger>
    );
  }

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
