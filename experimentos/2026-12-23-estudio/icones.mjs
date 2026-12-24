// Junta num arquivo só os ícones que o notebook usa: traços do Lucide (ISC) e logos do Simple Icons (CC0), pelo react-icons.
// Da raiz: node experimentos/2026-12-23-estudio/icones.mjs <pasta que tem o react-icons>
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
const TRACO = {
  hoje: "briefcase-business",
  tecnologias: "layers",
  ia: "sparkles",
  projetos: "rocket",
  formacao: "graduation-cap",
  trajetoria: "route",
  casa: "map-pin",
  hashord: "building-2",
  contato: "mail",
  web: "app-window",
  desktop: "monitor-cog",
  wifi: "wifi",
  revisao: "git-pull-request",
  documento: "file-text",
  escudo: "shield-check",
  tomada: "plug",
  modelos: "split",
  relogio: "clock",
  busca: "search",
  livro: "book-open",
  chave: "key-round",
  trava: "octagon-x",
  pessoa: "user-check",
  codigo: "code",
  agente: "bot",
  contexto: "brain",
  caderno: "notebook-pen",
  copiar: "copy",
  fora: "arrow-up-right",
  seta: "arrow-right",
  volta: "arrow-left",
  raio: "zap",
  cursor: "mouse-pointer-2",
  teste: "flask-conical",
  onibus: "bus",
  cadeado: "lock",
};
const LOGO = {
  ts: "SiTypescript",
  js: "SiJavascript",
  node: "SiNodedotjs",
  nest: "SiNestjs",
  react: "SiReact",
  next: "SiNextdotjs",
  expo: "SiExpo",
  electron: "SiElectron",
  postgres: "SiPostgresql",
  aws: "SiAmazonwebservices",
  docker: "SiDocker",
  actions: "SiGithubactions",
  tailwind: "SiTailwindcss",
  three: "SiThreedotjs",
  blender: "SiBlender",
  drizzle: "SiDrizzle",
  vitest: "SiVitest",
  posthog: "SiPosthog",
  vercel: "SiVercel",
  claude: "SiClaude",
  openai: "SiOpenai",
  github: "SiGithub",
};
const tracos = {};
for (const [k, arq] of Object.entries(TRACO)) {
  const s = readFileSync(
      `node_modules/lucide-react/dist/esm/icons/${arq}.js`,
      "utf8",
    ),
    nos = new Function(
      `return ${s.match(/__iconNode = (\[[^]*?\]);\nconst/)[1]}`,
    )();
  tracos[k] = nos
    .map(
      ([tag, at]) =>
        `<${tag} ${Object.entries(at)
          .filter(([a]) => a !== "key")
          .map(([a, v]) => `${a}="${v}"`)
          .join(" ")}/>`,
    )
    .join("");
}
const si = createRequire(resolve(process.argv[2], "package.json"))(
    "react-icons/si",
  ),
  logos = {};
for (const [k, nome] of Object.entries(LOGO)) {
  const nos = [si[nome]({}).props].flatMap(function abre(p) {
    return [p.children]
      .flat()
      .flatMap((c) =>
        c?.props?.d ? c.props.d : c?.props ? abre(c.props) : [],
      );
  });
  if (!nos.length) throw new Error(`sem desenho: ${nome}`);
  logos[k] = nos.join(" ");
}
writeFileSync(
  "experimentos/2026-12-23-estudio/icones.js",
  `// Gerado por icones.mjs. Traços do Lucide (ISC) e logos do Simple Icons (CC0).\nexport const TRACOS = ${JSON.stringify(tracos)};\nexport const LOGOS = ${JSON.stringify(logos)};\n`,
);
