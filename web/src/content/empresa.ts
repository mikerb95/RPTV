import { aniosTrayectoria } from "@/lib/site-config";
import type { L } from "./types";

/**
 * Datos públicos de la empresa para nosotros, agencia y bandas de cifras.
 * Fuente: sitio actual de RPTV, revisado el 7 de diciembre de 2026 (propuesta).
 * PENDIENTE con RPTV: confirmar cada cifra y su fecha de corte antes de publicar.
 */
export type Cifra = { valor: string; texto: L; pendiente?: boolean };

export const FECHA_CORTE_CIFRAS: L = { es: "diciembre de 2026", en: "December 2026" };

export const cifrasEmpresa: Cifra[] = [
  { valor: "10", texto: { es: "premios Emmy", en: "Emmy Awards" } },
  { valor: "2", texto: { es: "premios Simón Bolívar", en: "Simón Bolívar journalism awards" } },
  { valor: "35", texto: { es: "canales emiten Testigo Directo", en: "channels air Testigo Directo" }, pendiente: true },
  { valor: String(aniosTrayectoria()), texto: { es: "años de trayectoria", en: "years on air" } },
];

export const cifrasAudiencia: Cifra[] = [
  { valor: "6.005.281", texto: { es: "personas alcanzadas con proyectos digitales", en: "people reached by digital projects" }, pendiente: true },
  { valor: "2,8 M", texto: { es: "seguidores de Testigo Directo", en: "Testigo Directo followers" }, pendiente: true },
  { valor: "+100", texto: { es: "profesionales en el equipo", en: "professionals on the team" }, pendiente: true },
  { valor: "+30", texto: { es: "salas de edición y graficación", en: "editing and graphics suites" }, pendiente: true },
];

export const cifrasAgencia: Cifra[] = [
  { valor: "+700", texto: { es: "medios descargan nuestro contenido", en: "outlets download our content" }, pendiente: true },
  { valor: "+150", texto: { es: "emisoras transmiten Radio Colombia", en: "radio stations carry Radio Colombia" }, pendiente: true },
];

/** Perfil del director general. Solo datos que constan en el sitio actual. PENDIENTE: retrato y biografía aprobada. */
export const director = {
  nombre: "Rafael Poveda",
  cargo: { es: "Director general", en: "Executive director" } satisfies L,
  bio: {
    es: [
      "Periodista y productor. Fue corresponsal de Telemundo Network y ha producido para CNN, Fox News, Univisión y ABC de Australia.",
      "Fundó la productora en Bogotá para contar historias reales con el rigor de la investigación periodística y llevarlas a canales y plataformas de todo el mundo.",
    ],
    en: [
      "Journalist and producer. He was a correspondent for Telemundo Network and has produced for CNN, Fox News, Univision and Australia's ABC.",
      "He founded the company in Bogotá to tell true stories with the rigor of investigative journalism and bring them to channels and platforms around the world.",
    ],
  } satisfies L<string[]>,
};

/** Principios editoriales de la casa. Redacción nueva a partir de la identidad. */
export const principios: { titulo: L; texto: L }[] = [
  {
    titulo: { es: "La historia primero", en: "Story first" },
    texto: {
      es: "Cada proyecto empieza por una pregunta periodística: qué pasó, a quién le importa y quién puede contarlo.",
      en: "Every project starts with a reporter's question: what happened, who cares and who can tell it.",
    },
  },
  {
    titulo: { es: "Rigor verificable", en: "Verifiable rigor" },
    texto: {
      es: "Fuentes contrastadas, contexto y respeto por los protagonistas. Sin sensacionalismo.",
      en: "Checked sources, context and respect for the people on screen. No sensationalism.",
    },
  },
  {
    titulo: { es: "Oficio técnico", en: "Technical craft" },
    texto: {
      es: "Equipo, estudio y salas propias para controlar la calidad de principio a fin.",
      en: "Our own crew, studio and suites, so quality is controlled from start to finish.",
    },
  },
  {
    titulo: { es: "Alcance real", en: "Real reach" },
    texto: {
      es: "Contenidos pensados para televisión, radio y plataformas, con audiencias que se pueden medir.",
      en: "Content built for TV, radio and digital platforms, with audiences that can be measured.",
    },
  },
];
