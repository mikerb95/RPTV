import type { L } from "./types";
import type { TipoProyecto } from "./formularios";

/** Servicios de RPTV. Textos nuevos a partir del sitio actual y la propuesta. PENDIENTE: casos y video por servicio. */
export type Servicio = {
  id: string;
  icono: "clapperboard" | "radio" | "newspaper" | "megaphone" | "film" | "warehouse";
  titulo: L;
  resumen: L;
  incluye: L<string[]>;
  /** Tipo de proyecto que se preselecciona en el formulario de cotización. */
  tipoProyecto: TipoProyecto;
};

export const servicios: Servicio[] = [
  {
    id: "produccion",
    icono: "clapperboard",
    titulo: { es: "Producción de programas y documentales", en: "Series and documentary production" },
    resumen: {
      es: "Del formato a la entrega para emisión. Desarrollamos, investigamos, rodamos y terminamos programas, series y documentales para canales y plataformas.",
      en: "From format to broadcast delivery. We develop, research, shoot and finish shows, series and documentaries for broadcasters and platforms.",
    },
    incluye: {
      es: ["Desarrollo de formato e investigación periodística", "Guion, preproducción y logística de rodaje", "Equipos técnicos y personal propios", "Entrega con especificaciones de cada canal"],
      en: ["Format development and investigative research", "Scripting, pre-production and shoot logistics", "In-house crew and equipment", "Delivery to each broadcaster's specifications"],
    },
    tipoProyecto: "programa",
  },
  {
    id: "vivo",
    icono: "radio",
    titulo: { es: "Transmisiones en vivo y streaming", en: "Live broadcasts and streaming" },
    resumen: {
      es: "Eventos, foros, lanzamientos y cubrimientos especiales con producción multicámara, emitidos a canales de televisión y plataformas digitales.",
      en: "Events, forums, launches and special coverage with multi-camera production, delivered to TV channels and digital platforms.",
    },
    incluye: {
      es: ["Producción multicámara con dirección en sitio", "Señal para canales y salidas a YouTube, Facebook y otras plataformas", "Gráficas, rótulos y repeticiones en vivo", "Grabación completa y cortes para redes"],
      en: ["Multi-camera production with on-site direction", "Feeds for broadcasters plus YouTube, Facebook and other platforms", "Live graphics, lower thirds and replays", "Full recording and social media cutdowns"],
    },
    tipoProyecto: "transmision",
  },
  {
    id: "agencia",
    icono: "newspaper",
    titulo: { es: "Agencia de noticias", en: "News agency" },
    resumen: {
      es: "Notas periodísticas listas para emitir que llegan a una red de medios y emisoras aliadas. Una vía directa para que su historia tenga cobertura.",
      en: "Broadcast-ready news stories distributed to a network of partner outlets and radio stations. A direct path for your story to get coverage.",
    },
    incluye: {
      es: ["Cobertura periodística con equipo propio", "Notas en video, audio y texto", "Distribución a medios y emisoras aliadas", "Informe de publicación"],
      en: ["News coverage by our own crew", "Stories in video, audio and text", "Distribution to partner outlets and radio stations", "Publication report"],
    },
    tipoProyecto: "agencia",
  },
  {
    id: "marcas",
    icono: "megaphone",
    titulo: { es: "Contenido para marcas", en: "Branded content" },
    resumen: {
      es: "Comerciales, contenido de marca y campañas que se cuentan con oficio periodístico. Piezas para televisión, digital y medios alternativos.",
      en: "Commercials, branded content and campaigns told with a journalist's craft. Pieces for TV, digital and below-the-line media.",
    },
    incluye: {
      es: ["Concepto creativo y guion", "Comerciales y piezas institucionales", "Cortes verticales y formatos para redes", "Campañas ATL y BTL"],
      en: ["Creative concept and script", "Commercials and corporate films", "Vertical cutdowns and social formats", "ATL and BTL campaigns"],
    },
    tipoProyecto: "marca",
  },
  {
    id: "posproduccion",
    icono: "film",
    titulo: { es: "Posproducción", en: "Post-production" },
    resumen: {
      es: "Edición, graficación, color y sonido en salas propias. Terminamos su material con estándares de televisión, aunque no lo hayamos rodado nosotros.",
      en: "Editing, motion graphics, color and sound in our own suites. We finish your footage to broadcast standards, even if we did not shoot it.",
    },
    incluye: {
      es: ["Más de 30 salas de edición y graficación", "Corrección de color y mezcla de sonido", "Subtítulos y versiones por idioma", "Masters para emisión y plataformas"],
      en: ["More than 30 editing and graphics suites", "Color grading and sound mixing", "Subtitles and language versions", "Masters for broadcast and streaming"],
    },
    tipoProyecto: "posproduccion",
  },
  {
    id: "alquiler",
    icono: "warehouse",
    titulo: { es: "Alquiler de estudio y equipos", en: "Studio and equipment rental" },
    resumen: {
      es: "Estudio de grabación, cámaras, luces, audio y salas de edición disponibles para producciones externas, con el respaldo técnico de RPTV.",
      en: "Recording studio, cameras, lighting, audio and editing suites available to outside productions, backed by RPTV's technical team.",
    },
    incluye: {
      es: ["Estudio para programas, entrevistas y pódcast", "Cámaras, óptica, iluminación y audio", "Salas de edición por horas o jornadas", "Personal técnico a solicitud"],
      en: ["Studio for shows, interviews and podcasts", "Cameras, lenses, lighting and audio", "Editing suites by the hour or day", "Technical crew on request"],
    },
    tipoProyecto: "alquiler",
  },
];

/** Cómo trabajamos: etapas de un proyecto con RPTV. */
export const proceso: { titulo: L; texto: L }[] = [
  {
    titulo: { es: "Brief", en: "Brief" },
    texto: { es: "Nos cuenta qué necesita, para quién y para cuándo. Respondemos con preguntas concretas.", en: "Tell us what you need, for whom and by when. We reply with specific questions." },
  },
  {
    titulo: { es: "Propuesta", en: "Proposal" },
    texto: { es: "Enviamos enfoque, cronograma y cotización por etapas, sin costos ocultos.", en: "We send an approach, a schedule and a phased quote with no hidden costs." },
  },
  {
    titulo: { es: "Producción", en: "Production" },
    texto: { es: "Un productor responsable lo acompaña de la preproducción al rodaje.", en: "A dedicated producer guides you from pre-production through the shoot." },
  },
  {
    titulo: { es: "Entrega", en: "Delivery" },
    texto: { es: "Revisiones acordadas y entrega en los formatos de cada pantalla.", en: "Agreed rounds of review and delivery in every screen's format." },
  },
];
