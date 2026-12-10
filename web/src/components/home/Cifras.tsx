import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/Reveal";
import { CIFRAS } from "./data";
import { Odometro } from "./Odometro";

/** Propuesta de valor y cifras en la banda ámbar, la firma de la marca. */
export async function Cifras() {
  const t = await getTranslations("home.cifras");
  return (
    <section aria-labelledby="cifras-titulo" className="bg-banda text-on-banda">
      <div className="mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1fr)] gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="etiqueta flex items-center gap-2.5 uppercase tracking-[0.08em]">
            <span aria-hidden className="inline-block size-2 rounded-full bg-on-banda" />
            {t("eyebrow")}
          </p>
          <h2 id="cifras-titulo" className="mt-4 font-serif text-[clamp(32px,1.6vw+22px,46px)] leading-[1.08] font-medium tracking-[-0.01em] text-balance">
            {t("title")}
          </h2>
          <p className="mt-5 max-w-[40ch] text-[17px] leading-relaxed text-on-banda/85">{t("text")}</p>
        </Reveal>

        <div className="lg:col-span-8">
          <dl className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2">
            {CIFRAS.map((c, i) => (
              <div
                key={c.key}
                className={`flex flex-col-reverse gap-3 border-on-banda/25 py-7 sm:px-8 ${i > 0 ? "border-t" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${i % 2 === 1 ? "sm:border-l" : "sm:pl-0"}`}
              >
                <dt className="max-w-[26ch] text-[16px] leading-snug text-on-banda/85">{t(`items.${c.key}`)}</dt>
                <dd className="m-0 font-serif text-[clamp(52px,3.2vw+30px,84px)] leading-none font-medium tracking-[-0.02em] [font-variation-settings:'opsz'_72]">
                  <Odometro valor={c.valor} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="nota mt-6 text-on-banda/80">{t("note")}</p>
        </div>
      </div>
    </section>
  );
}
