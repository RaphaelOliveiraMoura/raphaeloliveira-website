// Prepara as marcas reais: logos e símbolos em webp, para os crachás da carreira.
import { mkdirSync, readFileSync } from "node:fs";

export async function montarMarcas(sharp, D, W) {
  mkdirSync(`${W}marcas`, { recursive: true });
  const svg = (f) => readFileSync(D + f, "utf8"),
    png = (s, w) => sharp(Buffer.from(s), { density: 600 }).resize(w).png(),
    recorte = (s, caixa, w, h) =>
      s.replace(
        /<svg[^>]*>/,
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caixa}" width="${w}" height="${h}" fill="none">`,
      );
  const gb = svg("gb.svg"),
    nata = svg("nata-branco.svg"),
    logos = {
      gb: await png(recorte(gb, "0 0 251 55", 251, 55), 1400).toBuffer(),
      "gb-simbolo": await png(
        recorte(gb, "213 -1 39 54", 39, 54),
        800,
      ).toBuffer(),
      nata: await png(recorte(nata, "0 0 303 58", 303, 58), 1400).toBuffer(),
      "nata-simbolo": await png(
        recorte(nata, "0 0 52 58", 52, 58),
        800,
      ).toBuffer(),
      kukac: await sharp(D + "kukac.png")
        .trim()
        .resize(1400)
        .png()
        .toBuffer(),
    };
  const k = await sharp(logos.kukac).metadata();
  logos["kukac-simbolo"] = await sharp(logos.kukac)
    .extract({
      left: 0,
      top: 0,
      width: Math.round(k.width * 0.47),
      height: k.height,
    })
    .trim()
    .resize(800)
    .png()
    .toBuffer();
  for (const [n, b] of Object.entries(logos))
    await sharp(b)
      .webp({ quality: 92, alphaQuality: 95 })
      .toFile(`${W}marcas/${n}.webp`);
}
