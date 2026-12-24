import { expect, type Page, test } from "@playwright/test";

declare global {
  interface Window {
    PRONTO?: boolean;
  }
}
const vigiar = (p: Page) => {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(e.message));
  p.on("console", (m) => {
    // o teste do recado provoca um 503 de propósito
    if (m.type() === "error" && !m.text().includes("503")) erros.push(m.text());
  });
  return erros;
};
async function abrir(p: Page, rota: string) {
  await p.goto(rota);
  await p.waitForFunction(() => window.PRONTO, null, { timeout: 45_000 });
}

test("o estúdio abre sem erro e sem furar a política de segurança", async ({
  page,
}) => {
  const erros = vigiar(page);
  await abrir(page, "/");
  // abre direto no trabalho, com o menu à vista
  await expect(page.locator("#rolo h1")).toHaveText(
    "Tech Lead no Grupo Boticário",
  );
  await expect(page.getByRole("navigation", { name: "Visitas" })).toBeVisible();
  await expect(page.locator("[data-texto]")).toBeHidden();
  expect(erros).toEqual([]);
});

test("o caderno manda o recado, e o recado não se perde quando falha", async ({
  page,
}) => {
  const erros = vigiar(page);
  let status = 503,
    corpo = {};
  await page.route("**/api/recado", (r) => {
    corpo = r.request().postDataJSON();
    return r.fulfill({
      status,
      json: status === 200 ? { ok: true } : { erro: "Desligado." },
    });
  });
  await abrir(page, "/#trabalho/contato");
  const tocar = (s: string) =>
    page.locator(s).evaluate((b: HTMLElement) => b.click());
  await tocar("#rolo [data-mexe=pasta]");
  // digita de verdade: preencher por código esconde um campo que não recebe foco
  await page.locator("#papel").focus();
  await page.keyboard.type("Gostei do site");
  await tocar("#envia");
  await expect(page.locator("#aviso")).toContainText("Escreva o seu e-mail");
  await page.locator("#de").fill("ana@exemplo.com");
  await tocar("#envia");
  await expect(page.locator("#aviso")).toContainText("Desligado.");
  await expect(page.locator("#aviso a")).toHaveAttribute(
    "href",
    /^mailto:raphaeldeoliveiramoura@gmail\.com/,
  );
  expect(corpo).toMatchObject({
    texto: "Gostei do site",
    de: "ana@exemplo.com",
  });
  status = 200;
  await tocar("#envia");
  await expect(page.locator("#carta")).toContainText("Recado enviado", {
    timeout: 30_000,
  });
  expect(erros).toEqual([]);
});

test("o topo troca de visita com os ícones", async ({ page }) => {
  await abrir(page, "/#trabalho/projetos");
  await expect(page.locator("#nome")).toBeVisible();
  const itens = page
    .getByRole("navigation", { name: "Visitas" })
    .locator("img");
  await expect(itens).toHaveCount(3);
  for (const x of await itens.all()) await expect(x).toBeVisible();
});

test("o currículo sai na impressão", async ({ page }) => {
  await abrir(page, "/#trabalho/contato");
  await page
    .locator("#rolo [data-cv]")
    .first()
    .evaluate((b: HTMLElement) => b.click());
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#cv .folha")).toBeVisible();
  await expect(page.locator("#c")).toBeHidden();
});

test("sem JavaScript, o texto inteiro aparece", async ({
  browser,
  baseURL,
}) => {
  const c = await browser.newContext({ javaScriptEnabled: false, baseURL }),
    p = await c.newPage();
  await p.goto("/");
  await expect(p.locator("h1")).toHaveText("Raphael de Oliveira Moura");
  await expect(p.locator("#carreira")).toBeVisible();
  await expect(p.locator("#carga")).toBeHidden();
  await c.close();
});

test("cada página do sitemap se apresenta certo para a busca", async ({
  request,
}) => {
  const xml = await (await request.get("/sitemap.xml")).text(),
    rotas = [...xml.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map(
      (m) => m[1] || "/",
    );
  expect(rotas.length).toBeGreaterThan(8);
  const titulos = new Set<string>();
  for (const rota of rotas) {
    const r = await request.get(rota),
      h = await r.text(),
      pega = (x: RegExp) => h.match(x)?.[1] ?? "";
    expect(r.status(), rota).toBe(200);
    titulos.add(pega(/<title>([^<]+)/));
    expect(pega(/name="description" content="([^"]+)/).length).toBeGreaterThan(
      50,
    );
    expect(pega(/rel="canonical" href="https?:\/\/[^/"]+([^"]*)/) || "/").toBe(
      rota,
    );
    const capa = pega(/property="og:image" content="https?:\/\/[^/"]+([^"]+)/);
    expect((await request.get(capa)).status(), `capa de ${rota}`).toBe(200);
    expect(h.match(/<h1/g), rota).toHaveLength(1);
  }
  expect(titulos.size).toBe(rotas.length);
});
