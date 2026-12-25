// Gera os ícones do site a partir de favicon.svg, sem navegador. Da raiz: node scripts/estudio/favicon.mjs
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const redondo = readFileSync("scripts/estudio/favicon.svg", "utf8"),
  // o iPhone arredonda sozinho e pinta de preto o canto transparente: para ele vai o quadrado cheio
  cheio = redondo.replace(' rx="15"', ""),
  em = (svg, n) =>
    sharp(Buffer.from(svg), { density: (72 * n) / 64 })
      .resize(n, n)
      .ensureAlpha()
      .png()
      .toBuffer();
writeFileSync("public/icone-512.png", await em(redondo, 512));
writeFileSync("public/icone-192.png", await em(redondo, 192));
writeFileSync("src/app/icon.png", await em(redondo, 96));
writeFileSync("src/app/apple-icon.png", await em(cheio, 180));
// favicon.ico é um pacote de png: cabeçalho, uma ficha de 16 bytes por tamanho e as imagens
const lados = [16, 32, 48],
  pngs = await Promise.all(lados.map((n) => em(redondo, n))),
  cab = Buffer.alloc(6 + 16 * lados.length);
cab.writeUInt16LE(1, 2);
cab.writeUInt16LE(lados.length, 4);
let onde = cab.length;
lados.forEach((n, i) => {
  const f = 6 + 16 * i;
  cab.set([n, n, 0, 0, 1, 0, 32, 0], f);
  cab.writeUInt32LE(pngs[i].length, f + 8);
  cab.writeUInt32LE(onde, f + 12);
  onde += pngs[i].length;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([cab, ...pngs]));
