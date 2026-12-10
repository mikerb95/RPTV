# Agente 3: módulo de control de ingresos y asistencia

## Antes de empezar (todas las tareas)

- Proyecto: `/home/mike/dev/work/github.com/RafaelPovedaTV/web`. Trabaja ahí con rutas absolutas.
- Lee completo `/home/mike/dev/work/github.com/RafaelPovedaTV/web/docs/CONTRATO.md`: reglas, propiedad de archivos, contratos y verificación. Es obligatorio.
- Otro agente pudo haber empezado esta tarea y lo detuvieron. Revisa lo que ya existe en tus carpetas y continúa desde ahí sin borrar trabajo útil.
- La base Neon ya existe: `DATABASE_URL` y `DATABASE_URL_UNPOOLED` están en `.env.local`, así que `dbConfigured` es verdadero. Pero las tablas todavía NO existen: no ejecutes `drizzle-kit generate` ni `migrate` ni crees tablas; la coordinación lo hace al final. Si consultas la base antes, captura el error y muestra un estado vacío.
- Cuatro sesiones más trabajan a la vez en el mismo proyecto. No toques archivos que no sean tuyos.
- Prohibido el em dash (—) y el en dash (–) en todo. Prohibida la franja de acento en el borde izquierdo de tarjetas. Nada de commits ni git. No instales dependencias. No despliegues.
- Al terminar, manda tu informe corto en español con la herramienta SendMessage a la sesión `rafaelpovedatv-3f` (la coordinación), además de mostrarlo aquí.

## Tarea

Plataforma de Rafael Poveda Televisión (RPTV), productora en Bogotá. Tienen un reloj de huella (probablemente ZKTeco) cuyo software exporta un Excel de marcaciones; hoy calculan las horas a mano.

Lee además `src/lib/auth/guard.ts` (contrato de autenticación que implementa el Agente 4 en paralelo: úsalo tal cual), `src/db/index.ts`, `src/db/schema/sitio.ts` (estilo), `src/i18n/routing.ts`, `src/i18n/request.ts` y la sección del panel en `../propuesta/index.html`. Ya hay trabajo empezado en `src/lib/asistencia/calculo/` (festivos, tiempo): revísalo y continúa.

1. Esquema Drizzle en `src/db/schema/asistencia.ts`: empleados (documento, nombre, cargo, área, contrato, salario opcional, código en el reloj, horario, activo, `userId` opcional), horarios/turnos (incluye nocturnos que cruzan medianoche), marcaciones (origen: reloj, web, ajuste manual con motivo y autor), importaciones (archivo, hash anti duplicado, conteos, quién y cuándo), jornadas por día, novedades (incapacidad, vacaciones, permiso, licencia, calamidad; aprobación), festivos, parámetros legales con vigencia.
2. Importador en `src/lib/asistencia/importar/` con SheetJS (`xlsx`): .xls, .xlsx y .csv. Detecta formatos comunes de ZKTeco y similares ("No.", "AC-No.", "ID de Usuario", "Nombre", "Fecha/Hora" o Fecha y Hora separadas, "Estado" C/In C/Out, "Dispositivo", y el reporte de primera y última marcación por día); mapeo manual de columnas si no lo reconoce; previsualización, deduplicación, empleados desconocidos (crear o asociar), errores por fila descargables. Zona America/Bogota.
3. Motor puro en `src/lib/asistencia/calculo/` con pruebas vitest en `tests/asistencia/`: empareja entradas y salidas (impares, dobles, cruce de medianoche), horas ordinarias, diurnas y nocturnas, extras, dominicales y festivos, tardanzas, salidas tempranas, ausencias. Ley colombiana con parámetros por vigencia (verifica con WebSearch y cita la fuente en comentarios): Ley 2101 de 2021 (47 h desde jul 2023, 46 h jul 2024, 44 h jul 2025, 42 h desde 15 jul 2026); Ley 2466 de 2025: nocturno de 19:00 a 06:00 desde 25 dic 2025, recargo nocturno 35 %, extra diurna 25 %, extra nocturna 75 %, dominical/festivo 80 % desde 1 jul 2025, 90 % desde 1 jul 2026, 100 % desde 1 jul 2027. Festivos de Colombia calculados (Ley Emiliani y Semana Santa). Todo editable; es información de apoyo, no liquidación de nómina (dilo en la interfaz).
4. Páginas con `requireUser` y roles (admin y talento_humano todo; produccion lectura de su equipo; empleado solo lo suyo y marcar): `panel/asistencia` (tablero del día), `panel/asistencia/importar` (asistente paso a paso), `panel/asistencia/marcar` (marcación web con hora del servidor), `panel/empleados` y `panel/empleados/[id]` (calendario mensual y horas), `panel/novedades`, `panel/reportes` (exporta Excel desde `src/app/api/asistencia/` y vista imprimible). Server actions con zod y `audit()` en ajustes manuales. Componentes en `src/components/panel/asistencia/`.
5. Textos en `messages/es/panel-asistencia.json` y `messages/en/panel-asistencia.json` (se montan solos bajo `panel.asistencia`).
6. Datos de prueba: `src/lib/asistencia/seed.ts` y un Excel de ejemplo con formato ZKTeco en `tests/asistencia/fixtures/`.

Privacidad: datos derivados de biometría (sensibles, Ley 1581 de 2012). No guardes plantillas de huella. Enlaza a `/legal/biometricos`.

Diseño denso y legible, números tabulares, oscuro y claro, bilingüe, accesible, colores semánticos y `estado-*`. Tus páginas van dentro del marco que hace el Agente 4 (`panel/layout.tsx`); no dependas de sus componentes. Mientras `requireUser` lance error, puedes ver tus pantallas con una ruta de demostración temporal en tu carpeta; bórrala al final.

Eres el número 3: `NEXT_DIST_DIR=.next-a3`, puerto 3130. Verifica: `pnpm test` en verde, `pnpm typecheck` sin errores tuyos, capturas de tus pantallas. En tu informe incluye los parámetros legales y su fuente.
