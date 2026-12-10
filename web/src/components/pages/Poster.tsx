import { clsx } from "clsx";

/**
 * Póster de programa hecho con CSS (sin foto mientras RPTV no entregue arte).
 * Fondo fijo oscuro con el color del programa: el texto blanco es intencional en los dos temas.
 */
export function Poster({
  titulo,
  kicker,
  color,
  formato = "vertical",
  className,
}: {
  titulo: string;
  kicker?: string;
  color: string;
  formato?: "vertical" | "horizontal";
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={clsx("relative isolate overflow-hidden text-white", formato === "vertical" ? "aspect-[2/3]" : "aspect-video", className)}
      style={{ backgroundColor: color }}
    >
      <div className="absolute inset-0 -z-10" style={{ background: "radial-gradient(120% 80% at 85% 0%, rgba(251,176,64,.38), transparent 55%)" }} />
      <div className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,.78) 100%)" }} />
      <div
        className="absolute inset-0 -z-10 opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: "repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 3px)" }}
      />
      <div className="absolute -right-[18%] top-[12%] -z-10 aspect-square w-[70%] rounded-full border border-white/15" />
      <div className="absolute -right-[6%] top-[22%] -z-10 aspect-square w-[46%] rounded-full border border-white/10" />
      <div className="flex h-full flex-col justify-between p-5 md:p-6">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">RPTV</span>
        <div>
          {kicker && <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#fbb040]">{kicker}</p>}
          <p className={clsx("font-titular leading-[0.98] tracking-[-0.01em] text-balance", formato === "vertical" ? "text-[clamp(26px,2.6vw,38px)]" : "text-[clamp(30px,4vw,56px)]")}>
            {titulo}
          </p>
        </div>
      </div>
    </div>
  );
}
