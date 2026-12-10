import type { AbstractIntlMessages } from "next-intl";

type Mensajes = Record<string, AbstractIntlMessages>;

/**
 * Textos que viajan al navegador en las páginas públicas. Quedan fuera los internos, que solo se mandan
 * dentro del panel (con sesión): todo el espacio "panel" y los documentos legales internos (LEGAL_DOCS_INTERNOS).
 * Sin este filtro, cualquier visitante podría leerlos en el código fuente de cualquier página.
 */
export function mensajesPublicos(messages: AbstractIntlMessages): Mensajes {
  const { panel: _panel, ...resto } = messages as Mensajes;
  const { biometricos: _biometricos, ...legal } = (resto.legal ?? {}) as Mensajes;
  return { ...resto, legal };
}

/** Públicos más los de la pantalla de ingreso (panel.ingresar), sin el resto del panel. */
export function mensajesIngreso(messages: AbstractIntlMessages): Mensajes {
  const panel = (messages as Mensajes).panel as Mensajes | undefined;
  return { ...mensajesPublicos(messages), panel: { ingresar: panel?.ingresar ?? {} } };
}
