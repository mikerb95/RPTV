import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import type { TipoProyecto } from "@/content/formularios";
import { CONTENEDOR } from "./Seccion";

/** Llamado final sobre un plano real de rodaje (siempre oscuro): titular grande y una sola acción. */
export function CtaFinal({
  title,
  text,
  cta,
  tipo,
  foto = "/media/fotos/dolly-set.jpg",
}: {
  title: string;
  text?: string;
  cta: string;
  tipo?: TipoProyecto;
  foto?: string;
}) {
  return (
    <section data-theme="dark" className="relative isolate overflow-hidden bg-[#050506] py-28 text-white md:py-40">
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image src={foto} alt="" fill sizes="100vw" className="object-cover opacity-55" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_50%_100%,rgba(251,176,64,.28),transparent_70%),linear-gradient(180deg,rgba(5,5,6,.9),rgba(5,5,6,.55)_45%,rgba(5,5,6,.92))]" />
      </div>
      <Reveal className={`${CONTENEDOR} relative text-center`}>
        <h2 className="mx-auto max-w-[18ch] font-titular text-[clamp(2.6rem,6vw,5.6rem)] uppercase leading-[0.9] text-balance">{title}</h2>
        {text && <p className="mx-auto mt-6 max-w-xl text-lg text-white/80">{text}</p>}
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
