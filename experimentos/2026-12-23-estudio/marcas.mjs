// Prepara as marcas reais: logos em PNG para crachás e letreiros, e um cartaz por cargo (1600 x 900, assunto à direita).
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
      "gb-branco": await png(
        recorte(gb, "0 0 251 55", 251, 55).replaceAll("#001E3A", "#ffffff"),
        1400,
      ).toBuffer(),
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

  const fundo = (cor, brilho, extra = "") =>
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><defs><radialGradient id="g" cx="70%" cy="46%" r="62%"><stop offset="0" stop-color="${brilho}"/><stop offset="1" stop-color="${cor}"/></radialGradient></defs><rect width="1600" height="900" fill="url(#g)"/>${extra}</svg>`,
    );
  const largo = (n, w) => sharp(logos[n]).resize(w).png().toBuffer();
  const poe = (input, left, top, mais = {}) => ({ input, left, top, ...mais });
  // recorta o que passa da borda, porque o sharp não aceita camada para fora
  const borda = async (b, left, top) => {
    const m = await sharp(b).metadata(),
      x = Math.max(0, -left),
      y = Math.max(0, -top);
    return poe(
      await sharp(b)
        .extract({
          left: x,
          top: y,
          width: Math.min(m.width - x, 1600 - Math.max(0, left)),
          height: Math.min(m.height - y, 900 - Math.max(0, top)),
        })
        .toBuffer(),
      Math.max(0, left),
      Math.max(0, top),
    );
  };
  const aneis = [190, 290, 400, 520, 650]
    .map(
      (r, i) =>
        `<circle cx="1120" cy="430" r="${r}" fill="none" stroke="#009CDA" stroke-opacity="${0.5 - i * 0.08}" stroke-width="2"/>${[
          0, 1, 2, 3, 4,
        ]
          .map((q) => {
            const a = q * 1.257 + i * 0.7;
            return `<circle cx="${1120 + r * Math.cos(a)}" cy="${430 + r * Math.sin(a)}" r="9" fill="${["#FF4D00", "#FF7A00", "#D2DA00", "#7BC121", "#009CDA"][(q + i) % 5]}"/>`;
          })
          .join("")}`,
    )
    .join("");
  const vidro = await sharp(D + "kukac-brilho.webp")
    .resize(1300)
    .png()
    .toBuffer();
  const CARTAZES = {
    "kukac-estagio": [
      fundo("#000000", "#1c1602"),
      [await borda(await largo("kukac-simbolo", 820), 700, 190)],
    ],
    "kukac-dev": [
      fundo("#000000", "#000000"),
      [await borda(vidro, 440, 80), poe(await largo("kukac", 560), 810, 345)],
    ],
    "nata-dev": [
      fundo("#070813", "#0b3a3f"),
      [await borda(await largo("nata-simbolo", 900), 720, -40)],
    ],
    "nata-lead": [
      await sharp(D + "betruck-banner.webp")
        .resize(1600, 900)
        .toBuffer(),
      [],
    ],
    "gb-dev": [
      fundo("#001E3A", "#0a3d68"),
      [await borda(await largo("gb-simbolo", 860), 760, -110)],
    ],
    "gb-lead": [
      fundo("#001E3A", "#06345d", aneis),
      [poe(await largo("gb-simbolo", 210), 1015, 285)],
    ],
  };
  for (const [n, [f, camadas]] of Object.entries(CARTAZES))
    await sharp(f)
      .composite(camadas)
      .webp({ quality: 86 })
      .toFile(`${W}marcas/cartaz-${n}.webp`);
}
