import { notFound } from "next/navigation";

/** Cualquier ruta inexistente dentro de un idioma cae en la 404 de marca ([locale]/not-found.tsx). */
export default function CatchAll() {
  notFound();
}
