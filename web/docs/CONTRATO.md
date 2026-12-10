# Contrato de trabajo entre agentes (sitio RPTV)

Proyecto: `/home/mike/dev/work/github.com/RafaelPovedaTV/web`. Next.js 16.5 (App Router, Turbopack), React 19.3, Tailwind 4, next-intl 4, next-themes, motion 15 (`motion/react`), Drizzle + Neon, Better Auth, SheetJS (`xlsx`), zod 4, lucide-react, vitest.

**Next 16 cambió mucho.** Antes de usar una API de Next lee la guía en `node_modules/next/dist/docs/`. `middleware` ahora es `src/proxy.ts`. `params` y `searchParams` son promesas. Hay tipos globales `PageProps<"/ruta">` y `LayoutProps<"/ruta">`.

## Reglas para todos

1. **Solo tocas tus archivos** (tabla de abajo). Si necesitas un cambio en un archivo ajeno o compartido, no lo hagas: escríbelo en tu informe final con el cambio exacto.
2. **No instales dependencias.** Si una es imprescindible, pídela en el informe.
3. **No hagas commits ni `git`.** No despliegues. No ejecutes `vercel` salvo que tu tarea lo diga.
4. **Textos:** todo texto visible va en `messages/es/<tu-espacio>.json` y `messages/en/<tu-espacio>.json` (mismas claves en los dos). Nada de textos en duro en los componentes. Español de Colombia, inglés natural (no traducción literal).
5. **Escritura: prohibido el em dash (—) y el en dash (–) como puntuación**, en código, comentarios, textos y documentación. Usa dos puntos, coma, punto o paréntesis.
6. **Diseño:** prohibido el patrón de franja de color en el borde izquierdo de tarjetas (`border-left` de acento). Usa punto de color junto al título, tinte de fondo, sombra sutil.
7. **Tema claro y oscuro:** usa solo los colores semánticos (`bg-surface`, `bg-surface-raised`, `text-ink`, `text-ink-muted`, `border-line`, `bg-accion text-on-accion`, `text-enlace`, `text-destacado`, `bg-banda text-on-banda`, estados `text-estado-*` y `bg-estado-*-fondo`). Nunca `text-white`/`bg-black` salvo sobre video o imagen oscura fija. Revisa las dos versiones.
8. **Accesibilidad AA:** HTML semántico, un solo `h1`, foco visible, etiquetas en formularios, errores anunciados (`aria-live`), contraste, navegable con teclado, `alt` útil. El movimiento debe respetar "reducir movimiento" (ya lo hace `MotionConfig reducedMotion="user"`; en CSS usa `motion-safe:`).
9. **Enlaces internos:** siempre `Link` de `@/i18n/navigation` con la ruta interna en español (`href="/producciones"`); traduce la URL sola. Rutas dinámicas: `href={{ pathname: "/producciones/[slug]", params: { slug } }}`. Las rutas existentes están en `src/i18n/routing.ts`; si necesitas otra, pídela.
10. **Páginas:** cada `page.tsx` y `layout.tsx` llama `setRequestLocale(locale)` y exporta `generateMetadata` con título y descripción traducidos. Server Components por defecto; `"use client"` solo donde hay interacción.
11. **Datos de la empresa:** `src/lib/site-config.ts`. No inventes cifras, nombres de clientes, direcciones ni teléfonos. Lo no confirmado se marca PENDIENTE y se lista en tu informe.
12. **Verificación antes de terminar:**
    - `pnpm typecheck` (si salen errores en archivos de otro agente, ignóralos; los tuyos deben quedar en cero).
    - `pnpm lint` sobre tus carpetas: `pnpm exec eslint src/<tu-carpeta>`.
    - Para ver páginas, compila en tu propia carpeta para no chocar con otros: `NEXT_DIST_DIR=.next-aN pnpm build` y `NEXT_DIST_DIR=.next-aN PORT=31N0 pnpm start` (N = tu número). Si el build falla por archivos de otro agente, usa `NEXT_DIST_DIR=.next-aN PORT=31N1 pnpm dev` y revisa solo tus rutas.
    - Captura tus páginas en escritorio (1440) y móvil (390), tema oscuro y claro, español e inglés, con `node scripts/captura.mjs <url> /tmp/claude-1000/s/136244565139/scratchpad/aN-<nombre>.png --tema light --ancho 390 --completa` (ver opciones en el script). Mira las capturas con la herramienta Read y corrige lo que se vea mal. El script imprime los errores de consola: deben quedar en cero.
    - Arranca servidores en segundo plano con `(NEXT_DIST_DIR=.next-aN PORT=31N0 setsid pnpm start >/dev/null 2>&1 &)` y ciérralos con `fuser -k 31N0/tcp`. Nunca uses `pkill -f`. Si recompilas, cierra antes el servidor viejo (si no, el CSS da 500).
13. **Informe final** (corto, en español): qué hiciste, archivos creados, cómo lo verificaste (y qué no pudiste verificar), pendientes con RPTV, cambios que pides en archivos ajenos.

## Base que ya existe (dueño: coordinación, no editar)

| Archivo | Qué es |
|---|---|
| `src/i18n/routing.ts`, `navigation.ts`, `request.ts`, `src/proxy.ts` | Idiomas `es` (por defecto) y `en`, URLs traducidas |
| `src/app/[locale]/layout.tsx` | `<html>`, fuentes Newsreader (`font-serif`) e Instrument Sans (`font-sans`), proveedores, salto al contenido |
| `src/app/[locale]/(sitio)/layout.tsx` | Cabecera + `<main id="contenido">` + pie del sitio público |
| `src/components/site/*` | `Header` (fijo, 72 px de alto: deja `pt-` suficiente arriba), `Footer`, `Logo`, `ThemeToggle`, `LocaleSwitcher` |
| `src/components/motion/Reveal.tsx` | `Reveal`, `Stagger`/`StaggerItem`, `SplitHeading` |
| `src/components/ui/PageHeader.tsx`, `Button.tsx` | Encabezado estándar de página interna; `buttonClass("primario" \| "secundario" \| "texto")` |
| `src/app/globals.css`, `src/styles/rptv-tokens.css` | Tokens de la identidad "Cine" (negro `#0b0b0c` y ámbar `#fbb040`) y utilidades Tailwind |
| `src/db/index.ts`, `src/db/schema/index.ts`, `drizzle.config.ts` | `db` (Drizzle sobre Neon HTTP, `casing: snake_case`), `dbConfigured` |
| `src/db/schema/sitio.ts` | Tabla `solicitudes` (fijada) |
| `src/lib/site-config.ts`, `src/lib/legal.ts` | Datos de empresa; versión de la política de datos |
| `messages/*/common.json` | Textos de cabecera, pie, tema, idioma |

**Base de datos:** Neon se está aprovisionando. Escribe tu esquema en tu archivo de `src/db/schema/`, pero **no ejecutes `drizzle-kit generate` ni `migrate`**: coordinación genera y aplica las migraciones al final. Tu código debe funcionar cuando `DATABASE_URL` exista; si `dbConfigured` es falso, muestra un estado vacío claro en vez de romper la página.

## Propiedad de archivos

| Agente | Tarea | Es dueño de |
|---|---|---|
| 1 | Portada con motion graphics | `src/app/[locale]/(sitio)/page.tsx`, `src/components/home/**`, `messages/*/home.json`, `public/home/**` |
| 2 | Páginas internas del sitio y formularios | `src/app/[locale]/(sitio)/{producciones,servicios,estudio,agencia,nosotros,contacto,trabaja-con-nosotros,academia}/**`, `src/components/pages/**`, `src/content/**`, `src/app/actions/sitio.ts`, `messages/*/site.json`, `public/media/**` |
| 3 | Módulo de control de ingresos y asistencia | `src/db/schema/asistencia.ts`, `src/lib/asistencia/**`, `src/app/[locale]/panel/{asistencia,empleados,novedades,reportes}/**`, `src/components/panel/asistencia/**`, `src/app/api/asistencia/**`, `messages/*/panel-asistencia.json`, `tests/asistencia/**` |
| 4 | Panel: acceso, roles, marco, inicio, solicitudes, configuración | `src/db/schema/auth.ts`, `src/lib/auth/**`, `src/app/api/auth/**`, `src/app/[locale]/ingresar/**`, `src/app/[locale]/panel/{layout.tsx,page.tsx,solicitudes,configuracion}/**`, `src/components/panel/{shell,ui,solicitudes}/**`, `messages/*/panel.json` → todo menos `"asistencia"` |
| 5 | Legal, SEO, errores y despliegue | `src/app/[locale]/(sitio)/legal/**`, `src/components/legal/**`, `src/app/[locale]/not-found.tsx`, `src/app/[locale]/error.tsx`, `src/app/global-error.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/app/**/opengraph-image.tsx`, `vercel.ts`, `messages/*/legal.json`, `src/lib/legal.ts`, `docs/DESPLIEGUE.md`, `.env.example` |

**Nota `panel.json`:** lo comparten 3 y 4. Para no pisarse, el Agente 3 escribe sus textos en `messages/*/panel-asistencia.json`, que ya se monta solo bajo `panel.asistencia`. En código el Agente 3 usa `useTranslations("panel.asistencia")`.

## Contratos entre agentes

- **Autenticación** (`src/lib/auth/guard.ts`): `requireUser({ roles? })`, `getUser()`, `audit({...})`, tipos `Rol` (`admin`, `talento_humano`, `produccion`, `empleado`) y `SessionUser` (`id`, `name`, `email`, `rol`, `empleadoId`). El Agente 4 implementa sin cambiar las firmas; el Agente 3 los usa en cada página y en cada server action del módulo.
- **Marco del panel:** el Agente 4 hace `panel/layout.tsx` (menú lateral, cabecera, tema, idioma) y exporta piezas en `src/components/panel/ui/` (tabla, tarjeta de indicador, insignia de estado, estado vacío, diálogo). El Agente 3 puede empezar con sus propios componentes en `components/panel/asistencia/` y no depender de las del 4.
- **Menú del panel:** entradas fijas: Inicio (`/panel`), Asistencia (`/panel/asistencia`), Marcar (`/panel/asistencia/marcar`), Importar (`/panel/asistencia/importar`), Empleados (`/panel/empleados`), Novedades (`/panel/novedades`), Reportes (`/panel/reportes`), Solicitudes (`/panel/solicitudes`), Configuración (`/panel/configuracion`).
- **Solicitudes:** el Agente 2 inserta en `solicitudes` con un server action en `src/app/actions/sitio.ts`; el Agente 4 las lista y gestiona.
- **Legal:** los formularios enlazan a `/legal/privacidad` y guardan `POLITICA_DATOS_VERSION`. El módulo de asistencia enlaza a `/panel/autorizacion-biometrica`: la autorización biométrica es un documento interno, solo dentro del panel (nunca en `/legal`, el pie ni el sitemap), y sus textos no viajan a las páginas públicas (`src/i18n/mensajes.ts`).
