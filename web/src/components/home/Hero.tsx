import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";
import { HeroMonitor } from "./HeroMonitor";

/**
 * Primera pantalla. El titular es texto real y quieto (LCP rápido, NN/g: nada de rótulos
 * animados en el primer cuadro); todo el movimiento vive en el monitor de programa.
 * Una acción principal (cotizar) y una secundaria menor (producciones).
 */
export async function Hero() {
  const t = await getTranslations("home.hero");

  return (
    <section aria-labelledby="hero-titulo" className="relative isolate overflow-hidden pt-[72px]">
      {/* Derrame de la luz del set sobre la página. Decorativo. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_78%_40%,color-mix(in_srgb,var(--ambar)_16%,transparent),transparent_70%)]"
      />
      <div className="mx-auto flex max-w-[1280px] flex-col px-5 md:px-8 lg:min-h-[min(calc(100svh-72px),760px)]">
        <div className="grid flex-1 grid-cols-[minmax(0,1fr)] items-center gap-10 pt-10 pb-10 md:pt-14 lg:grid-cols-12 lg:gap-12 lg:pt-8 lg:pb-12">
          <div className="lg:col-span-5">
            <p className="etiqueta flex items-center gap-2.5 text-ink-muted">
              <span aria-hidden className="inline-block size-2 rounded-full bg-ambar" />
              {t("eyebrow")}
            </p>
            <h1
              id="hero-titulo"
              className="mt-5 font-serif text-[clamp(42px,2.6vw+20px,64px)] leading-[1.03] font-medium tracking-[-0.02em] text-balance text-ink [font-variation-settings:'opsz'_72]"
            >
              {t("titleBefore")} <span className="whitespace-nowrap text-destacado">{t("titleKey")}</span> {t("titleAfter")}
            </h1>
            <p className="lead mt-6 max-w-[46ch] text-ink-muted">{t("lede")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/contacto" className={buttonClass("primario", "lg")}>
                {t("cta")}
                <ArrowRight aria-hidden size={18} strokeWidth={1.75} />
              </Link>
              <Link href="/producciones" className="text-[15px] font-semibold text-enlace underline decoration-1 underline-offset-4 hover:decoration-2">
                {t("secondary")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <HeroMonitor />
          </div>
        </div>

        {/* Franja de prueba al pie del hero. */}
        <div className="border-t border-line py-5">
          <h2 className="sr-only">{t("proofLabel")}</h2>
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[15px] text-ink-muted">
            <li className="flex items-center gap-2.5">
              <span className="font-serif text-2xl leading-none text-destacado">10</span>
              <span>{t("proof.emmy")}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="font-serif text-2xl leading-none text-destacado">2</span>
              <span>{t("proof.bolivar")}</span>
            </li>
            <li>{t("proof.since", { year: siteConfig.foundedYear })}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
