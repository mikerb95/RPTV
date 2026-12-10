import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { CONTENEDOR } from "./Seccion";

/** Banda ámbar de la marca con cifras grandes. Una por página como máximo. */
export function BandaCifras({ label, cifras, nota }: { label: string; cifras: { valor: string; texto: string }[]; nota?: string }) {
  return (
    <section aria-label={label} className="bg-banda text-on-banda">
      <div className={`${CONTENEDOR} py-14 md:py-20`}>
        <Stagger className={`grid grid-cols-2 gap-x-6 gap-y-10 ${cifras.length > 2 ? "lg:grid-cols-4" : "md:max-w-3xl"}`}>
          {cifras.map((c) => (
            <StaggerItem key={c.texto}>
              <p className="font-titular text-[clamp(32px,3.6vw,56px)] leading-none whitespace-nowrap tracking-[-0.02em] tabular-nums">{c.valor}</p>
              <p className="mt-3 max-w-[22ch] text-[15px] font-medium leading-snug">{c.texto}</p>
            </StaggerItem>
          ))}
        </Stagger>
        {nota && <p className="mt-10 text-[13px] opacity-80">{nota}</p>}
      </div>
    </section>
  );
}
