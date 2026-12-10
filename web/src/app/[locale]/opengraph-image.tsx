import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import es from "../../../messages/es/legal.json";
import en from "../../../messages/en/legal.json";
import { routing } from "@/i18n/routing";

/** Textos leídos del JSON directamente: next-intl con locale explícito igual consulta headers() y aquí no hay petición. */
const OG = { es: es.og, en: en.og };
const og = (locale: string) => OG[locale === "en" ? "en" : "es"];

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateImageMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return [{ id: "rptv", alt: og(locale).alt, size, contentType }];
}

/** Imagen para compartir en redes: identidad "Cine" (negro y ámbar) con el logo negativo. */
export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = og(locale);
  const logo = await readFile(join(process.cwd(), "public/brand/rptv-logo-negativo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: "#0b0b0c", backgroundImage: "radial-gradient(circle at 88% 8%, rgba(251,176,64,0.42) 0%, rgba(251,176,64,0) 48%)", color: "#f5f5f4", fontFamily: "Georgia, serif" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: "#fbb040" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px 90px", width: "100%" }}>
          <img src={logoSrc} width={205} height={180} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 80, lineHeight: 1.02, letterSpacing: -1.5 }}>Rafael Poveda Televisión</div>
            <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 18, fontSize: 32, color: "#a8a8ad", fontFamily: "sans-serif" }}>
              <div style={{ width: 14, height: 14, borderRadius: 9999, background: "#fbb040" }} />
              <span>{t.tagline}</span>
              <span style={{ color: "#6e6e75" }}>·</span>
              <span>{t.place}</span>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
