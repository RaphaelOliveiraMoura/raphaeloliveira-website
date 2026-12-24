// Gera as imagens de compartilhamento e os ícones, com o site de pé. Da raiz:
// node scripts/estudio/compartilhar.mjs [http://localhost:5310] ; o navegador pode vir de NAVEGADOR=<caminho>
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

import { CASOS } from "../../src/estudio/projetos.js";

const url = process.argv[2] ?? "http://localhost:5310",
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
const icone = `<style>${letra}body{width:512px;height:512px}div{width:512px;height:512px;display:grid;place-content:center;background:linear-gradient(140deg,#d9683d,#9c3714);color:#fff;font:700 250px/1 Archivo;font-stretch:112%;letter-spacing:-.05em}</style><div>RO</div>`;
await p.setViewportSize({ width: 512, height: 512 });
await p.setContent(icone);
await p.evaluate(() => document.fonts.ready);
const ic = await p.screenshot({ type: "png" }),
  em = (n) => sharp(ic).resize(n, n).ensureAlpha().png().toBuffer();
writeFileSync("public/icone-512.png", ic);
writeFileSync("public/icone-192.png", await em(192));
writeFileSync("src/app/icon.png", await em(96));
writeFileSync("src/app/apple-icon.png", await em(180));
// favicon.ico é um pacote com um png dentro
const p48 = await em(48),
  cab = Buffer.from([0, 0, 1, 0, 1, 0, 48, 48, 0, 0, 1, 0, 32, 0]),
  fim = Buffer.alloc(8);
fim.writeUInt32LE(p48.length, 0);
fim.writeUInt32LE(22, 4);
writeFileSync("src/app/favicon.ico", Buffer.concat([cab, fim, p48]));
// a capa do site é a sala de verdade
await p.setViewportSize({ width: 1200, height: 630 });
await p.goto(url);
await p.waitForFunction(() => window.PRONTO, null, { timeout: 50000 });
await p.waitForTimeout(6000);
await p.addStyleTag({
  content:
    "#rolo,#pontos,#dica,#toques,header{display:none!important}.capa{position:fixed;z-index:9;left:64px;bottom:58px;color:#fff;font:500 29px/1.3 Archivo}.capa b{display:block;font:600 76px/.98 Archivo;font-stretch:118%;letter-spacing:-.045em;margin-bottom:20px}",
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
