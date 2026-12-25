# raphaeloliveira.dev

O site e portfólio de Raphael de Oliveira Moura: um estúdio em 3D com três visitas (Trabalho, Código e Futebol), e o
mesmo conteúdo em texto para quem não roda 3D, para leitor de tela e para a busca.

Next.js, React e TypeScript nas páginas; three.js no estúdio, com a luz calculada no Blender.

## Rodar

```bash
npm install
npm run dev
```

Abre na porta 5300. Os testes: `npm test` (rápidos) e `npm run test:e2e` (navegador). As variáveis estão no `.env.example`.

## Onde cada coisa mora

| O que é                                              | Onde                                               |
| ---------------------------------------------------- | -------------------------------------------------- |
| Páginas, metadados, sitemap e envio do recado        | `src/app/`                                         |
| Versão em texto e a moldura das páginas              | `src/components/`                                  |
| Endereço, e-mail, título e descrição do site         | `src/lib/site.ts`                                  |
| O estúdio (cena, câmera, notebook, caderno, estante) | `src/estudio/`, a partir de `app.js`               |
| Textos: projetos, carreira e respostas do notebook   | `src/estudio/{projetos,carreira,respostas}.js`     |
| O que o navegador baixa                              | `public/estudio/`, gerado por `scripts/estudio/`   |
| Decisões e o caminho até aqui                        | `experimentos/2026-12-23-conceito-do-portfolio.md` |

O site anterior está na branch `site-antigo`.

## Refazer a cena

`npm run estudio` gera `public/estudio/` a partir das fontes do Blender em `assets/conceitos/`, que ficam fora do git. A
ordem dos passos está no começo de `scripts/estudio/montar.mjs`. As imagens de compartilhamento saem de
`scripts/estudio/compartilhar.mjs`, e os ícones, de `scripts/estudio/favicon.mjs`, a partir do `favicon.svg` ao lado.

Site feito pela [Hashord](https://hashord.com).
