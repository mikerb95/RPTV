import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { DESTACADAS } from "./data";
import { Poster } from "./Poster";
import s from "./home.module.css";

/** Producciones destacadas: una cartelera de pósters con el color de cada programa. */
export async function Producciones() {
  const t = await getTranslations("home.producciones");
  return (
    <section aria-labelledby="producciones-titulo" className="py-20 md:py-28">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[640px]">
            <p className="etiqueta flex items-center gap-2.5 text-ink-muted">
              <span aria-hidden className="inline-block size-2 rounded-full bg-ambar" />
              {t("eyebrow")}
            </p>
            <h2 id="producciones-titulo" className="mt-4 font-serif text-[clamp(34px,1.8vw+24px,56px)] leading-[1.05] font-medium tracking-[-0.015em] text-ink">
              {t("title")}
            </h2>
            <p className="mt-4 max-w-[52ch] text-ink-muted">{t("text")}</p>
          </div>
          <Link href="/producciones" className={`${buttonClass("secundario")} shrink-0 self-start md:self-auto`}>
            {t("all")}
          </Link>
        </Reveal>

        <Stagger gap={0.1} className="mt-12 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {DESTACADAS.map((p) => (
            <StaggerItem key={p.slug}>
              <Link
                href={{ pathname: "/producciones/[slug]", params: { slug: p.slug } }}
                className={`${s.poster} group block rounded-xs outline-offset-4`}
              >
                <div className="overflow-hidden shadow-[var(--shadow-2)] transition-transform duration-500 ease-[var(--curva-base)] group-hover:-translate-y-1.5 motion-reduce:transition-none">
                  <Poster titulo={p.titulo} genero={t(`items.${p.slug}.genre`)} color={p.color} motivo={p.motivo} />
                </div>
                <h3 className="sr-only">{p.titulo}</h3>
                <p className="mt-4 text-[15px] leading-snug text-ink-muted">{t(`items.${p.slug}.logline`)}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[15px] font-semibold text-enlace underline decoration-1 underline-offset-4 group-hover:decoration-2">
                  {t("watch")}
                  <ArrowUpRight aria-hidden size={16} strokeWidth={1.75} />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
