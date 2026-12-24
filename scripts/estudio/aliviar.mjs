// Deixa os arquivos pesados do estúdio leves para a web: as texturas de dentro do GLB viram webp e o reflexo cai pela metade.
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

// troca só as imagens; a geometria comprimida (Draco) e as luzes gravadas ficam como o Blender deixou
export async function aliviarModelo(de, para, { lado, quality }) {
  const b = readFileSync(de),
    tam = b.readUInt32LE(12),
    g = JSON.parse(b.subarray(20, 20 + tam)),
    bin = b.subarray(20 + tam + 8),
    imagemDe = new Map(g.images.map((im) => [im.bufferView, im]));
  const partes = [];
  let onde = 0;
  for (const [i, v] of g.bufferViews.entries()) {
    let p = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
    const im = imagemDe.get(i);
    if (im) {
      p = await sharp(p)
        .resize(lado, lado, { fit: "inside", withoutEnlargement: true })
        .webp({ quality, alphaQuality: 90, smartSubsample: true, effort: 6 })
        .toBuffer();
      im.mimeType = "image/webp";
    }
    v.byteOffset = onde;
    v.byteLength = p.length;
    const sobra = (4 - (p.length % 4)) % 4;
    partes.push(p, Buffer.alloc(sobra));
    onde += p.length + sobra;
  }
  for (const t of g.textures) {
    t.extensions = { EXT_texture_webp: { source: t.source } };
    delete t.source;
  }
  for (const k of ["extensionsUsed", "extensionsRequired"])
    g[k] = [...new Set([...(g[k] ?? []), "EXT_texture_webp"])];
  g.buffers[0].byteLength = onde;
  let j = Buffer.from(JSON.stringify(g));
  j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, " ")]);
  const cab = Buffer.alloc(20),
    meio = Buffer.alloc(8);
  cab.write("glTF");
  cab.writeUInt32LE(2, 4);
  cab.writeUInt32LE(28 + j.length + onde, 8);
  cab.writeUInt32LE(j.length, 12);
  cab.write("JSON", 16);
  meio.writeUInt32LE(onde, 0);
  meio.write("BIN\0", 4);
  writeFileSync(para, Buffer.concat([cab, j, meio, ...partes]));
}

// cada linha do .hdr guarda os quatro canais em sequência: trecho repetido vira um par (tamanho, valor)
function comprimir(canal) {
  const s = [];
  let i = 0;
  const repete = (k) => {
    let n = 1;
    while (n < 127 && k + n < canal.length && canal[k + n] === canal[k]) n++;
    return n;
  };
  while (i < canal.length) {
    const n = repete(i);
    if (n > 3) {
      s.push(128 + n, canal[i]);
      i += n;
      continue;
    }
    const ini = i;
    while (i < canal.length && i - ini < 128 && repete(i) <= 3) i++;
    s.push(i - ini, ...canal.subarray(ini, i));
  }
  return s;
}
export function aliviarReflexo(de, para) {
  const leitor = new HDRLoader();
  leitor.type = 1015; // THREE.FloatType
  const a = readFileSync(de),
    { data, width, height } = leitor.parse(
      a.buffer.slice(a.byteOffset, a.byteOffset + a.length),
    ),
    w = width / 2,
    h = height / 2,
    s = [
      Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`),
    ];
  for (let y = 0; y < h; y++) {
    const canais = [0, 1, 2, 3].map(() => new Uint8Array(w));
    for (let x = 0; x < w; x++) {
      const c = [0, 1, 2].map((k) => {
          const p = (i, j) => data[((y * 2 + j) * width + x * 2 + i) * 4 + k];
          return (p(0, 0) + p(1, 0) + p(0, 1) + p(1, 1)) / 4;
        }),
        m = Math.max(...c);
      if (m < 1e-32) continue;
      const e = Math.ceil(Math.log2(m) + 1e-9),
        f = 256 / 2 ** e;
      c.forEach((v, k) => (canais[k][x] = Math.min(255, v * f)));
      canais[3][x] = e + 128;
    }
    s.push(Buffer.from([2, 2, w >> 8, w & 255, ...canais.flatMap(comprimir)]));
  }
  writeFileSync(para, Buffer.concat(s));
}
