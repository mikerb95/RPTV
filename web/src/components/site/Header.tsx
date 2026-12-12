"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { LocaleSwitcher } from "./LocaleSwitcher";

export const NAV: { href: StaticPathname; key: string }[] = [
  { href: "/producciones", key: "producciones" },
  { href: "/servicios", key: "servicios" },
  { href: "/estudio", key: "estudio" },
  { href: "/agencia", key: "agencia" },
  { href: "/nosotros", key: "nosotros" },
];

/** Cabecera fija: transparente sobre el hero, con velo al hacer scroll; se esconde al bajar y vuelve al subir. */
export function Header() {
  const t = useTranslations("common.nav");
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  // Encima de un plano oscuro (hero o cabecera con foto) la cabecera usa la tinta del tema oscuro.
  const [sobreOscuro, setSobreOscuro] = useState(false);
  const abierto = useRef(open);
  useEffect(() => {
    abierto.current = open;
  }, [open]);

  // Un solo listener pasivo, resuelto por cuadro: sin librería de animación.
  useEffect(() => {
    let prev = window.scrollY;
    let raf = 0;
    const leer = () => {
      raf = 0;
      const y = window.scrollY;
      setSolid(y > 24);
      const oscuro = document.querySelector("[data-cabecera-oscura]");
      setSobreOscuro(!!oscuro && oscuro.getBoundingClientRect().bottom > 72);
      setHidden(y > 320 && y > prev && !abierto.current);
      prev = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(leer); };
    leer();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      data-theme={sobreOscuro && !open ? "dark" : undefined}
      className={`fixed inset-x-0 top-0 z-50 transition-[translate,background-color,border-color,backdrop-filter] duration-300 ease-[cubic-bezier(.2,0,0,1)] ${hidden ? "-translate-y-full" : ""} ${
        solid || open ? "border-b border-line bg-surface/85 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-6 px-5 md:px-8">
        <Link href="/" aria-label={t("home")} className="shrink-0" onClick={() => setOpen(false)}>
          <Logo height={40} priority />
        </Link>

        <nav aria-label={t("label")} className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-7 text-[15px]">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="relative py-2 text-ink transition-colors hover:text-destacado aria-[current=page]:text-destacado"
                >
                  {t(item.key)}
                  {isActive(item.href) && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-ambar" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:gap-3">
          <LocaleSwitcher className="hidden sm:flex" />
          <ThemeToggle />
          <Link
            href="/contacto"
            className="hidden rounded-xs bg-accion px-5 py-2.5 text-[15px] font-semibold text-on-accion transition-colors hover:bg-accion-hover sm:inline-block"
          >
            {t("cta")}
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-surface-raised lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? t("close") : t("open")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden size={22} /> : <Menu aria-hidden size={22} />}
          </button>
        </div>
      </div>

      {open && (
          <nav
            id="menu-movil"
            aria-label={t("label")}
            className="entrar h-[calc(100dvh-72px)] [--entrar-y:-8px] overflow-y-auto bg-surface px-5 pb-10 lg:hidden"
          >
            <ul className="flex flex-col pt-4">
              {[...NAV, { href: "/contacto" as const, key: "contacto" }].map((item, i) => (
                <li key={item.href} className="entrar border-b border-line" style={{ animationDelay: `${50 + i * 40}ms` }}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="block py-4 font-titular text-3xl text-ink aria-[current=page]:text-destacado"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
            <LocaleSwitcher className="mt-8 text-base" />
          </nav>
      )}
    </header>
  );
}
