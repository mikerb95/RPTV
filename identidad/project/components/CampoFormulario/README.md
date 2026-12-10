# CampoFormulario

Campo de formulario con etiqueta visible encima, mensaje de error que explica cómo corregir y casilla de autorización de datos.

- Etiqueta `etiqueta`, campo de 48 px de alto, texto de 16 px, borde `line-strong`, fondo `surface-raised`.
- Nunca usar el texto de ejemplo como única etiqueta.
- Error: borde de 2 px en `estado-critico`, mensaje debajo enlazado con `aria-describedby` y `aria-invalid="true"`.
- Todo formulario que recoja datos personales lleva la casilla de autorización con enlace a la política (Ley 1581 de 2012).
- El brief de cotización va por pasos: tipo de proyecto, fechas, presupuesto aproximado, archivos.
