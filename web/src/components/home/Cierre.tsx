import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Cierre para cotizar, en la segunda banda ámbar de la página. Termina como los créditos
 * de un programa: "Una producción de Rafael Poveda Televisión".
 */
export async function Cierre() {
  const t = await getTranslations("home.cierre");
  return (
    <section aria-labelledby="cierre-titulo" className="relative isolate overflow-hidden bg-banda text-on-banda">
      {/* Claqueta gigante en marca de agua: diagonales de la barra superior. Decorativa. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-6 bg-[repeating-linear-gradient(-55deg,var(--on-banda)_0_22px,transparent_22px_44px)] opacity-90"
      />
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
        <Reveal className="grid grid-cols-[minmax(0,1fr)] items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="etiqueta flex items-center gap-2.5 uppercase tracking-[0.08em]">
              <span aria-hidden className="inline-block size-2 rounded-full bg-on-banda" />
              {t("eyebrow")}
            </p>
            <h2 id="cierre-titulo" className="mt-4 max-w-[18ch] font-serif text-[clamp(38px,2.6vw+24px,72px)] leading-[1.02] font-medium tracking-[-0.02em] text-balance [font-variation-settings:'opsz'_72]">
              {t("title")}
            </h2>
            <p className="mt-5 max-w-[48ch] text-lg text-on-banda/85">{t("text")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:col-span-4 lg:justify-end">
            <Link
              href="/contacto"
              className="inline-flex items-center gap-2 rounded-xs bg-on-banda px-7 py-3.5 text-base font-semibold text-banda transition-colors hover:bg-[#2a2a2e] focus-visible:outline-on-banda"
            >
              {t("cta")}
              <ArrowRight aria-hidden size={18} strokeWidth={1.75} />
            </Link>
            <Link href="/estudio" className="text-[15px] font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-on-banda">
              {t("secondary")}
            </Link>
          </div>
        </Reveal>
        <p className="mt-16 flex items-center gap-3 border-t border-on-banda/25 pt-6 text-[14px] font-medium tracking-[0.02em] text-on-banda/85">
          {t("credit")}
        </p>
      </div>
    </section>
  );
}
