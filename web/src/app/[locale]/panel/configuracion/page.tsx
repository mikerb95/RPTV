import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DatabaseZap } from "lucide-react";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth/guard";
import { ROLES_CONFIGURACION } from "@/lib/auth/roles";
import { EncabezadoPanel } from "@/components/panel/ui/EncabezadoPanel";
import { Migas } from "@/components/panel/ui/Migas";
import { EstadoVacio } from "@/components/panel/ui/EstadoVacio";
import { UsuariosAdmin } from "./_componentes/UsuariosAdmin";
import { Bitacora } from "./_componentes/Bitacora";
import { DatosEmpresa } from "./_componentes/DatosEmpresa";
import { LIMITE_BITACORA, leerFiltrosBitacora, listarBitacora, listarEmpleados, listarUsuarios } from "./_datos";

const SECCIONES = ["usuarios", "empresa", "bitacora"] as const;
type Seccion = (typeof SECCIONES)[number];

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/configuracion">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.meta.configuracion" });
  return { title: t("title"), description: t("description") };
}

export default async function ConfiguracionPage({ params, searchParams }: PageProps<"/[locale]/panel/configuracion">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser({ roles: ROLES_CONFIGURACION });
  const t = await getTranslations("panel");
  const sp = await searchParams;
  const pedida = typeof sp.seccion === "string" ? sp.seccion : "usuarios";
  const seccion: Seccion = (SECCIONES as readonly string[]).includes(pedida) ? (pedida as Seccion) : "usuarios";

  let contenido: React.ReactNode;
  if (seccion === "empresa") {
    contenido = <DatosEmpresa />;
  } else {
    const usuarios = await listarUsuarios();
    if (!usuarios) {
      contenido = <EstadoVacio icono={DatabaseZap} titulo={t("comun.sinDatos.titulo")} texto={t("comun.sinDatos.error")} />;
    } else if (seccion === "usuarios") {
      contenido = <UsuariosAdmin usuarios={usuarios} yoId={user.id} empleados={await listarEmpleados()} />;
    } else {
      const filtros = leerFiltrosBitacora(sp);
      const r = await listarBitacora(filtros);
      contenido = r ? (
        <Bitacora filas={r.filas} entidades={r.entidades} usuarios={usuarios.map((u) => ({ id: u.id, name: u.name }))} filtros={filtros} limite={LIMITE_BITACORA} />
      ) : (
        <EstadoVacio icono={DatabaseZap} titulo={t("comun.sinDatos.titulo")} texto={t("comun.sinDatos.error")} />
      );
    }
  }

  return (
    <>
      <EncabezadoPanel
        titulo={t("configuracion.titulo")}
        texto={t("configuracion.entradilla")}
        migas={<Migas items={[{ label: t("menu.inicio"), href: "/panel" }, { label: t("menu.configuracion") }]} />}
      />
      <nav aria-label={t("configuracion.secciones")} className="-mx-1 mb-6 relative overflow-x-auto border-b border-line">
        <ul className="flex min-w-max gap-1 px-1">
          {SECCIONES.map((s) => (
            <li key={s}>
              <Link
                href={{ pathname: "/panel/configuracion", query: s === "usuarios" ? {} : { seccion: s } }}
                aria-current={s === seccion ? "page" : undefined}
                className={clsx(
                  "relative inline-flex items-center px-3 py-2.5 text-[14px] font-semibold transition-colors",
                  s === seccion ? "text-ink" : "text-ink-muted hover:text-ink",
                )}
              >
                {t(`configuracion.tabs.${s}`)}
                {s === seccion && <span aria-hidden className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-ambar" />}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {contenido}
    </>
  );
}
