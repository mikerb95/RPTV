# Despliegue del sitio RPTV en Vercel

El proyecto ya está enlazado al proyecto de Vercel `rptv-web` (carpeta
`.vercel/`) y la base Neon ya existe como integración de ese proyecto.
Esta guía sirve para preparar una máquina nueva y para el primer paso a
producción.

## 1. Variables de entorno

Las variables están en `.env.example`. La integración de Neon ya creó
`DATABASE_URL` y `DATABASE_URL_UNPOOLED` en Vercel. Faltan las propias
de la app:

| Variable | Dónde | Valor |
|---|---|---|
| `BETTER_AUTH_SECRET` | Production, Preview, Development | `openssl rand -base64 32`, uno distinto por entorno |
| `BETTER_AUTH_URL` | Production | `https://<dominio>` sin barra final |
| `BETTER_AUTH_URL` | Preview | se puede omitir si Better Auth usa `VERCEL_URL` |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://<dominio>` sin barra final |

Agrégalas desde el panel de Vercel (Settings > Environment Variables) o
con la CLI:

```bash
vercel env add BETTER_AUTH_SECRET production
vercel env add BETTER_AUTH_URL production
vercel env add NEXT_PUBLIC_SITE_URL production
```

Para trabajar en local, baja todo a `.env.local`:

```bash
vercel env pull .env.local
```

`NEXT_PUBLIC_SITE_URL` se usa en el sitemap, en robots, en las imágenes
para compartir y en los documentos legales. Si falta, se usa
`https://rafaelpovedatv.com`.

## 2. Base de datos

Las migraciones se generan con Drizzle y se aplican con la conexión
directa (`DATABASE_URL_UNPOOLED`, ver `drizzle.config.ts`):

```bash
pnpm db:generate   # solo si cambió algún archivo de src/db/schema/
pnpm db:migrate    # aplica las migraciones de ./drizzle a la base de .env.local
```

Revisa el SQL generado en `drizzle/` antes de aplicarlo. Para producción,
la forma más segura es crear una rama de Neon, migrar ahí, probar con un
despliegue de previsualización y después migrar la rama principal.

## 3. Primer administrador

No hay registro público. El primer admin se crea por terminal, con las
tablas ya migradas:

```bash
pnpm tsx src/lib/auth/crear-admin.ts --correo persona@rafaelpovedatv.com --nombre "Nombre Apellido"
```

La contraseña se pide por la terminal (o llega en `ADMIN_CLAVE`). Ese
admin crea al resto de usuarios desde el panel.

## 4. Desplegar

Cada push a la rama principal despliega en producción si el repositorio
está conectado en Vercel. A mano:

```bash
vercel          # previsualización
vercel --prod   # producción
```

`vercel.ts` define el comando de instalación, el de compilación, la región
y las cabeceras de seguridad. Para tener los tipos, instala
`@vercel/config` como dependencia de desarrollo y sigue la nota al inicio
del archivo.

## 5. Dominio propio

1. En Vercel: Settings > Domains > agrega `rafaelpovedatv.com` y
   `www.rafaelpovedatv.com`.
2. En el proveedor del dominio, crea los registros que muestra Vercel
   (registro `A` del dominio raíz y `CNAME` de `www`), o pasa los
   servidores de nombres a Vercel.
3. Deja un solo dominio canónico (recomendado: sin `www`) y redirige el
   otro con 308 desde el mismo panel.
4. Actualiza `NEXT_PUBLIC_SITE_URL` y `BETTER_AUTH_URL` con el dominio
   final y vuelve a desplegar.
5. Envía `https://<dominio>/sitemap.xml` en Google Search Console.

Si el sitio actual de RPTV vive en ese dominio, planea redirecciones 301
de sus URL antiguas a las nuevas antes de cambiar el DNS.

## 6. Cabeceras de seguridad y CSP

`vercel.ts` aplica HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`,
`Permissions-Policy` (permite autoplay y pantalla completa solo a
`youtube-nocookie.com`) y una Content Security Policy en modo
**Report-Only**.

Está en Report-Only porque Next.js y next-themes usan scripts en línea.
Para aplicarla:

1. Despliega y navega todo el sitio y el panel con la consola abierta.
   Cualquier recurso bloqueado aparece como aviso de CSP.
2. Agrega a la lista los orígenes legítimos que falten (por ejemplo, la
   analítica si se activa).
3. Cambia la clave `Content-Security-Policy-Report-Only` por
   `Content-Security-Policy`.

Para una CSP estricta sin `'unsafe-inline'` habría que generar un nonce
por petición en `src/proxy.ts`, lo que vuelve dinámicas todas las páginas.
No vale la pena para un sitio de contenido como este.

`HSTS` lleva `preload`: no lo envíes a hstspreload.org hasta que todos los
subdominios del dominio tengan HTTPS.

## 7. Lista de verificación antes de producción

**Contenido y legal**

- [ ] Un abogado revisó los documentos de `/legal` (español, que es el que
      rige).
- [ ] RPTV confirmó razón social, NIT, dirección, teléfono y buzones de
      `src/lib/site-config.ts`; ya no aparece ningún “Pendiente” en
      `/legal`.
- [ ] El buzón de protección de datos existe y alguien lo atiende (plazos
      de 10 y 15 días hábiles).
- [ ] RPTV confirmó si debe inscribir sus bases en el RNBD de la SIC.
- [ ] Si se cambia el texto de fondo de la política de datos, se subió
      `POLITICA_DATOS_VERSION` en `src/lib/legal.ts`.
- [ ] Contrato o términos de encargado aceptados con Vercel y Neon
      (transmisión internacional de datos).

**Técnica**

- [ ] Variables de producción cargadas (sección 1).
- [ ] Migraciones aplicadas a la rama principal de Neon y admin creado.
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` sin
      errores.
- [ ] `/sitemap.xml`, `/robots.txt` y `/manifest.webmanifest` responden
      con el dominio final.
- [ ] La imagen para compartir se ve bien (prueba la URL en el depurador
      de LinkedIn o de Facebook).
- [ ] Una ruta inexistente (`/es/no-existe`) muestra la página 404 de la
      marca con estado 404.
- [ ] El panel no se indexa (`X-Robots-Tag: noindex` en `/es/panel`).
- [ ] Sin errores de CSP inesperados en la consola.
- [ ] Probado en móvil y escritorio, tema claro y oscuro, español e
      inglés.
- [ ] Dominio con HTTPS y redirección del dominio alterno.
