import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
// As páginas são estáticas e saem do CDN, então não há como pôr um nonce por visita: o script em linha do Next pede o
// 'unsafe-inline'. O 'wasm-unsafe-eval' e o blob: são do descompressor do modelo 3D.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ""}`,
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // sem isto o `next dev` do Next 16 escreve AGENTS.md e CLAUDE.md sozinho e suja a árvore
  agentRules: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:caminho*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/estudio/:arquivo*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  // o site antigo tinha inglês e espanhol; provisório até o novo ser traduzido
  async redirects() {
    return [
      {
        source: "/:lingua(en|es|pt-BR)/privacidade",
        destination: "/privacidade",
        permanent: false,
      },
      { source: "/:lingua(en|es|pt-BR)", destination: "/", permanent: false },
    ];
  },
  async rewrites() {
    return [
      // a tabela e o próximo jogo da visita Futebol: a API do Barça não libera outro domínio no navegador
      {
        source: "/estudio/barca/:rota(next-match|standings)",
        destination: "https://api.fc-barcelona.app/api/:rota",
      },
      // O proxy da PostHog (contrato em ~/projects/nexus/knowledge/metricas.md): bloqueador de anúncio corta
      // us.i.posthog.com, não o caminho do próprio site.
      {
        source: "/ingest/static/:caminho*",
        destination: "https://us-assets.i.posthog.com/static/:caminho*",
      },
      {
        source: "/ingest/:caminho*",
        destination: "https://us.i.posthog.com/:caminho*",
      },
    ];
  },
  // a API da PostHog usa barra no fim em alguns caminhos, e o redirecionamento automático do Next quebraria o repasse
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
