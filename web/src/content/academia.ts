import type { L } from "./types";

/**
 * Academia RPTV: reemplaza la antigua página de talleres.
 * PENDIENTE con RPTV: calendario, cupos, valores, docentes y certificación. No se publican fechas hasta confirmarlas.
 */
export const lineasAcademia: { id: string; icono: "newspaper" | "camera" | "film" | "mic"; titulo: L; texto: L }[] = [
  {
    id: "periodismo",
    icono: "newspaper",
    titulo: { es: "Periodismo de investigación", en: "Investigative journalism" },
    texto: {
      es: "Cómo se construye una historia como las de Testigo Directo: fuentes, verificación y estructura.",
      en: "How a story like those on Testigo Directo is built: sourcing, verification and structure.",
    },
  },
  {
    id: "camara",
    icono: "camera",
    titulo: { es: "Cámara e iluminación", en: "Camera and lighting" },
    texto: {
      es: "Práctica en el estudio con el equipo que usamos en nuestras producciones.",
      en: "Hands-on practice in our studio with the gear we use on our productions.",
    },
  },
  {
    id: "edicion",
    icono: "film",
    titulo: { es: "Edición y posproducción", en: "Editing and post-production" },
    texto: {
      es: "Montaje para televisión y redes, color y sonido en nuestras salas.",
      en: "Editing for TV and social media, color and sound in our suites.",
    },
  },
  {
    id: "presentacion",
    icono: "mic",
    titulo: { es: "Presentación y locución", en: "On-camera and voice" },
    texto: {
      es: "Voz, presencia frente a cámara y manejo del teleprónter.",
      en: "Voice, on-camera presence and teleprompter skills.",
    },
  },
];
