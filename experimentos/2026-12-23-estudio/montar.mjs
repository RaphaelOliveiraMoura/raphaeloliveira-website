// Monta o protótipo em assets/conceitos/estudio/web. Da raiz: node experimentos/2026-12-23-estudio/montar.mjs
// Antes: baixar-pecas.py, scripts/vistas-janela.sh, estudio.py -- --gravar e pontos.py. O Camp Nou vem do repo campnou-3d ao lado.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
const exige = createRequire(process.cwd() + "/package.json");
const sharp = exige("sharp");
const esbuild = createRequire(exige.resolve("vite") + "/../")("esbuild");
const aqui = "experimentos/2026-12-23-estudio/",
  A = "assets/conceitos/",
  M = A + "estudio/",
  W = M + "web/",
  C = "../campnou-3d/public/";
const ALCANCE = 6;
for (const d of ["draco", "telas"]) mkdirSync(W + d, { recursive: true });
const velho = (de, para) =>
  !existsSync(para) || statSync(de).mtimeMs > statSync(para).mtimeMs;
await Promise.all(
  ["dia", "noite", "jogo"].flatMap((e) => [
    ...["casca", "moveis", "objetos"].map(async (g) => {
      const de = `${M}luz-${e}-${g}.npy`,
        para = `${W}luz-${e}-${g}.webp`;
      if (!velho(de, para)) return;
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
      const im = sharp(o, { raw: { width: lado, height: lado, channels: 3 } });
      await im.clone().webp({ quality: 90, smartSubsample: true }).toFile(para);
      await im
        .clone()
        .resize(lado / 2)
        .webp({ quality: 88 })
        .toFile(para.replace(".webp", "-m.webp"));
    }),
    sharp(`${A}vista-${e === "jogo" ? "estadio" : e}.png`)
      .webp({ quality: 86 })
      .toFile(`${W}vista-${e}.webp`),
    copyFileSync(`${M}reflexo-${e}.hdr`, `${W}reflexo-${e}.hdr`),
  ]),
);
for (const [a, b] of [
  [M + "estudio.glb", "estudio.glb"],
  [M + "pontos.bin", "pontos.bin"],
  ...["campnou", "api", "momento", "ibirite"].map((x) => [
    `${aqui}telas/${x}.webp`,
    `telas/${x}.webp`,
  ]),
  ...["draco_decoder.js", "draco_decoder.wasm", "draco_wasm_wrapper.js"].map(
    (x) => [C + "draco/" + x, "draco/" + x],
  ),
  [aqui + "index.html", "index.html"],
  [aqui + "estilo.css", "estilo.css"],
])
  copyFileSync(a, W + b);
// as fotos da carreira vêm de scripts/imagens-carreira.sh
for (const n of ["kukac", "nata-dev", "nata-lead", "gb-dev", "gb-lead"]) {
  const de = `${A}carreira/${n}.png`;
  if (existsSync(de))
    await sharp(de)
      .resize(1600)
      .webp({ quality: 82 })
      .toFile(`${W}telas/carreira-${n}.webp`);
}
// o inspetor mostra o trecho do estudio.py que criou cada objeto
const py = readFileSync(aqui + "estudio.py", "utf8"),
  fontes = {},
  FUN = {
    notebook: "notebook",
    trajetoria: "linha",
    estadio: "mini_estadio",
    terminal: "mini_terminal",
    peoes: "peoes",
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
const s = await esbuild.build({
  entryPoints: [aqui + "app.js"],
  bundle: true,
  minify: true,
  format: "esm",
  write: false,
  nodePaths: ["node_modules"],
});
writeFileSync(
  W + "app.js",
  `window.FONTES=${JSON.stringify(fontes)};\n${s.outputFiles[0].text}`,
);
console.warn("pronto:", Object.keys(fontes).length, "objetos com código");
