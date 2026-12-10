import { getTranslations } from "next-intl/server";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/site/Logo";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";

/**
 * Composición de la pantalla de acceso: a la izquierda una banda de marca (oscura siempre, como un plató),
 * a la derecha el formulario. En móvil queda solo el formulario.
 */
export async function PantallaIngreso({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("panel.ingresar");
  return (
    <div className="grid min-h-dvh bg-surface text-ink lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Banda de marca: imagen oscura fija (por eso usa blanco y negro directos). */}
      <aside aria-hidden className="relative hidden overflow-hidden bg-[#0b0b0c] text-white lg:block">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(90% 70% at 78% 18%, rgba(251,176,64,.30), rgba(251,176,64,0) 60%), radial-gradient(70% 60% at 10% 100%, rgba(194,65,12,.22), rgba(194,65,12,0) 65%)",
          }}
        />
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden>
          <defs>
            <pattern id="rejilla-ingreso" width="56" height="56" patternUnits="userSpaceOnUse">
              <path d="M56 0H0V56" fill="none" stroke="#fff" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#rejilla-ingreso)" />
        </svg>
        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/80">
              <span className="size-1.5 rounded-full bg-[#ff2d20] motion-safe:animate-pulse" />
              {t("banda.rotulo")}
            </span>
          </div>
          <div className="max-w-lg">
            <p className="font-titular text-6xl leading-[1.02] tracking-[-0.02em] xl:text-7xl">
              RPTV <em className="text-[#fbb040]">Central</em>
            </p>
            <p className="mt-6 text-lg leading-relaxed text-white/70">{t("banda.texto")}</p>
          </div>
          <ul className="grid grid-cols-3 gap-6 border-t border-white/10 pt-6 text-[13px] text-white/60">
            <li>{t("banda.punto1")}</li>
            <li>{t("banda.punto2")}</li>
            <li>{t("banda.punto3")}</li>
          </ul>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 md:px-8">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xs text-[14px] text-ink-muted hover:text-ink">
            <ArrowLeft aria-hidden size={16} />
            {t("volver")}
          </Link>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>

        <main id="contenido" tabIndex={-1} className="flex flex-1 items-center justify-center px-5 pb-16 pt-6 outline-none md:px-8">
          <div className="w-full max-w-[400px]">
            <Logo height={56} priority />
            <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.16em] text-destacado">{t("antetitulo")}</p>
            <h1 className="mt-2 font-titular text-4xl leading-tight tracking-[-0.01em] md:text-[44px]">{t("titulo")}</h1>
            <p className="mt-2 text-[15px] text-ink-muted">{t("entradilla")}</p>
            <div className="mt-8">{children}</div>
            <p className="mt-10 flex items-start gap-2 border-t border-line pt-5 text-[13px] leading-snug text-ink-muted">
              <ShieldCheck aria-hidden size={16} className="mt-0.5 shrink-0 text-destacado" />
              <span>
                {t("privacidad")}{" "}
                <Link href="/legal/privacidad" className="text-enlace underline underline-offset-4">
                  {t("politica")}
                </Link>
                .
              </span>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
