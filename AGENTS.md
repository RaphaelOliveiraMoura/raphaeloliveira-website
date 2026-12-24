# Regras deste repo

- **O texto mora em `src/estudio/{projetos,carreira,respostas}.js`.** O estúdio, a versão simples, as páginas de projeto e os
  dados estruturados leem de lá. Não escreva o mesmo fato em outro lugar.
- **Só entra o que está liberado** na carreira, no Nexus (`fronts/raphaeloliveira/carreira.md`). Do empregador: sem nome de
  projeto e sem número, fora os três que o Raphael liberou. Texto novo espera o ok dele.
- **Tom:** português simples, sem frase de efeito e sem cara de IA.
- **`src/estudio/app.js` começa sozinho ao ser importado** e mexe direto nos elementos que `src/components/estudio.tsx`
  entrega. O React não toca neles depois. Por isso os links para `/` são `<a>`, com a página recarregada.
- **As páginas são estáticas.** Nada de `headers()` ou `cookies()` nelas: tiraria o site do CDN.
- **A política de segurança** está no `next.config.ts`. Recurso de outro domínio é barrado: hospede em `public/` ou passe por um
  `rewrite`.
- **Mudou uma página?** Ela precisa de título, descrição, canonical e imagem próprios (o teste de ponta a ponta cobra) e de entrar
  no `sitemap.ts`, com a data atualizada.
- **`public/estudio/` é gerado** por `npm run estudio`. Mude a fonte ou o script, não o arquivo.
