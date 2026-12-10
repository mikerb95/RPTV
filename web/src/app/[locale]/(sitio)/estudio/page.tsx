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
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} />

      <section aria-labelledby="set" className={`${CONTENEDOR} grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20`}>
        <Reveal>
          {/* PENDIENTE: foto real del estudio. Mientras tanto, un set de luz hecho con CSS. */}
          <div aria-hidden className="relative aspect-[4/3] overflow-hidden bg-[#0b0b0c]">
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#26262a] to-transparent" />
            <div className="absolute left-[12%] top-0 h-full w-[38%] origin-top -skew-x-12 bg-gradient-to-b from-[rgba(251,176,64,.45)] to-transparent blur-2xl" />
            <div className="absolute right-[10%] top-0 h-full w-[30%] origin-top skew-x-12 bg-gradient-to-b from-[rgba(255,255,255,.18)] to-transparent blur-2xl" />
            <div className="absolute bottom-[18%] left-1/2 h-[28%] w-[34%] -translate-x-1/2 rounded-t-full bg-[#161618]" />
            <span className="absolute left-5 top-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
              <span className="size-2 rounded-full bg-[#ff2d20] motion-safe:animate-pulse" />
              REC
            </span>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 id="set" className="font-titular text-[clamp(28px,3.4vw,44px)] leading-[1.08]">
            {pick(estudio.titulo, locale)}
          </h2>
          <div className="mt-6 flex flex-col gap-4 text-lg text-ink-muted">
            {pick(estudio.texto, locale).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <h3 className="mt-10 text-xs font-semibold uppercase tracking-[0.16em] text-destacado">{t("usos")}</h3>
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
            <StaggerItem key={c.id} className="group h-full rounded-xs bg-surface p-7 shadow-[var(--shadow-1)] transition-colors hover:bg-surface-sunken">
              <Icono name={c.icono} className="text-destacado transition-transform motion-safe:group-hover:-translate-y-0.5" />
              <h3 className="mt-6 text-xl font-semibold">{pick(c.titulo, locale)}</h3>
              <p className="mt-2 text-[15px] text-ink-muted">{pick(c.texto, locale)}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="mt-8 text-[14px] text-ink-muted">{t("equipos.nota")}</p>
      </Seccion>

      <Seccion id="reserva" kicker={t("reserva.kicker")} title={t("reserva.title")}>
        <Pasos pasos={pasosReserva.map((p) => ({ titulo: pick(p.titulo, locale), texto: pick(p.texto, locale) }))} />
      </Seccion>

      <CtaFinal title={t("cta.title")} text={t("cta.text")} cta={t("cta.button")} tipo="alquiler" />
    </>
  );
}
