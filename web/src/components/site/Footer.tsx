import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { siteConfig } from "@/lib/site-config";
import { Logo } from "./Logo";

const COLS: { title: string; links: { href: StaticPathname; key: string }[] }[] = [
  {
    title: "company",
    links: [
      { href: "/producciones", key: "producciones" },
      { href: "/servicios", key: "servicios" },
      { href: "/estudio", key: "estudio" },
      { href: "/agencia", key: "agencia" },
      { href: "/nosotros", key: "nosotros" },
    ],
  },
  {
    title: "people",
    links: [
      { href: "/contacto", key: "contacto" },
      { href: "/trabaja-con-nosotros", key: "trabaja" },
      { href: "/academia", key: "academia" },
      { href: "/ingresar", key: "ingresar" },
    ],
  },
  {
    title: "legal",
    links: [
      { href: "/legal/privacidad", key: "privacidad" },
      { href: "/legal/aviso-de-privacidad", key: "aviso" },
      { href: "/legal/terminos", key: "terminos" },
      { href: "/legal/cookies", key: "cookies" },
      { href: "/legal/biometricos", key: "biometricos" },
      { href: "/legal/accesibilidad", key: "accesibilidad" },
      { href: "/legal", key: "centro" },
    ],
  },
];

export async function Footer() {
  const t = await getTranslations("common.footer");
  const nav = await getTranslations("common.nav");
  const year = new Date().getFullYear();
  const socials = Object.entries(siteConfig.social).filter(([, url]) => url) as [string, string][];

  return (
    <footer className="border-t border-line bg-surface-sunken text-ink">
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)] md:px-8">
        <div>
          <Logo height={56} />
          <p className="mt-6 max-w-xs font-serif text-xl italic leading-snug">{t("tagline")}</p>
          <p className="mt-4 text-sm text-ink-muted">
            {siteConfig.city}
            <br />
            <a className="text-enlace underline-offset-4 hover:underline" href={`mailto:${siteConfig.email}`}>
              {siteConfig.email}
            </a>
          </p>
        </div>
        {COLS.map((col) => (
          <nav key={col.title} aria-label={t(`cols.${col.title}`)}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">{t(`cols.${col.title}`)}</h2>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-destacado">
                    {col.title === "legal" ? t(`legal.${l.key}`) : nav(l.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-6 text-sm text-ink-muted md:flex-row md:items-center md:justify-between md:px-8">
          <p>
            © {year} {siteConfig.legalName}. {t("rights")}
          </p>
          {socials.length > 0 && (
            <ul className="flex gap-5">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-ink">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
