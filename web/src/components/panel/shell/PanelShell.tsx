"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import { LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Logo } from "@/components/site/Logo";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";
import type { EntradaMenu } from "@/lib/auth/roles";
import type { Rol } from "@/lib/auth/guard";
import type { EstadoClave } from "@/lib/auth/acciones";
import { MenuPanel } from "./MenuPanel";
import { CambiarClave } from "./CambiarClave";
import { COOKIE_MENU } from "./constantes";

type Usuario = { name: string; email: string; rol: Rol };

function iniciales(nombre: string) {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase() || "?";
}

function Marca({ compacto = false }: { compacto?: boolean }) {
  const t = useTranslations("panel.menu");
  return (
    <Link href="/panel" className="flex items-center gap-2.5" aria-label={t("marcaInicio")}>
      <Logo height={30} />
      {!compacto && (
        <span className="flex flex-col leading-none">
          <span className="text-[13px] font-semibold text-ink">{t("marca")}</span>
          <span className="mt-1 text-[11px] text-ink-muted">{t("marcaSub")}</span>
        </span>
      )}
    </Link>
  );
}

/**
 * Marco del panel: menú lateral colapsable en escritorio (el estado se guarda en una cookie para que no
 * parpadee al recargar), menú móvil en un <dialog> modal y cabecera con usuario, idioma, tema y salida.
 */
export function PanelShell({
  usuario,
  entradas,
  colapsadoInicial,
  accionSalir,
  accionClave,
  children,
}: {
  usuario: Usuario;
  entradas: readonly EntradaMenu[];
  colapsadoInicial: boolean;
  /** Server action que cierra la sesión. En la demostración se omite. */
  accionSalir?: () => Promise<void>;
  /** Server action para cambiar la propia contraseña. */
  accionClave?: (prev: EstadoClave, fd: FormData) => Promise<EstadoClave>;
  children: React.ReactNode;
}) {
  const t = useTranslations("panel");
  const pathname = usePathname();
  const [colapsado, setColapsado] = useState(colapsadoInicial);
  const [movil, setMovil] = useState(false);
  const cajon = useRef<HTMLDialogElement>(null);

  function alternarMenu() {
    const nuevo = !colapsado;
    setColapsado(nuevo);
    document.cookie = `${COOKIE_MENU}=${nuevo ? "colapsado" : "abierto"}; path=/; max-age=31536000; samesite=lax`;
  }

  useEffect(() => {
    const d = cajon.current;
    if (!d) return;
    if (movil && !d.open) d.showModal();
    if (!movil && d.open) d.close();
  }, [movil]);

  // Al cambiar de página se cierra el menú móvil.
  const [rutaPrevia, setRutaPrevia] = useState(pathname);
  if (rutaPrevia !== pathname) {
    setRutaPrevia(pathname);
    setMovil(false);
  }

  const salir = accionSalir ? (
    <form action={accionSalir}>
      <button
        type="submit"
        className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
      >
        <LogOut aria-hidden size={16} />
        <span className="hidden sm:inline">{t("shell.salir")}</span>
        <span className="sr-only sm:hidden">{t("shell.salir")}</span>
      </button>
    </form>
  ) : null;

  return (
    <div className="min-h-dvh bg-surface text-ink lg:flex">
      {/* Menú lateral de escritorio */}
      <aside
        className={clsx(
          "print:hidden sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface-sunken transition-[width] duration-200 ease-[var(--ease-rptv)] lg:flex",
          colapsado ? "w-[68px]" : "w-[248px]",
        )}
      >
        <div className={clsx("flex h-16 items-center border-b border-line", colapsado ? "justify-center px-2" : "px-4")}>
          <Marca compacto={colapsado} />
        </div>
        <nav aria-label={t("menu.label")} className={clsx("flex-1 overflow-y-auto py-4", colapsado ? "px-3.5" : "px-3")}>
          <MenuPanel entradas={entradas} compacto={colapsado} />
        </nav>
        <div className={clsx("border-t border-line p-3", colapsado && "flex justify-center")}>
          <button
            type="button"
            onClick={alternarMenu}
            aria-expanded={!colapsado}
            aria-label={colapsado ? t("menu.expandir") : t("menu.colapsar")}
            title={colapsado ? t("menu.expandir") : t("menu.colapsar")}
            className={clsx(
              "inline-flex items-center gap-2 rounded-sm text-[13px] text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink",
              colapsado ? "size-10 justify-center" : "w-full px-3 py-2",
            )}
          >
            {colapsado ? <PanelLeftOpen aria-hidden size={18} /> : <PanelLeftClose aria-hidden size={18} />}
            {!colapsado && <span>{t("menu.colapsar")}</span>}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="print:hidden sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-surface/90 px-3 backdrop-blur-md md:px-6">
          <button
            type="button"
            onClick={() => setMovil(true)}
            aria-label={t("menu.abrir")}
            aria-haspopup="dialog"
            aria-expanded={movil}
            className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-surface-raised lg:hidden"
          >
            <Menu aria-hidden size={20} />
          </button>
          <div className="lg:hidden">
            <Marca compacto />
          </div>

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            <LocaleSwitcher className="mr-1 hidden sm:flex" />
            <ThemeToggle />
            <span aria-hidden className="mx-1 hidden h-6 w-px bg-line sm:block" />
            <div className="flex items-center gap-2.5 pl-1">
              <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full bg-ambar text-[12px] font-bold text-on-banda">
                {iniciales(usuario.name)}
              </span>
              <div className="hidden min-w-0 leading-tight md:block">
                <p className="max-w-[180px] truncate text-[14px] font-semibold text-ink">{usuario.name}</p>
                <p className="text-[12px] text-ink-muted">{t(`roles.${usuario.rol}`)}</p>
              </div>
              <p className="sr-only md:hidden">
                {usuario.name}, {t(`roles.${usuario.rol}`)}
              </p>
            </div>
            {accionClave && <CambiarClave accion={accionClave} correo={usuario.email} />}
            {salir}
          </div>
        </header>

        <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 outline-none md:px-8 md:py-8">
          {/* La clave por ruta vuelve a montar el contenido al navegar, así la entrada en cascada se repite en
              cada página (cambiar filtros o abrir un detalle no cambia la ruta y no la repite). */}
          <div key={pathname} className="mg-pagina">
            {children}
          </div>
        </main>
      </div>

      {/* Menú móvil: dialog modal nativo (foco atrapado, Escape cierra). */}
      <dialog
        ref={cajon}
        aria-label={t("menu.label")}
        onClose={() => setMovil(false)}
        onClick={(e) => e.target === e.currentTarget && setMovil(false)}
        className="mg-cajon m-0 h-dvh max-h-dvh w-[min(320px,86vw)] max-w-none bg-transparent p-0 backdrop:bg-[var(--velo)] lg:hidden"
      >
        <div className="flex h-full flex-col border-r border-line bg-surface-sunken text-ink">
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <Marca />
            <button
              type="button"
              onClick={() => setMovil(false)}
              aria-label={t("menu.cerrar")}
              className="inline-flex size-10 items-center justify-center rounded-full hover:bg-surface-raised"
            >
              <X aria-hidden size={20} />
            </button>
          </div>
          <nav aria-label={t("menu.label")} className="flex-1 overflow-y-auto px-3 py-4">
            <MenuPanel entradas={entradas} onNavegar={() => setMovil(false)} />
          </nav>
          <div className="border-t border-line px-4 py-4">
            <p className="truncate text-[14px] font-semibold">{usuario.name}</p>
            <p className="truncate text-[12px] text-ink-muted">{usuario.email}</p>
            <LocaleSwitcher className="mt-3 sm:hidden" />
          </div>
        </div>
      </dialog>
    </div>
  );
}
