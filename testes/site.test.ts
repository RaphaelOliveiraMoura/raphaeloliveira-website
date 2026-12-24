import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { assunto, COM_PAGINA, EMPRESAS, PROJETOS } from "@/lib/conteudo";
import { pessoa, projeto } from "@/lib/dados-estruturados";
import { criarFreio, lerRecado } from "@/lib/recado";
import { CORREIO, DESCRICAO, SITE, TITULO } from "@/lib/site";

import sitemap from "@/app/sitemap";

describe("recado", () => {
  const bom = { texto: "Oi", de: "ana@exemplo.com", assunto: "Uma vaga" };
  it("aceita um recado completo", () => {
    expect(lerRecado(bom)).toEqual({ recado: bom });
  });
  it.each([
    [null],
    [{ ...bom, texto: "  " }],
    [{ ...bom, de: "ana" }],
    [{ ...bom, de: "ana@exemplo.com\nBcc: x@y.com" }],
    [{ ...bom, texto: "a".repeat(2001) }],
  ])("recusa %j", (corpo) => {
    expect(lerRecado(corpo)).toHaveProperty("erro");
  });
  it("percebe robô pelo campo escondido", () => {
    expect(lerRecado({ ...bom, site: "x" })).toEqual({ robo: true });
  });
  it("não deixa quem escreve inventar o assunto", () => {
    expect(lerRecado({ ...bom, assunto: "Prêmio" })).toMatchObject({
      recado: { assunto: "Vim pelo seu site" },
    });
  });
  it("segura muitos recados seguidos e solta depois", () => {
    const passa = criarFreio(2, 1000);
    expect([passa("a", 0), passa("a", 1), passa("a", 2)]).toEqual([
      true,
      true,
      false,
    ]);
    expect(passa("b", 2)).toBe(true);
    expect(passa("a", 1500)).toBe(true);
  });
});

describe("busca", () => {
  it("título e descrições cabem no resultado", () => {
    expect(TITULO.length).toBeLessThanOrEqual(65);
    expect(DESCRICAO.length).toBeLessThanOrEqual(160);
  });
  it("cada projeto tem endereço único, tela e dados completos", () => {
    expect(new Set(PROJETOS.map((p) => p.slug)).size).toBe(PROJETOS.length);
    for (const p of COM_PAGINA) {
      expect(p.slug).toMatch(/^[a-z0-9-]+$/);
      expect(existsSync(`public/estudio/telas/${p.img}.webp`)).toBe(true);
      expect(JSON.stringify(projeto(p))).toContain(p.link);
    }
  });
  it("o sitemap só tem endereços canônicos", () => {
    const urls = sitemap().map((x) => x.url);
    expect(urls).toHaveLength(COM_PAGINA.length + 2);
    expect(urls.every((u) => u.startsWith(SITE))).toBe(true);
    expect(urls.join()).not.toContain("simples");
  });
  it("os dados da pessoa usam o e-mail certo", () => {
    expect(JSON.stringify(pessoa())).toContain(CORREIO);
  });
  it("a versão simples tem todos os textos de que precisa", () => {
    for (const id of ["ia", "tecnologias", "casa", "hashord", "formacao"])
      expect(assunto(id).r).toBeTruthy();
    expect(EMPRESAS[0]?.nome).toBe("Grupo Boticário");
  });
});
