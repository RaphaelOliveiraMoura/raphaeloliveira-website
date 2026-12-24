import type { MetadataRoute } from "next";

import { COM_PAGINA } from "@/lib/conteudo";
import { SITE } from "@/lib/site";

// a data muda à mão, junto com o conteúdo: data nova a cada deploy ensina o Google a ignorar o campo
const MUDOU = "2026-12-24";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    ...COM_PAGINA.map((p) => `/projetos/${p.slug}`),
    "/privacidade",
  ].map((rota) => ({ url: `${SITE}${rota}`, lastModified: MUDOU }));
}
