# Agente 2: páginas internas del sitio y formularios

## Antes de empezar (todas las tareas)

- Proyecto: `/home/mike/dev/work/github.com/RafaelPovedaTV/web`. Trabaja ahí con rutas absolutas.
- Lee completo `/home/mike/dev/work/github.com/RafaelPovedaTV/web/docs/CONTRATO.md`: reglas, propiedad de archivos, contratos y verificación. Es obligatorio.
- Otro agente pudo haber empezado esta tarea y lo detuvieron. Revisa lo que ya existe en tus carpetas y continúa desde ahí sin borrar trabajo útil.
- La base Neon ya existe: `DATABASE_URL` y `DATABASE_URL_UNPOOLED` están en `.env.local`, así que `dbConfigured` es verdadero. Pero las tablas todavía NO existen: no ejecutes `drizzle-kit generate` ni `migrate` ni crees tablas; la coordinación lo hace al final. Si consultas la base antes, captura el error y muestra un estado vacío.
- Cuatro sesiones más trabajan a la vez en el mismo proyecto. No toques archivos que no sean tuyos.
- Prohibido el em dash (—) y el en dash (–) en todo. Prohibida la franja de acento en el borde izquierdo de tarjetas. Nada de commits ni git. No instales dependencias. No despliegues.
- Al terminar, manda tu informe corto en español con la herramienta SendMessage a la sesión `rafaelpovedatv-3f` (la coordinación), además de mostrarlo aquí.

## Tarea

Sitio nuevo de Rafael Poveda Televisión (RPTV), productora de televisión de Bogotá con 10 premios Emmy.

Lee además `src/i18n/routing.ts`, `src/components/ui/PageHeader.tsx`, `src/components/ui/Button.tsx`, `src/components/motion/Reveal.tsx`, `src/db/schema/sitio.ts`, `src/db/index.ts`, `src/lib/site-config.ts`, la identidad en `../identidad/project/README.md` y la propuesta en `../propuesta/index.html` (de ahí sale el contenido; cifras pendientes de confirmar). Ya hay contenido empezado en `src/content/`: revísalo y continúa.

Todas las páginas internas, bilingües y con movimiento elegante (`Reveal`, `Stagger`, `SplitHeading`, `motion/react`):
- `producciones` (catálogo filtrable: investigación, actualidad, humor, agencia, documental) y `producciones/[slug]` (sinopsis, formato, temporadas, dónde se emite, video de YouTube con fachada ligera que solo carga el iframe de `youtube-nocookie.com` al hacer clic, créditos), con `generateStaticParams`. Programas: Testigo Directo, Impacto Mundo, Impacto Venezuela, Noticias RPTV, Kurda Konducta. No inventes IDs de video: `youtubeId: null` marcado PENDIENTE y póster en CSS.
- `servicios`, `estudio` (sin precios inventados), `agencia`, `nosotros` (sin inventar nombres más allá de Rafael Poveda), `academia`, `trabaja-con-nosotros`, `contacto`.
- Contenido tipado en `src/content/` (es/en); textos de interfaz en `messages/*/site.json`.
- Formularios de cotización (en contacto: tipo de proyecto, fecha tentativa, presupuesto) y hoja de vida (enlace a portafolio, sin archivos): server action en `src/app/actions/sitio.ts` con zod, campo trampa, límite básico de reenvíos, casilla obligatoria de autorización de datos (enlace a `/legal/privacidad`, guarda `POLITICA_DATOS_VERSION` de `src/lib/legal.ts`), inserta en `solicitudes`. Si la inserción falla (la tabla aún no existe), devuelve un error amable. `useActionState`, errores por campo con `aria-describedby` y `aria-live`, confirmación animada.
- Cada página: `generateMetadata`, `setRequestLocale`, un h1 (con `PageHeader`), JSON-LD donde aporte.

Identidad "Cine", prestigio periodístico, oscuro y claro, móvil y escritorio, solo colores semánticos.

Eres el número 2: `NEXT_DIST_DIR=.next-a2`, puerto 3120. Verifica cada página con `scripts/captura.mjs` y mira las capturas con Read; prueba el formulario.
