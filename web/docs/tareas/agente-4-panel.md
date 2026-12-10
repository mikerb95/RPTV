# Agente 4: panel "RPTV Central", acceso y roles

## Antes de empezar (todas las tareas)

- Proyecto: `/home/mike/dev/work/github.com/RafaelPovedaTV/web`. Trabaja ahí con rutas absolutas.
- Lee completo `/home/mike/dev/work/github.com/RafaelPovedaTV/web/docs/CONTRATO.md`: reglas, propiedad de archivos, contratos y verificación. Es obligatorio.
- Otro agente pudo haber empezado esta tarea y lo detuvieron. Revisa lo que ya existe en tus carpetas y continúa desde ahí sin borrar trabajo útil.
- La base Neon ya existe: `DATABASE_URL` y `DATABASE_URL_UNPOOLED` están en `.env.local`, así que `dbConfigured` es verdadero. Pero las tablas todavía NO existen: no ejecutes `drizzle-kit generate` ni `migrate` ni crees tablas; la coordinación lo hace al final. Si consultas la base antes, captura el error y muestra un estado vacío.
- Cuatro sesiones más trabajan a la vez en el mismo proyecto. No toques archivos que no sean tuyos.
- Prohibido el em dash (—) y el en dash (–) en todo. Prohibida la franja de acento en el borde izquierdo de tarjetas. Nada de commits ni git. No instales dependencias. No despliegues.
- Al terminar, manda tu informe corto en español con la herramienta SendMessage a la sesión `rafaelpovedatv-3f` (la coordinación), además de mostrarlo aquí.

## Tarea

Plataforma interna de Rafael Poveda Televisión (RPTV).

Lee además `src/lib/auth/guard.ts` (contrato que implementas sin cambiar firmas), `src/db/index.ts`, `src/db/schema/sitio.ts`, `src/i18n/routing.ts`, `src/proxy.ts`, `src/app/[locale]/layout.tsx`, `src/components/site/*`, la sección del panel en `../propuesta/index.html`, `node_modules/next/dist/docs/app/guides/authentication.md` y la documentación de Better Auth en `node_modules/better-auth`. Puedes cargar la skill `vercel:auth`.

1. Better Auth (instalado) sobre Drizzle y Neon: esquema en `src/db/schema/auth.ts` (tablas del adaptador Drizzle, campos `rol` y `empleadoId`, tabla `auditoria`, límite de intentos), configuración en `src/lib/auth/`, ruta `src/app/api/auth/[...all]/route.ts`. Correo y contraseña sin registro público: solo un admin crea usuarios. `nextCookies`. Límite de intentos fallidos. Variables `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL` (no edites `.env.local`; anótalas en tu informe). Script `src/lib/auth/crear-admin.ts` para crear el primer admin (`pnpm tsx`).
2. Implementa `requireUser`, `getUser` y `audit` sin cambiar firmas: redirige a `/ingresar` con el idioma correcto (`redirect` de `@/i18n/navigation`) y usa `forbidden()` si el rol no alcanza (si en Next 16 requiere `experimental.authInterrupts`, pídelo en el informe y mientras tanto redirige a `/panel`). No edites `src/proxy.ts`.
3. `src/app/[locale]/ingresar/`: acceso elegante y accesible, sin revelar si el correo existe.
4. `src/app/[locale]/panel/layout.tsx`: menú lateral colapsable con las entradas del contrato filtradas por rol, cabecera con usuario, cerrar sesión, `ThemeToggle` y `LocaleSwitcher`, menú móvil, `<main id="contenido">`, noindex.
5. `panel/page.tsx` (indicadores: solicitudes nuevas y, si ya existe `src/db/schema/asistencia.ts` con tablas, presentes y alertas; si no, "pendiente de datos"; accesos rápidos), `panel/solicitudes` (bandeja de `solicitudes`: filtros, detalle, estado, notas, asignación, exportar), `panel/configuracion` (usuarios y roles; datos de empresa de solo lectura; bitácora filtrable).
6. Piezas en `src/components/panel/ui/` (tabla con orden y paginación, indicador, insignia, estado vacío, diálogo accesible, migas) y el marco en `src/components/panel/shell/`. Textos en `messages/*/panel.json` (no toques `panel-asistencia.json`).

Diseño sobrio, denso y legible, identidad "Cine" (ámbar como acento, Newsreader solo en títulos grandes, números tabulares), oscuro y claro, es y en, móvil y escritorio. Para ver el marco sin sesión usa una ruta de demostración temporal en tu carpeta; bórrala al final.

Eres el número 4: `NEXT_DIST_DIR=.next-a4`, puerto 3140. Verifica con `pnpm typecheck`, lint de tus carpetas y capturas.
