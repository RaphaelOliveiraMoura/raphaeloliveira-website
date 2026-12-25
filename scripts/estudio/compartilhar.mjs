// Gera as imagens de compartilhamento dos projetos. Os ícones saem do favicon.mjs. Da raiz:
// node scripts/estudio/compartilhar.mjs [--capa] [http://localhost:5310] ; o navegador pode vir de NAVEGADOR=<caminho>
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { CASOS } from "../../src/estudio/projetos.js";

const args = process.argv.slice(2),
  url = args.find((a) => a.startsWith("http")) ?? "http://localhost:5310",
  b = await chromium.launch({
    executablePath: process.env.NAVEGADOR,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  }),
  p = await b.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    bypassCSP: true,
  });
const SAI = "public/estudio/compartilhar/";
mkdirSync(SAI, { recursive: true });
const letra = `@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${readFileSync("public/estudio/fontes/archivo.woff2", "base64")});font-weight:400 800;font-stretch:62% 125%}*{box-sizing:border-box;margin:0}`,
  tirar = async (html, para) => {
    await p.setContent(html);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: para, type: "jpeg", quality: 88 });
  };
for (const c of Object.values(CASOS).filter((x) => x.link)) {
  const img = readFileSync(`public/estudio/telas/${c.img}.webp`, "base64");
  await tirar(
    `<style>${letra}body{width:1200px;height:630px;background:#fbf6ed;color:#2a2018;font:500 27px/1.35 Archivo;display:grid;grid-template-columns:470px 1fr;overflow:hidden}
    div{padding:64px 0 56px 64px;display:flex;flex-direction:column}h1{font:600 68px/.98 Archivo;font-stretch:116%;letter-spacing:-.045em}p{margin-top:22px}b{margin-top:auto;font-weight:600;font-size:23px}
    img{height:510px;width:816px;margin:60px 0 0 56px;border-radius:20px;object-fit:cover}</style><div><h1>${c.nome}</h1><p>${c.frase}</p><b>Raphael de Oliveira Moura</b></div><img src="data:image/webp;base64,${img}">`,
    `${SAI}${c.slug}.jpg`,
  );
}
// a capa no ar é a sala de noite, escolhida em 2026-12-25. O site hoje abre de dia, e refazer trocaria a foto:
// por isso só com --capa e o site de pé, e o alt precisa acompanhar a luz que sair
if (!args.includes("--capa")) {
  await b.close();
  process.exit(0);
}
await p.setViewportSize({ width: 1200, height: 630 });
await p.goto(url);
await p.waitForFunction(() => window.PRONTO, null, { timeout: 50000 });
await p.waitForTimeout(6000);
await p.addStyleTag({
  content:
    "#rolo,#pontos,#dica,#toques,#barra,#arraste,header{display:none!important}.capa{position:fixed;z-index:9;left:64px;bottom:58px;color:#fff;font:500 29px/1.3 Archivo}.capa b{display:block;font:600 76px/.98 Archivo;font-stretch:118%;letter-spacing:-.045em;margin-bottom:20px}",
});
await p.evaluate(() =>
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="capa"><b>Raphael de<br>Oliveira Moura</b>Tech Lead e engenheiro de software</div>`,
  ),
);
await p.screenshot({
  path: "src/app/opengraph-image.jpg",
  type: "jpeg",
  quality: 88,
});
writeFileSync(
  "src/app/opengraph-image.alt.txt",
  "O estúdio em 3D de Raphael de Oliveira Moura, à noite, com a cidade na janela",
);
await b.close();
