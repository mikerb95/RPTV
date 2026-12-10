import type { MetadataRoute } from "next";
import common from "../../messages/es/common.json";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rafael Poveda Televisión",
    short_name: "RPTV",
    description: common.meta.description,
    lang: "es-CO",
    start_url: "/es",
    scope: "/",
    display: "standalone",
    background_color: "#0b0b0c",
    theme_color: "#0b0b0c",
    icons: [
      { src: "/brand/rptv-icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/rptv-icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
