import Image from "next/image";
import { clsx } from "clsx";

/**
 * Póster de programa. Con `foto`, el plano real de rodaje del programa con su color de marca subiendo desde abajo
 * y su logo oficial (o el nombre, si no tiene logo). Sin foto, el póster gráfico hecho con CSS.
 * Fondo siempre oscuro: el texto blanco es intencional en los dos temas.
 */
export function Poster({
  titulo,
  kicker,
  color,
  foto,
  logo,
  formato = "vertical",
  sizes = "(min-width: 1024px) 20vw, 45vw",
  className,
}: {
  titulo: string;
  kicker?: string;
  color: string;
  foto?: string;
  logo?: string | null;
  formato?: "vertical" | "horizontal";
  sizes?: string;
  className?: string;
}) {
  const nombre = (
    <p className={clsx("font-titular uppercase leading-[0.92] text-balance", formato === "vertical" ? "text-[clamp(26px,2.4vw,36px)]" : "text-[clamp(30px,4vw,56px)]")}>
      {titulo}
    </p>
  );

  if (foto) {
    return (
      <div aria-hidden className={clsx("relative isolate overflow-hidden bg-[#0b0b0c] text-white", formato === "vertical" ? "aspect-[2/3]" : "aspect-video", className)}>
        <Image src={foto} alt="" fill sizes={sizes} className="-z-10 object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.2,0,0,1)] group-hover:scale-[1.06]" />
        <div className="absolute inset-0 -z-10" style={{ background: `linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 30%, color-mix(in oklab, ${color} 55%, transparent) 62%, rgba(5,5,6,.94) 100%)` }} />
        <div className="flex h-full flex-col justify-between p-5 md:p-6">
          {kicker ? (
            <span className="self-start rounded-[2px] bg-black/55 px-2 py-1 text-[12px] font-semibold text-white backdrop-blur-sm">{kicker}</span>
          ) : (
            <span />
          )}
          {logo ? (
            <Image src={logo} alt="" width={240} height={120} className="h-auto max-h-20 w-auto max-w-[78%] object-contain object-left drop-shadow-[0_4px_18px_rgba(0,0,0,.6)]" />
          ) : (
            nombre
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={clsx("relative isolate overflow-hidden text-white", formato === "vertical" ? "aspect-[2/3]" : "aspect-video", className)}
      style={{ backgroundColor: color }}
    >
      <div className="absolute inset-0 -z-10" style={{ background: "radial-gradient(120% 80% at 85% 0%, rgba(251,176,64,.38), transparent 55%)" }} />
      <div className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,.78) 100%)" }} />
      <div className="flex h-full flex-col justify-between p-5 md:p-6">
        <span className="text-[13px] font-semibold text-white/80">RPTV</span>
        <div>
          {kicker && <p className="mb-2 text-[13px] font-semibold text-[#fbb040]">{kicker}</p>}
          {nombre}
        </div>
      </div>
    </div>
  );
}
