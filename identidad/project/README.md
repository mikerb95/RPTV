RPTV es la identidad de Rafael Poveda Televisión: una productora de Bogotá con 17 años de trayectoria, 10 premios Emmy y producciones emitidas en 35 canales. La marca debe sentirse como un medio de prestigio periodístico: sobria, segura de sí misma y con el video como protagonista. Parte del logo oficial (monograma rp blanco con su reflejo en ámbar y el nombre en gris, sobre negro) y lo extiende al sitio web, al panel interno RPTV Central, a las gráficas al aire, a las redes y a la papelería.

## Esencia

- **Autoridad sin estridencia.** Se demuestra con trabajo, premios y cifras con fecha, nunca con adjetivos.
- **La historia primero.** Cada pieza abre con la historia o el resultado; la empresa va después.
- **Negro para ver, blanco para trabajar.** El sitio es negro, como una sala de cine, para que brillen el video y el ámbar; el panel y los documentos van en blanco para leer muchas horas.

## Voz y redacción

- Trate al cliente de **usted** en el sitio, documentos y correos. El tuteo queda para redes sociales y convocatorias de empleo.
- Titulares en oración, nunca en mayúsculas sostenidas. Sin signos de exclamación ni emojis.
- Frases cortas y concretas. Cifras con fecha de corte y fuente; formato colombiano (6.005.281; 2,8 M; $ 15.900.000).
- Tildes siempre, también en mayúsculas: Televisión, Bolívar, Producción.
- Verbo primero en botones: Solicitar cotización, Ver producciones, Reservar estudio.

| Antes (sitio actual) | Ahora |
| --- | --- |
| LE DAMOS VIDA A LAS IDEAS Y LAS HACEMOS CRECER | La investigación que emitieron 35 canales |
| Creamos proyectos únicos 👍👍👍 | Cinco marcas propias con 6 millones de personas alcanzadas |
| contáctenos | Solicitar cotización |
| mas de 30 salas de edición | Más de 30 salas de edición y graficación |

## Logo

Use siempre los archivos del grupo Logos, nunca un redibujo. La versión principal es el negativo con fondo transparente (`rptv-logo-negativo.png`: rp blanco, reflejo `ambar`, nombre `grafito`) sobre `surface` oscuro, video y fotos oscuras. Sobre blanco va el positivo (`rptv-logo-positivo.png`, rp en negro). No ponga el logo sobre la banda `ambar` ni sobre colores medios: el nombre gris pierde contraste. Zona de respeto: el alto de la r del monograma. Mínimo 96 px de ancho; por debajo, solo el ícono. El componente Logo detalla usos y prohibiciones.

## Color

La dirección es **Cine**: negro profundo y el ámbar del logo a plena potencia, como una sala oscura con un solo foco. Los colores de marca son exactamente los del logo oficial: `negro` (#0b0b0c), `ambar` (#fbb040), `blanco` y `grafito` (#58595b). No hay azules ni grises fríos: todo neutro es negro o gris cálido.

Proporción en el sitio: 65 % negro (`surface`, video, fotos), 20 % blanco y grises (`ink`, `ink-muted`) y 15 % ámbar. El ámbar no se usa en detalles tímidos: va en campos grandes que se ven desde lejos.

- Fondo de página: `surface`. Tarjetas y campos: `surface-raised`. Pie y pozos: `surface-sunken`.
- Texto: `ink` y `ink-muted`, 4,5:1 o más sobre las tres superficies en los dos temas.
- La banda ámbar (`banda` con `on-banda`) es la firma de la marca: cifras, llamado final a la acción, cabecera de secciones clave. Una o dos por página.
- Acción principal: `accion` con `on-accion`. En el sitio es ámbar con texto negro; en el panel claro, negro con texto ámbar. Nunca texto blanco sobre ámbar.
- Palabra clave del titular en cursiva y `destacado`; enlaces en `enlace`, subrayados. En claro ambos resuelven a `ambar-700`, porque el ámbar puro no se lee sobre blanco.
- Texto sobre foto o video: `velo` debajo y texto blanco encima.
- `cobre` solo para luz de escena y gráficas de apoyo.
- `envivo` (rojo) solo para la señal EN VIVO. Los estados del panel (`estado-*`) siempre llevan palabra y forma, no solo color.
- `grafito` es del logotipo; no se usa en interfaz.

## Tipografía

Dos familias de Google Fonts, gratuitas y con licencia abierta para web, video e impresos:

- **Newsreader** (`display`): serif diseñada para medios de noticias. Titulares, cifras y citas. Con eje óptico: a mayor tamaño, trazo más fino y elegante.
- **Instrument Sans** (`sans`): texto, interfaz, tablas y formularios. Su versión condensada (`font-stretch: 75%`) es la letra de los rótulos al aire, las miniaturas y las piezas verticales.

| Estilo | Escritorio | Móvil | Uso |
| --- | --- | --- | --- |
| `display-xl` | 72 px | 44 px | Hero y ficha de producción |
| `display-l` | 56 px | 38 px | Apertura de sección |
| `titulo-1` | 44 px | 34 px | H1 de páginas internas |
| `titulo-2` | 34 px | 28 px | H2, títulos de pantalla del panel |
| `titulo-3` | 26 px | 22 px | H3, tarjetas, episodios |
| `lead` | 20 px | 18 px | Entradilla |
| `cuerpo` | 17 px | 16 px | Texto corrido del sitio |
| `cuerpo-panel` | 15 px | 15 px | Panel interno |
| `nota` | 13 px | 13 px | Leyendas y legales, nunca menos |

Use `clamp()` entre el valor de móvil y el de escritorio. Un solo H1 por página. Texto corrido hasta `ancho-texto` (68 caracteres). Números de tablas con `tabular-nums`.

## Retícula y espacio

Contenido hasta `ancho-contenido` (1240 px) con `margen-lateral`; las bandas de color y el video van a todo el ancho. Retícula de 12 columnas en escritorio, 6 en tableta y 4 en móvil, con `medianil`. Escala de espacio en múltiplos de 4 (`space-1` a `space-10`): secciones con `space-9` en escritorio y `space-8` en móvil.

Radios: la imagen nunca se redondea (`radius-0`); el sitio usa cortes casi rectos (`radius-xs`) por su carácter editorial; el panel, más amable, usa `radius-md` y `radius-lg`.

## Imagen y video

- Fotografía real de rodajes, estudio, salas y equipo humano de RPTV. Nada de bancos de imágenes.
- Corrección de color común, cálida y contrastada: negros profundos, luces doradas hacia el ámbar, piel natural.
- Proporciones: 16:9 para video y miniaturas, 2:3 para pósteres de programa, 9:16 para piezas verticales, 4:5 para retratos.
- Todo video lleva subtítulos; las piezas largas, capítulos y transcripción. El reel de portada tiene botón de pausa visible.

## Movimiento

Como un corte de edición suave: fundidos y barridos con `curva-base`, sin rebotes ni giros. `dur-rapida` para hover y foco, `dur-base` para menús, `dur-escena` para cambios de video y rótulos. Con `prefers-reduced-motion` todo movimiento se desactiva y el reel muestra un cuadro fijo.

## Iconografía

RPTV no tiene un juego de íconos propio. Se adopta **Lucide** (código abierto) a 24 px con trazo de 1,75 px y puntas redondeadas, en el color del texto que acompaña. Es una incorporación de este sistema, no un activo heredado. Sin emojis en el sitio, el panel ni los documentos.

## Superficies

- **Sitio web:** tema oscuro por defecto, claro opcional. Componentes Navegacion, HeroVideo, TarjetaProduccion, Cifra, CampoFormulario y Boton.
- **Panel RPTV Central:** tema claro por defecto, oscuro opcional. Componentes EstadoEquipo, TablaInventario, Indicador, y Boton con `rp-btn-panel`.
- **Al aire:** RotuloNombre y mosca del canal, en Instrument Sans condensada sobre `negro` y `ambar`.
- **Redes:** MiniaturaYouTube y PiezaVertical.
- **Papelería digital:** FirmaCorreo y DocumentoCotizacion (también acta de entrega e informes).

## Submarcas y producciones

Arquitectura respaldada: cada programa conserva su logo y recibe un color propio (`prog-testigo`, `prog-impacto-mundo`, `prog-impacto-ve`, `prog-noticias`, `prog-kurda`) para pósteres, miniaturas y fichas, con la tipografía y la retícula de RPTV. En cierres y créditos aparece "Una producción de Rafael Poveda Televisión" con el logo negativo. Los colores de programa son provisionales hasta cotejarlos con cada logo.

## Accesibilidad

Meta WCAG 2.2 AA en todas las superficies digitales. Todos los pares de texto de este sistema superan 4,5:1 en los dos temas; bordes de control y anillo de foco, 3:1. Foco visible con `focus-ring` (2 px sólidos con 2 px de separación). Áreas táctiles de 44 px. Estados con palabra y forma además de color. Formularios con etiqueta visible y autorización de datos personales.

## Pendientes por confirmar con RPTV

- El logo en vector (SVG, AI o PDF): el archivo entregado mide 500 px y no alcanza para impresos ni pantallas grandes. Si existe, también una versión horizontal.
- Aprobación del logo positivo (rp en negro) para fondos blancos: es una versión derivada del archivo oficial.
- Logos de cada programa para fijar los colores `prog-*`.
- Cifras públicas (emisoras, medios aliados, clientes) y su fecha de corte.
