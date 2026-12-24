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

import { montarMarcas } from "./marcas.mjs";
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
// O filete de latão saiu da parede e o aparador mudou de lugar, mas a sombra dos dois ficou gravada no mapa de luz.
// Cada ponto da marca copia a luz dos vizinhos na direção em que o sol corta a parede ou o chão, para a borda da
// luz continuar reta.
function apagar(f, lado, marca, [dx, dy], dentro) {
  const novo = new Map(),
    anda = (x, y, s) => {
      for (let d = 1; ; d++) {
        const a = Math.round(x + s * d * dx),
          b = Math.round(y + s * d * dy);
        if (!dentro(a, b)) return null;
        if (!marca.has(b * lado + a)) return [b * lado + a, d];
      }
    };
  for (const p of marca) {
    const x = p % lado,
      y = (p - x) / lado,
      v = [anda(x, y, 1), anda(x, y, -1)].filter(Boolean),
      [a, da] = v[0],
      [b, db] = v[1] ?? v[0];
    novo.set(
      p,
      [0, 1, 2].map((c) => (f[a * 3 + c] * db + f[b * 3 + c] * da) / (da + db)),
    );
  }
  for (const [p, cor] of novo) f.set(cor, p * 3);
}
function limparLuz(f, lado) {
  const PX = 0.043063 * lado, // pontos do mapa por metro
    U = (y) => 0.00271 * lado + (y + 4.6) * PX,
    V = (z) => 0.17502 * lado - z * PX,
    ys = [-2.35, -1.45, -0.55, 0.35, 1.25],
    zs = [1.42, 1.6, 1.78, 1.96, 2.14],
    folga = 5,
    marcar = (marca, x0, x1, y0, y1, dentro = () => true) => {
      for (let y = Math.ceil(y0); y <= y1; y++)
        for (let x = Math.ceil(x0); x <= x1; x++)
          if (dentro(x, y)) marca.add(y * lado + x);
      return marca;
    },
    parede = new Set();
  ys.forEach((a, i) => {
    const x = U(a),
      y = V(zs[i]),
      r = (i < 4 ? 0.05 : 0.16) * PX + folga;
    marcar(
      parede,
      x - r,
      x + r,
      y - r,
      y + r,
      (p, q) => Math.hypot(p - x, q - y) < r,
    );
    if (i === 4) return;
    const x2 = U(ys[i + 1]),
      y2 = V(zs[i + 1]);
    marcar(parede, x - folga, x2 + folga, y - folga, y + folga);
    marcar(parede, x2 - folga, x2 + folga, y2 - folga, y + folga);
  });
  // o aparador, com as maquetes em cima
  marcar(parede, U(-2.35), U(0.8), V(0.96), V(0) + 2);
  const caixa = (x0, x1, y0, y1) => (x, y) =>
    x >= x0 && x <= x1 && y >= y0 && y <= y1;
  apagar(f, lado, parede, [1, -0.65], caixa(U(-4.5), U(2.9), V(3.2), V(0) + 2));
  // no chão, a parede fica na borda direita do mapa
  const X = (x) => (0.00135 + (4 - x) * 0.043069) * lado,
    Y = (y) => (0.3232 + (y + 4.6) * 0.04307) * lado,
    chao = marcar(new Set(), X(-3.3), X(-4) + 2, Y(-2.1), Y(0.85));
  apagar(
    f,
    lado,
    chao,
    [-0.44, 0.9],
    caixa(X(3.9), X(-4) + 2, Y(-4.5), Y(2.9)),
  );
}
await Promise.all(
  ["dia", "noite", "jogo"].flatMap((e) => [
    ...["casca", "moveis", "objetos"].map(async (g) => {
      const de = `${M}luz-${e}-${g}.npy`,
        para = `${W}luz-${e}-${g}.webp`;
      if (!velho(de, para) && !velho(aqui + "montar.mjs", para)) return;
      const b = readFileSync(de),
        ini = 10 + b.readUInt16LE(8),
        n = (b.length - ini) / 2,
        f = new Float16Array(
          b.buffer.slice(b.byteOffset + ini, b.byteOffset + b.length),
        ),
        lado = Math.sqrt(n / 3),
        o = Buffer.alloc(n);
      if (g === "casca") limparLuz(f, lado);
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
  ...[
    "campnou",
    "api",
    "momento",
    "ibirite",
    "ito",
    "buildup",
    "torcida",
    "multado",
  ].map((x) => [`${aqui}telas/${x}.webp`, `telas/${x}.webp`]),
  ...["draco_decoder.js", "draco_decoder.wasm", "draco_wasm_wrapper.js"].map(
    (x) => [C + "draco/" + x, "draco/" + x],
  ),
  [aqui + "index.html", "index.html"],
  [aqui + "estilo.css", "estilo.css"],
])
  copyFileSync(a, W + b);
await montarMarcas(sharp, `${A}carreira/marcas/`, W);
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
// as maquetes que não vieram do Blender mostram a função do pecas.js
for (const [, corpo] of readFileSync(aqui + "pecas.js", "utf8").matchAll(
  /^export (function (?:\w+)[^]*?^\})/gm,
))
  fontes[corpo.match(/^function (\w+)/)[1]] = corpo;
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
