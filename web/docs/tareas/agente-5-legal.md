# Agente 5: legal, SEO, errores y despliegue

## Antes de empezar (todas las tareas)

- Proyecto: `/home/mike/dev/work/github.com/RafaelPovedaTV/web`. Trabaja ahí con rutas absolutas.
- Lee completo `/home/mike/dev/work/github.com/RafaelPovedaTV/web/docs/CONTRATO.md`: reglas, propiedad de archivos, contratos y verificación. Es obligatorio.
- Otro agente pudo haber empezado esta tarea y lo detuvieron. Revisa lo que ya existe en tus carpetas y continúa desde ahí sin borrar trabajo útil.
- La base Neon ya existe: `DATABASE_URL` y `DATABASE_URL_UNPOOLED` están en `.env.local`, así que `dbConfigured` es verdadero. Pero las tablas todavía NO existen: no ejecutes `drizzle-kit generate` ni `migrate` ni crees tablas; la coordinación lo hace al final. Si consultas la base antes, captura el error y muestra un estado vacío.
- Cuatro sesiones más trabajan a la vez en el mismo proyecto. No toques archivos que no sean tuyos.
- Prohibido el em dash (—) y el en dash (–) en todo. Prohibida la franja de acento en el borde izquierdo de tarjetas. Nada de commits ni git. No instales dependencias. No despliegues.
- Al terminar, manda tu informe corto en español con la herramienta SendMessage a la sesión `rafaelpovedatv-3f` (la coordinación), además de mostrarlo aquí.

## Tarea

Sitio de Rafael Poveda Televisión (RPTV), productora en Bogotá, Colombia.

Lee además `src/i18n/routing.ts`, `src/app/[locale]/layout.tsx`, `src/components/ui/PageHeader.tsx`, `src/components/site/Footer.tsx`, `src/lib/site-config.ts`, `src/lib/legal.ts`, `src/db/schema/sitio.ts`, `next.config.ts` y `../propuesta/index.html`.

1. Legal colombiano bilingüe (rige el español; el inglés es traducción de cortesía, dilo), verificado con WebSearch y citando normas, en `src/app/[locale]/(sitio)/legal/`:
   - `privacidad`: Política de Tratamiento de Datos (Ley 1581 de 2012, Decreto 1377 de 2013 compilado en el 1074 de 2015): responsable, finalidades (clientes, cotizaciones, candidatos, empleados, proveedores, audiencias, imagen y voz en producciones), derechos, consultas (10 días hábiles) y reclamos (15 días hábiles), transferencia internacional (Vercel y Neon como encargados en la nube), vigencia, RNBD de la SIC.
   - `aviso-de-privacidad`, `terminos` (uso del sitio, propiedad intelectual audiovisual: Ley 23 de 1982, Decisión Andina 351; agencia de noticias; ley aplicable), `cookies` (`NEXT_LOCALE`, tema en localStorage, sesión del panel, analítica solo con consentimiento), `biometricos` (autorización de datos biométricos de empleados: dato sensible, arts. 5 y 6 Ley 1581, facultativa, alternativa sin huella, no se guardan plantillas en la web, conservación, derechos, modelo imprimible), `accesibilidad` (WCAG 2.2 AA, Resolución 1519 de 2020 de MinTIC, canal para reportar barreras), y el índice `legal`.
   - Componentes en `src/components/legal/` (plantilla con índice lateral pegajoso, vigencia y versión, imprimir, estilos de impresión). Textos en `messages/*/legal.json`. Datos no confirmados de `siteConfig` se muestran como "Pendiente" visible. Aclara en el informe que debe revisarlo un abogado.
2. `src/components/legal/CookieConsent.tsx`: banner pequeño y accesible, aceptar o rechazar analítica, enlace a la política. Pide en el informe la línea exacta para montarlo en `layout.tsx`.
3. SEO: `src/app/sitemap.ts` (rutas públicas es y en con `alternates.languages` usando `getPathname`; incluye fichas de `src/content/producciones.ts` si existe), `robots.ts` (bloquea `/panel`, `/ingresar`, `/api`), `manifest.ts`, `src/app/[locale]/opengraph-image.tsx` de marca con `next/og`. Revisa las convenciones en `node_modules/next/dist/docs/`.
4. Errores con la identidad y bilingües: `src/app/[locale]/not-found.tsx` (reemplaza la provisional), `src/app/[locale]/error.tsx`, `src/app/global-error.tsx`. Para que rutas inexistentes caigan en el not-found localizado, revisa next-intl y Next 16 y pide lo que haga falta en archivos ajenos.
5. Despliegue: `vercel.ts` con cabeceras de seguridad compatibles con `youtube-nocookie.com` y next-themes (CSP en report-only si una estricta rompe Next; puedes cargar la skill `vercel:client-side-security`). Si `@vercel/config` no está instalado, pídelo en el informe y deja las cabeceras listas. `.env.example` (DATABASE_URL, DATABASE_URL_UNPOOLED, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_SITE_URL) y `docs/DESPLIEGUE.md` (la base Neon ya existe en el proyecto Vercel `rptv-web`: `vercel env pull`, `pnpm db:migrate`, crear admin, dominio propio, checklist previo a producción).

Documentos cómodos de leer (~70 caracteres por línea), oscuro y claro, es y en, móvil y escritorio.

Eres el número 5: `NEXT_DIST_DIR=.next-a5`, puerto 3150. Verifica con `pnpm typecheck`, lint, `curl` a `/sitemap.xml`, `/robots.txt` y `/manifest.webmanifest`, y capturas.
