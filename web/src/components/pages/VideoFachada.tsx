"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { Poster } from "./Poster";

/**
 * Fachada ligera de YouTube: muestra póster o miniatura y solo carga el iframe de youtube-nocookie.com al hacer clic.
 * Sin youtubeId (PENDIENTE) muestra el póster del programa con un aviso.
 */
export function VideoFachada({ youtubeId, titulo, kicker, color }: { youtubeId: string | null; titulo: string; kicker: string; color: string }) {
  const t = useTranslations("site.ficha.video");
  const [activo, setActivo] = useState(false);

  if (!youtubeId) {
    return (
      <figure className="relative">
        <Poster titulo={titulo} kicker={kicker} color={color} formato="horizontal" />
        <figcaption className="absolute bottom-4 right-4 rounded-xs bg-black/70 px-3 py-1.5 text-[13px] text-white">{t("pendiente")}</figcaption>
      </figure>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        {activo ? (
          <motion.iframe
            key="iframe"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 size-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0&cc_load_policy=1`}
            title={t("iframe", { titulo })}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <motion.button
            key="fachada"
            type="button"
            exit={{ opacity: 0 }}
            onClick={() => setActivo(true)}
            className="group absolute inset-0 size-full text-white"
            aria-label={t("reproducir", { titulo })}
          >
            <Image src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
            <span className="absolute inset-0 bg-[var(--velo)] opacity-50 transition-opacity group-hover:opacity-30" />
            <span className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#fbb040] text-[#111114] shadow-xl transition-transform motion-safe:group-hover:scale-110">
              <Play aria-hidden size={30} fill="currentColor" className="translate-x-0.5" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
