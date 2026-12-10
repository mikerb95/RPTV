import { clsx } from "clsx";

/** Clases de botón de la identidad. Úsalas en <Link>, <a> o <button>: className={buttonClass("primario")}. */
export function buttonClass(variant: "primario" | "secundario" | "texto" = "primario", size: "md" | "lg" = "md") {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    variant === "texto" ? (size === "lg" ? "text-base" : "text-[15px]") : size === "lg" ? "px-7 py-3.5 text-base" : "px-5 py-2.5 text-[15px]",
    variant === "primario" && "bg-accion text-on-accion hover:bg-accion-hover",
    variant === "secundario" && "border border-line-strong text-ink hover:border-ink",
    variant === "texto" && "text-enlace underline decoration-1 underline-offset-4 hover:decoration-2",
  );
}
