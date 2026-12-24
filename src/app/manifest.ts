import type { MetadataRoute } from "next";

import { DESCRICAO, NOME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NOME,
    short_name: "Raphael",
    description: DESCRICAO,
    lang: "pt-BR",
    start_url: "/",
    display: "browser",
    background_color: "#0c0b0a",
    theme_color: "#0c0b0a",
    icons: [
      { src: "/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
