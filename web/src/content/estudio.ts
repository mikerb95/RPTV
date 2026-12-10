import type { L } from "./types";

/**
 * Estudio y equipos de alquiler. Sin precios ni modelos inventados.
 * PENDIENTE con RPTV: medidas del estudio, fotos reales, lista de equipos con marca y modelo, condiciones de alquiler.
 */
export type CategoriaEquipo = {
  id: string;
  icono: "camera" | "aperture" | "lightbulb" | "mic" | "drone" | "move" | "monitor";
  titulo: L;
  texto: L;
};

export const estudio = {
  titulo: { es: "Un estudio pensado para televisión", en: "A studio built for television" },
  texto: {
    es: [
      "El mismo estudio donde RPTV graba sus programas está disponible para producciones externas: entrevistas, programas de opinión, pódcast en video, lanzamientos y contenido para marcas.",
      "Se alquila con o sin personal técnico, y puede complementarse con equipos de cámara, iluminación y audio de nuestro inventario y con salas de edición para terminar el material el mismo día.",
    ],
    en: [
      "The studio where RPTV records its own shows is available to outside productions: interviews, talk shows, video podcasts, launches and branded content.",
      "Rent it with or without crew, and add cameras, lighting and audio from our inventory, plus editing suites to finish the footage the same day.",
    ],
  },
  usos: {
    es: ["Programas y entrevistas", "Pódcast en video", "Lanzamientos y eventos", "Comerciales y contenido de marca"],
    en: ["Shows and interviews", "Video podcasts", "Launches and events", "Commercials and branded content"],
  },
} satisfies Record<string, L | L<string[]>>;

export const categoriasEquipo: CategoriaEquipo[] = [
  {
    id: "camaras",
    icono: "camera",
    titulo: { es: "Cámaras", en: "Cameras" },
    texto: { es: "Cámaras de cine digital y de televisión para estudio, rodaje y transmisión.", en: "Digital cinema and broadcast cameras for studio, field and live work." },
  },
  {
    id: "optica",
    icono: "aperture",
    titulo: { es: "Óptica", en: "Lenses" },
    texto: { es: "Lentes fijos y zoom con sus accesorios de soporte y enfoque.", en: "Prime and zoom lenses with support and focus accessories." },
  },
  {
    id: "iluminacion",
    icono: "lightbulb",
    titulo: { es: "Iluminación", en: "Lighting" },
    texto: { es: "Luces LED y de estudio, modificadores y control para interiores y exteriores.", en: "LED and studio fixtures, modifiers and control for interiors and exteriors." },
  },
  {
    id: "audio",
    icono: "mic",
    titulo: { es: "Audio", en: "Audio" },
    texto: { es: "Micrófonos inalámbricos y de cañón, grabadores y consolas.", en: "Wireless and shotgun microphones, recorders and mixers." },
  },
  {
    id: "drones",
    icono: "drone",
    titulo: { es: "Drones", en: "Drones" },
    texto: { es: "Tomas aéreas con piloto certificado, sujetas a permisos de vuelo.", en: "Aerial shots with a certified pilot, subject to flight permits." },
  },
  {
    id: "soportes",
    icono: "move",
    titulo: { es: "Soportes y movimiento", en: "Grip and movement" },
    texto: { es: "Trípodes, estabilizadores, grúas y rieles para movimientos de cámara.", en: "Tripods, gimbals, cranes and dollies for camera movement." },
  },
  {
    id: "salas",
    icono: "monitor",
    titulo: { es: "Salas de edición", en: "Editing suites" },
    texto: { es: "Más de 30 salas de edición y graficación, por horas o jornadas.", en: "More than 30 editing and graphics suites, by the hour or by the day." },
  },
];

export const pasosReserva: { titulo: L; texto: L }[] = [
  { titulo: { es: "Solicite disponibilidad", en: "Check availability" }, texto: { es: "Indique fechas, horario y equipos que necesita.", en: "Tell us the dates, hours and equipment you need." } },
  { titulo: { es: "Reciba la cotización", en: "Get a quote" }, texto: { es: "Confirmamos disponibilidad y le enviamos condiciones y valor.", en: "We confirm availability and send terms and pricing." } },
  { titulo: { es: "Reserve", en: "Book" }, texto: { es: "Con la aprobación, bloqueamos estudio y equipos a su nombre.", en: "Once approved, we hold the studio and gear in your name." } },
  { titulo: { es: "Entrega y devolución", en: "Pickup and return" }, texto: { es: "Entregamos con revisión de estado y acta, y recibimos igual.", en: "Equipment is checked out and returned with a condition report." } },
];
