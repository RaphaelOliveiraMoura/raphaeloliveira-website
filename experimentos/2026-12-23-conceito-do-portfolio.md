---
titulo: "Conceito novo do portfólio"
pergunta: "Qual conceito de abertura dá ao portfólio o impacto do Camp Nou 3D sem deixar de parecer profissional?"
status: rodando
aguarda: raphael
proximo_passo: "Raphael confirma a proposta do estúdio com três visitas; depois, três imagens da mesma câmera (recrutador, dev, futebol)"
aberto_em: 2026-12-23
atualizado: 2026-12-23
sessoes: [94954abf-ef3a-4c72-99b2-a3e391810b80]
resultado_em: ""
---

# Conceito novo do portfólio

## Pergunta e como saber

O Raphael quer que o portfólio passe o sentimento do Camp Nou 3D (campnou.devblaugrana.com) e ainda não
tem certeza do conceito (2026-12-23). A mesa em 3D no ar perde em escala, protagonista e luz, não diz o
cargo na abertura e traz um feed de atividade simulado.

- **Deu certo:** ele escolhe um conceito (ou uma mistura) olhando as prévias, e quer ver o protótipo.
- **Não deu:** nenhum impressiona. As prévias então servem para dizer o que falta, e abre outra rodada.

As prévias são arte conceitual gerada por IA, para julgar a ideia e o clima. Não provam que o navegador
chega naquela imagem: isso é o passo seguinte, com um quadro no Blender e um protótipo em three.js.

## Conceitos

1. **Cidade em maquete:** cada prédio é um projeto; só os dele têm cor e luz.
2. **Estúdio à noite:** a mesa atual refeita no Blender, com a cidade na janela.
3. **Vista explodida:** um produto por vez se desmonta e mostra a arquitetura.
4. **Cinema editorial:** tipografia grande e os produtos reais em tela cheia, sem 3D.
5. **Museu:** galeria de concreto, cada projeto é uma instalação monumental.
6. **Túnel e vestiário:** a entrada em campo; cada armário é um projeto.
7. **A máquina:** um mecanismo gigante, cada estágio é um projeto e uma bolinha percorre todos.
8. **Relevo:** cordilheira gerada dos commits reais, cada pico é um projeto.
9. **Sala de controle:** os sistemas no ar, com dado real de cada um.

## Diário

- **2026-12-23:** aberto com nove conceitos. Imagens pelo `scripts/previas-conceito.sh`
  (Codex, `nexus/bin/gerar-imagem`), em `assets/conceitos/` (fora do git).
- **2026-12-23, rodada 1:** oito imagens geradas, todas aproveitadas na primeira tentativa; a 4 usa a tela real
  do Camp Nou 3D. Página comparativa em `assets/conceitos/nove-caminhos-portfolio.html`, conferida a 1440
  e 390 px. Misturas propostas: museu + vista explodida, relevo + cinema editorial, cidade + estúdio.
- **2026-12-23, escolha do Raphael:** explorar o **estúdio** (2), com a experiência mudando conforme quem
  visita: dev, recrutador ou fã de futebol.
- **2026-12-23, proposta (falta o Raphael confirmar):** um estúdio só, que se transforma. A pergunta é
  "o que te trouxe aqui?" e se responde pegando um objeto da mesa (pasta, notebook, bola). Mudam a luz, a
  janela, os objetos e a ordem do conteúdo; nada fica escondido por perfil. Recrutador: manhã, valor em um
  minuto. Dev: madrugada, raio X do próprio site. Futebol: noite de jogo, com o estádio na janela. Cada
  visita tem link direto. Ordem de construção: recrutador, dev, futebol.
