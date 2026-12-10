"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";

type Video = { id: string; titulo: string };
const Ctx = createContext<(v: Video) => void>(() => {});

/** Abre cualquier video de YouTube en un diálogo modal (youtube-nocookie, solo al pedirlo). */
export const useVideo = () => useContext(Ctx);

export function VideoProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations("home.video");
  const ref = useRef<HTMLDialogElement>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const abrir = useCallback((v: Video) => setVideo(v), []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (video && !d.open) d.showModal();
    if (!video && d.open) d.close();
  }, [video]);

  return (
    <Ctx.Provider value={abrir}>
      {children}
      <dialog
        ref={ref}
        onClose={() => setVideo(null)}
        onClick={(e) => e.target === ref.current && setVideo(null)}
        aria-label={video?.titulo ?? t("dialogo")}
        className="m-auto w-[min(92vw,1200px)] bg-transparent p-0 text-white backdrop:bg-black/85 backdrop:backdrop-blur-sm"
      >
        {video && (
          <div className="relative">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="truncate text-sm text-white/80">{video.titulo}</p>
              <button type="button" onClick={() => setVideo(null)} aria-label={t("cerrar")} className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                <X aria-hidden size={20} />
              </button>
            </div>
            <div className="aspect-video overflow-hidden rounded-md bg-black shadow-2xl">
              <iframe
                className="size-full"
                src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={video.titulo}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        )}
      </dialog>
    </Ctx.Provider>
  );
}
