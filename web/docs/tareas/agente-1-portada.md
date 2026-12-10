# Agente 1: portada con motion graphics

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

Lee además `src/components/site/Header.tsx`, `src/components/motion/Reveal.tsx`, `src/app/globals.css`, la identidad en `../identidad/project/README.md` y la propuesta comercial en `../propuesta/index.html` (contenido, servicios, producciones y cifras; las cifras están pendientes de confirmar con RPTV).

Haz la portada: `src/app/[locale]/(sitio)/page.tsx`, componentes en `src/components/home/`, textos en `messages/es/home.json` y `messages/en/home.json`, recursos en `public/home/`. Debe tener motion graphics de nivel productora de televisión. Antes de diseñar carga con la herramienta Skill la skill `motion-landing` y sigue su método (y `above-the-fold` para el hero). Usa `motion/react` (ya instalado; nada de GSAP).

Dirección: identidad "Cine": negro #0b0b0c y ámbar del logo #fbb040 a plena potencia, Newsreader (`font-serif`) en titulares, Instrument Sans en texto. Prestigio periodístico. Impecable en tema oscuro (por defecto) y claro, español e inglés, escritorio y móvil.

Secciones sugeridas: hero cinematográfico con pieza central animada (sin video real: escena con luz ámbar, rótulos al aire, código de tiempo, visor de cámara o "en vivo"; nada de stock falso con personas); propuesta de valor y cifras con contadores en banda ámbar (`bg-banda text-on-banda`); producciones destacadas (Testigo Directo, Impacto Mundo, Kurda Konducta, Noticias RPTV) con pósters generados en CSS con los colores de programa; servicios (producción, transmisión en vivo, agencia de noticias, estudio y equipos, academia); reel o proceso coreografiado con scroll; cierre para cotizar (`Link href="/contacto"`). `generateMetadata` y `setRequestLocale`.

Rendimiento y accesibilidad: titular como texto real (LCP rápido), sin saltos de diseño, respeta "reducir movimiento", un solo h1, contraste AA en ambos temas.

Eres el número 1: `NEXT_DIST_DIR=.next-a1`, puerto 3110. Verifica con `scripts/captura.mjs` (escritorio y móvil, oscuro y claro, es y en, `--completa`) y mira las capturas con Read; itera hasta que se vea profesional. Los 404 de páginas internas que otros aún no crean son esperables.
