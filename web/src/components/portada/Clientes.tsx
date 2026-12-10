import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { CLIENTES, NOMBRES_CLIENTES } from "./datos";
import s from "./portada.module.css";

/** Instituciones y marcas reales que han trabajado con RPTV (del sitio actual). Dos filas en sentidos opuestos. */
export async function Clientes() {
  const t = await getTranslations("home.clientes");
  const filas = [CLIENTES.slice(0, 10), CLIENTES.slice(10)];
  return (
    <section aria-labelledby="clientes-titulo" className="overflow-hidden border-y border-line bg-surface py-20 md:py-28">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-destacado">{t("kicker")}</p>
        <h2 id="clientes-titulo" className="mt-4 max-w-[24ch] font-serif text-3xl leading-tight text-ink md:text-5xl">{t("titulo")}</h2>
      </div>
      <ul className="sr-only">{CLIENTES.map((c) => <li key={c}>{NOMBRES_CLIENTES[c]}</li>)}</ul>
      <div aria-hidden className="mt-14 flex flex-col gap-10 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        {filas.map((fila, i) => (
          <div key={i} className={s.marquesinaCaja}>
            <div className={`${s.marquesina} ${i % 2 ? s.marquesinaReversa : ""}`} style={{ ["--duracion" as string]: "70s" }}>
              {[...fila, ...fila].map((c, j) => (
                <div key={`${c}-${j}`} className="flex h-16 w-[220px] shrink-0 items-center justify-center px-6">
                  <Image src={`/media/clientes/${c}.png`} alt="" width={200} height={64} className={`${s.logoCliente} max-h-14 w-auto object-contain`} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
