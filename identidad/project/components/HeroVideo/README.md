# HeroVideo

Apertura de la portada: un reel corto en bucle, sin sonido, con titular en Newsreader y dos acciones.

- El video ocupa todo el ancho, a sangre (`radius-0`). Encima, `velo` de abajo hacia arriba para que el texto cumpla contraste sobre cualquier cuadro.
- Botón de pausa siempre visible arriba a la derecha (requisito WCAG 2.2.2). Con `prefers-reduced-motion` el reel no arranca y se muestra un cuadro fijo.
- Titular `display-xl` (44 px en móvil), máximo dos líneas, con una palabra clave en cursiva `ambar`. Entradilla `lead`, máximo tres líneas.
- El reel dura de 20 a 40 segundos, sin textos quemados: el texto vive en HTML.
- La vista previa usa un degradado en lugar de video.
