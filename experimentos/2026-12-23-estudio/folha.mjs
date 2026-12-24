// Junta imagens numa folha para conferir: node folha.mjs saida.jpg colunas largura a.png b.png ...
import { createRequire } from "node:module";
const sharp = createRequire(process.cwd() + "/package.json")("sharp");
const [saida, cols, larg, ...arqs] = process.argv.slice(2);
const w = +larg;
const ims = await Promise.all(
  arqs.map((a) =>
    sharp(a).resize({ width: w }).toBuffer({ resolveWithObject: true }),
  ),
);
const h = Math.max(...ims.map((i) => i.info.height));
await sharp({
  create: {
    width: (w + 6) * +cols,
    height: (h + 6) * Math.ceil(ims.length / +cols),
    channels: 3,
    background: "#444",
  },
})
  .composite(
    ims.map((i, j) => ({
      input: i.data,
      left: (j % +cols) * (w + 6),
      top: Math.floor(j / +cols) * (h + 6),
    })),
  )
  .jpeg({ quality: 85 })
  .toFile(saida);
