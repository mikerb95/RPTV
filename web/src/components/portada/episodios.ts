import "server-only";
import { CANALES } from "./datos";

export type Episodio = { id: string; titulo: string; fecha: string; vistas: number; programa: string };

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/** Últimos videos de los canales de los programas, desde el RSS público de YouTube. Se regenera cada hora. */
export async function ultimosEpisodios(limite = 8): Promise<Episodio[]> {
  const listas = await Promise.all(
    CANALES.map(async (c) => {
      try {
        const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${c.id}`, { next: { revalidate: 3600 } });
        if (!r.ok) return [];
        const xml = await r.text();
        return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 4).map(([, e]) => ({
          id: /<yt:videoId>(.*?)<\/yt:videoId>/.exec(e)?.[1] ?? "",
          titulo: decode(/<title>([\s\S]*?)<\/title>/.exec(e)?.[1] ?? ""),
          fecha: /<published>(.*?)<\/published>/.exec(e)?.[1] ?? "",
          vistas: Number(/views="(\d+)"/.exec(e)?.[1] ?? 0),
          programa: c.programa,
        }));
      } catch {
        return [];
      }
    }),
  );
  return listas.flat().filter((e) => e.id).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, limite);
}
