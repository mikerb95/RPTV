import { Check } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Seccion, CONTENEDOR } from "@/components/pages/Seccion";
import { Pasos } from "@/components/pages/Pasos";
import { Icono } from "@/components/pages/Icono";
import { CtaFinal } from "@/components/pages/CtaFinal";
import { pageMetadata } from "@/components/pages/seo";
import { categoriasEquipo, estudio, pasosReserva } from "@/content/estudio";
import { pick } from "@/content/types";
import Image from "next/image";
import { FOTO_EQUIPO, FOTO_ESTUDIO, FOTO_PAGINA, FOTOS_PROCESO } from "@/content/medios";

export async function generateMetadata({ params }: PageProps<"/[locale]/estudio">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.estudio.meta" });
  return pageMetadata(locale, "/estudio", t("title"), t("description"));
}

export default async function EstudioPage({ params }: PageProps<"/[locale]/estudio">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "site.estudio" });

  return (
    <>
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} foto={FOTO_PAGINA.estudio} />

      <section aria-labelledby="set" className={`${CONTENEDOR} grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20`}>
        <Reveal className="relative">
          <div className="relative aspect-[3/4] overflow-hidden bg-surface-raised md:aspect-[4/5]">
            <Image src={FOTO_ESTUDIO} alt={t("fotoSet")} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            <span aria-hidden className="absolute left-5 top-5 flex items-center gap-2 rounded-[2px] bg-black/60 px-2.5 py-1.5 text-[13px] font-semibold text-white backdrop-blur-sm">
              <span className="size-2 rounded-full bg-[#ff2d20] motion-safe:animate-pulse" />
              REC
            </span>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 id="set" className="font-titular text-[clamp(2.2rem,4.2vw,3.8rem)] uppercase leading-[0.92]">
            {pick(estudio.titulo, locale)}
          </h2>
          <div className="mt-6 flex flex-col gap-4 text-lg text-ink-muted">
            {pick(estudio.texto, locale).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <h3 className="mt-10 text-sm font-semibold text-destacado">{t("usos")}</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {pick(estudio.usos, locale).map((u) => (
              <li key={u} className="flex gap-3 text-[15px]">
                <Check aria-hidden size={18} className="mt-1 shrink-0 text-destacado" />
                {u}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <Seccion id="equipos" tono="elevado" kicker={t("equipos.kicker")} title={t("equipos.title")} lead={t("equipos.lead")}>
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoriasEquipo.map((c) => (
            <StaggerItem key={c.id} className="group h-full overflow-hidden rounded-xs bg-surface shadow-[var(--shadow-1)]">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image src={FOTO_EQUIPO[c.id] ?? FOTO_ESTUDIO} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.2,0,0,1)] motion-safe:group-hover:scale-[1.06]" />
                <span aria-hidden className="absolute bottom-4 left-4 inline-flex size-10 items-center justify-center rounded-full bg-black/55 text-ambar backdrop-blur-sm">
                  <Icono name={c.icono} />
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold">{pick(c.titulo, locale)}</h3>
                <p className="mt-2 text-[15px] text-ink-muted">{pick(c.texto, locale)}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="mt-8 text-[14px] text-ink-muted">{t("equipos.nota")}</p>
      </Seccion>

      <Seccion id="reserva" kicker={t("reserva.kicker")} title={t("reserva.title")}>
        <Pasos pasos={pasosReserva.map((p) => ({ titulo: pick(p.titulo, locale), texto: pick(p.texto, locale) }))} fotos={[FOTOS_PROCESO[0], FOTO_EQUIPO.camaras, FOTO_EQUIPO.soportes, FOTO_EQUIPO.audio]} />
      </Seccion>

      <CtaFinal title={t("cta.title")} text={t("cta.text")} cta={t("cta.button")} tipo="alquiler" />
    </>
  );
}
