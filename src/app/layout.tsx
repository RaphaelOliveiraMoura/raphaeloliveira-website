import type { Metadata, Viewport } from "next";

import { DESCRICAO, NOME, SITE, TITULO } from "@/lib/site";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITULO, template: `%s | ${NOME}` },
  description: DESCRICAO,
  applicationName: NOME,
  authors: [{ name: NOME, url: SITE }],
  creator: NOME,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: NOME,
    title: TITULO,
    description: DESCRICAO,
    url: SITE,
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = {
  themeColor: "#0c0b0a",
  viewportFit: "cover",
};

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
