@AGENTS.md

# Site pessoal (raphaeloliveira.dev): regras deste repo

Site pessoal e portfólio profissional do Raphael, no ar em raphaeloliveira.dev. Desde 2026-12-24 o site do repo é o estúdio em
3D; o anterior está na branch `site-antigo`. O que mora onde: [README.md](README.md).

- **Frente no Nexus**: `raphaeloliveira`, em `~/projects/nexus/fronts/raphaeloliveira/front.yaml` (e o
  README ao lado). Porta, domínio, status e política de git moram lá; mudou, atualiza lá na mesma tarefa.
- **Git**: `trusted`. Commita e dá push ao concluir; na Vercel, push é deploy.
- **Rodar**: `npm run dev` (porta 5300). Node 24 (`.nvmrc`; o `.npmrc` tem `engine-strict`).

## Armadilhas deste repo

- **O commit passa pelo commitlint** (hook `commit-msg`): prefixo conventional, e o escopo, se houver, tem
  de ser um dos de `commitlint.config.ts` (`ui`, `seo`, `i18n`, `config`...). Escopo fora da lista ou linha
  do corpo com mais de 100 caracteres barra o commit.
- **O pre-commit roda lint-staged e typecheck; o pre-push roda lint, typecheck, testes e build.** Leva
  tempo e barra o push se algo falhar: conserte, sem `--no-verify`.
- **Commit em português**, como no histórico.
