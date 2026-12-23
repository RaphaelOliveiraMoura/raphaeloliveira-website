// Monta o protótipo do mural de contribuições num HTML só. Da raiz: node experimentos/2026-12-23-mural/montar.mjs
// Os dados saem do GitHub na hora e NÃO vão para o git: a contagem inclui repositórios privados.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const exige = createRequire(process.cwd() + "/package.json");
const esbuild = createRequire(exige.resolve("vite") + "/../")("esbuild");
const pasta = "experimentos/2026-12-23-mural/";
const consulta =
  'query($a:DateTime!,$b:DateTime!){user(login:"RaphaelOliveiraMoura"){contributionsCollection(from:$a,to:$b){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}';
const dias = [];
for (let ano = 2019; ano <= new Date().getFullYear(); ano++) {
  const saida = execFileSync("gh", [
    "api",
    "graphql",
    "-f",
    `query=${consulta}`,
    "-f",
    `a=${ano}-01-01T00:00:00Z`,
    "-f",
    `b=${ano}-12-31T23:59:59Z`,
  ]);
  for (const s of JSON.parse(saida).data.user.contributionsCollection
    .contributionCalendar.weeks)
    for (const d of s.contributionDays)
      dias.push([d.date, d.contributionCount]);
}
const { outputFiles } = await esbuild.build({
  entryPoints: [pasta + "mural.js"],
  bundle: true,
  minify: true,
  format: "esm",
  write: false,
  nodePaths: ["node_modules"],
});
mkdirSync("assets/conceitos", { recursive: true });
const html = readFileSync(pasta + "mural.html", "utf8")
  .replace("/*DADOS*/", () => `window.DIAS=${JSON.stringify(dias)}`)
  .replace("/*CODIGO*/", () =>
    outputFiles[0].text.replaceAll("</script", "<\\/script"),
  );
writeFileSync("assets/conceitos/mural-de-commits.html", html);
console.log(dias.length, "dias", (html.length / 1e6).toFixed(2), "MB");
