@AGENTS.md

# Site pessoal (raphaeloliveira.dev): regras deste repo

Site pessoal e portfólio profissional do Raphael, no ar em raphaeloliveira.dev. Nasceu do template
core-stack, e parte da documentação ainda é a do template.

- **Frente no Nexus**: `raphaeloliveira`, em `~/projects/nexus/fronts/raphaeloliveira/front.yaml` (e o
  README ao lado). Porta, domínio, status e política de git moram lá; mudou, atualiza lá na mesma tarefa.
- **Git**: `trusted`. Commita e dá push ao concluir; na Vercel, push é deploy.
- **Rodar**: `npm run dev` (porta 5300). Node 24 (`.nvmrc`; o `.npmrc` tem `engine-strict`). Storybook:
  `npm run storybook` (porta 6006).

## Onde cada conhecimento mora

| O que é                                                | Onde                                                           |
| ------------------------------------------------------ | -------------------------------------------------------------- |
| Convenções de código, hooks, i18n, estrutura de pastas | `AGENTS.md`                                                    |
| Textos por idioma (next-intl)                          | `messages/en`, `messages/es`, `messages/pt-BR`                 |
| Guia de migração e referências de UI                   | `docs/`                                                        |
| Testes                                                 | `tests/` (vitest), `e2e/` (playwright), `stories/` (storybook) |

## Armadilhas deste repo

- **O commit passa pelo commitlint** (hook `commit-msg`): prefixo conventional, e o escopo, se houver, tem
  de ser um dos de `commitlint.config.ts` (`ui`, `seo`, `i18n`, `config`...). Escopo fora da lista ou linha
  do corpo com mais de 100 caracteres barra o commit.
- **O pre-commit roda lint-staged e typecheck; o pre-push roda lint, typecheck, testes e build.** Leva
  tempo e barra o push se algo falhar: conserte, sem `--no-verify`.
- **README e `AGENTS.md` vêm do template**: o README ainda se chama "Core Stack", e o `AGENTS.md` cita
  `backend/README.md` e `docs/AUTH.md`, que não existem aqui.
- **O `AGENTS.md` pede commit em inglês, mas o histórico recente está em português.**
  `# TODO(confirmar)` qual vale; até lá, siga o histórico e a regra global.
- **O Next é 16.1.6**, abaixo do 16.3: `agentRules` não existe e o `tsc` recusa. Não acrescente.
