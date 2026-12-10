import { notFound } from "next/navigation";

/** Cualquier /legal/<algo> que no sea un documento muestra la 404 localizada de la marca. */
export default function LegalNoEncontrado() {
  notFound();
}
