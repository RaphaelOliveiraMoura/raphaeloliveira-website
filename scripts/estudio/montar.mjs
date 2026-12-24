// Gera em public/estudio tudo o que o site baixa: modelo, luzes, reflexos, vistas, logos e o código que o inspetor mostra.
// Da raiz: node scripts/estudio/montar.mjs
// Só precisa rodar de novo quando a cena muda. Antes dele: baixar-pecas.py, scripts/vistas-janela.sh, estudio.py -- --gravar,
// limpar-luz.py, pontos.py e objetos.py. As fontes em assets/conceitos/ ficam fora do git.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

import { aliviarModelo, aliviarReflexo } from "./aliviar.mjs";
import { montarMarcas } from "./marcas.mjs";

const aqui = "scripts/estudio/",
  A = "assets/conceitos/",
  M = A + "estudio/",
  W = "public/estudio/";
const ALCANCE = 6;
for (const d of ["draco", "objetos"]) mkdirSync(W + d, { recursive: true });
async function gravarLuz(de, para, reduz, quality) {
  const b = readFileSync(de),
    ini = 10 + b.readUInt16LE(8),
    n = (b.length - ini) / 2,
    f = new Float16Array(
      b.buffer.slice(b.byteOffset + ini, b.byteOffset + b.length),
    ),
    lado = Math.sqrt(n / 3),
    o = Buffer.alloc(n);
  for (let i = 0; i < n; i++) {
    const x = Math.min(1, Math.max(0, f[i] / ALCANCE));
    o[i] = Math.round(
      255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055),
    );
  }
  await sharp(o, { raw: { width: lado, height: lado, channels: 3 } })
    .resize(lado / reduz)
    .webp({ quality, smartSubsample: reduz === 1 })
    .toFile(para);
}
await Promise.all(
  ["dia", "noite", "jogo"].flatMap((e) => [
    ...["casca", "moveis", "armario", "objetos"].flatMap((g) => [
      gravarLuz(`${M}limpa-${e}-${g}.npy`, `${W}luz-${e}-${g}.webp`, 1, 90),
      // no celular a estante muda de lugar, e a casca e ela têm uma gravação própria
      gravarLuz(
        `${M}limpa-${e}-${g}${["casca", "armario"].includes(g) ? "-cel" : ""}.npy`,
        `${W}luz-${e}-${g}-m.webp`,
        2,
        88,
      ),
    ]),
    sharp(`${A}vista-${e === "jogo" ? "estadio" : e}.png`)
      .webp({ quality: 86 })
      .toFile(`${W}vista-${e}.webp`),
    aliviarReflexo(`${M}reflexo-${e}.hdr`, `${W}reflexo-${e}.hdr`),
  ]),
);
await aliviarModelo(M + "estudio.glb", W + "estudio.glb", {
  lado: 1024,
  quality: 84,
});
await aliviarModelo(M + "estudio.glb", W + "estudio-m.glb", {
  lado: 512,
  quality: 80,
});
copyFileSync(M + "pontos.bin", W + "pontos.bin");
for (const x of ["draco_decoder.wasm", "draco_wasm_wrapper.js"])
  copyFileSync(
    `node_modules/three/examples/jsm/libs/draco/gltf/${x}`,
    `${W}draco/${x}`,
  );
await Promise.all(
  ["trabalho", "codigo", "futebol"].map((v) =>
    sharp(`${M}objeto-${v}.png`)
      .trim()
      .resize(240, 240, { fit: "contain", background: "#0000" })
      .webp({ quality: 88 })
      .toFile(`${W}objetos/${v}.webp`),
  ),
);
await montarMarcas(sharp, `${A}carreira/marcas/`, W);
// o inspetor mostra o trecho do estudio.py que criou cada objeto
const py = readFileSync(aqui + "estudio.py", "utf8"),
  fontes = {},
  FUN = {
    notebook: "notebook",
    armario: "armario",
    estadio: "mini_estadio",
    terminal: "mini_terminal",
    estante: "estante",
    livros: "estante",
  };
for (const l of py.split("\n")) {
  const m = l.match(/^(\w+) = (?:juntar|caixa|importar)\("(\w+)"/);
  if (m) fontes[m[2]] = l;
}
for (const [o, f] of Object.entries(FUN)) {
  const m = py.match(new RegExp(`^def ${f}\\([^]*?(?=^\\S)`, "m"));
  if (m) fontes[o] = m[0].trim();
}
// as maquetes que não vieram do Blender mostram a função do pecas.js
for (const [, corpo] of readFileSync("src/estudio/pecas.js", "utf8").matchAll(
  /^export (function (?:\w+)[^]*?^\})/gm,
))
  fontes[corpo.match(/^function (\w+)/)[1]] = corpo;
writeFileSync("src/estudio/fontes.json", JSON.stringify(fontes, null, 2));
console.warn("pronto:", Object.keys(fontes).length, "objetos com código");
