---
titulo: "Conceito novo do portfólio"
pergunta: "Qual conceito de abertura dá ao portfólio o impacto do Camp Nou 3D sem deixar de parecer profissional?"
status: deu-certo
aguarda: nada
proximo_passo: ""
aberto_em: 2026-12-23
atualizado: 2026-12-24
sessoes: [94954abf-ef3a-4c72-99b2-a3e391810b80]
resultado_em: README.md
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
- **2026-12-23, pedidos do Raphael:** não entendeu a visita do recrutador; no dev quer um quadro no estilo das
  contribuições do GitHub, grande, imersivo e com diferencial; no futebol, um museu em que as obras são os projetos.
- **2026-12-23, rodada 2:** storyboard em cenas (`scripts/previas-visitas.sh`) e protótipo do mural em three.js
  (`experimentos/2026-12-23-mural/`, monta com `montar.mjs`). O mural usa a contagem diária real do GitHub:
  20.928 contribuições de 2019 a 2026, das quais cerca de 92% em repositório privado. Por isso o site mostra
  só a contagem, nunca o conteúdo, e os dados não entram no git. Diferencial: a parede se desfaz e vira uma
  avenida no tempo. Conferido por print em desenho por software; o fps em placa e em celular não foi medido.
- **2026-12-23, retorno do Raphael:** achou o mural de commits estranho (sai do caminho) e não entendeu as três
  visitas por imagem; pediu algo próximo do site de verdade e outras ideias.
- **2026-12-23, rodada 3:** protótipo navegável do estúdio em `experimentos/2026-12-23-estudio/`. A sala é modelada
  no Blender (`estudio.py`), com a luz de dia, noite e jogo gravada em textura e misturada no navegador, então a
  sala se transforma na frente do visitante. Recrutador: três provas clicáveis, trajetória na parede e contato.
  Dev, no lugar do mural: inspetor da própria sala, com o código de cada objeto, hora do dia, vista explodida,
  malha e bola que quica. Futebol: museu com o modelo real do Camp Nou, placar lendo a Barça API e um jogo de
  ordenar finais. Roda com `nexus start raphaeloliveira-estudio` (porta 5310, no raphaelserver).
  Conferido por print em 1440 e 390 px e por clique nas interações; 60 fps numa RTX 3060. Falta medir em celular
  de verdade, e a página pesa 44 MB no total (16 MB da sala), o que precisa cair muito antes de ir ao ar.
- **2026-12-23, outras ideias para a visita do dev:** entrar na tela do notebook (um sistema jogável); máquina do
  tempo (arrastar pelos commits e ver a sala nascer do arame até hoje); caça a bugs escondidos na sala; vista
  explodida de cada projeto, mostrando a arquitetura.
- **2026-12-23, retorno do Raphael:** a navegação do protótipo está confusa e pouco intuitiva.
- **2026-12-23, rodada 4:** navegação única nas três visitas. Cada visita é uma fila de paradas com nome, numa barra
  fixa embaixo (Voltar, paradas, Próximo). Roda do mouse, setas e dedo andam uma parada por gesto, e a câmera nunca
  para no meio. A entrada virou três opções com descrição; o painel único do dev virou quatro passos (Código, Luz,
  Peças, Malha); cada parada tem link próprio. O encaixe nativo de rolagem (scroll-snap) não serviu: um giro curto
  da roda voltava para a mesma parada. Conferido por clique, roda, setas, toque simulado e voltar do navegador.
- **2026-12-23, retorno do Raphael:** ainda falta imersão e interação com os elementos, e a interface parece de site
  antigo; quer algo mais bonito e moderno.
- **2026-12-23, rodada 5:** a sala responde ao toque (`mexer.js`): bola com física e contagem de embaixadinhas, cadeira
  que gira, luminária que apaga, planta, poeira no ar, flashes na arquibancada, e arrastar para olhar em volta ou
  girar as maquetes e o Camp Nou. O notebook virou um terminal de verdade (`terminal.js`), que manda na sala. Na
  entrada, passar por uma opção já mostra a sala daquela visita. A barra virou um fio de latão, igual ao da carreira
  na parede, com um pino que corre com a câmera. Tipografia: Archivo larga no lugar da serifada.
  Física simulada 400 vezes sem a bola sair da sala. Com a placa ocupada por outra sessão, a maior parte da
  conferência foi por software; quadros por segundo em celular de verdade seguem sem medida.
- **2026-12-23, retorno do Raphael:** "Quero contratar" não serve, porque ninguém entra declarando isso; o caderno
  deve abrir numa animação antes do e-mail; o notebook não precisa de campo de texto; na visita de trabalho a tela
  dele deve mostrar algo para esse público; o museu ficou pesado, quer algo mais leve que mostre os projetos reais.
- **2026-12-23, rodada 6:** a entrada pergunta por onde começar e as opções dizem o conteúdo, não quem a pessoa é
  (Meu trabalho, Por trás do código, Futebol; links antigos continuam valendo). O caderno abre, recebe o texto
  digitado e, ao enviar, a folha vira avião, sai pela janela e só então abre o e-mail pronto (`caderno.js`). O
  notebook recebe o teclado direto e, em Trabalho, vira uma entrevista com cinco perguntas (`entrevista.js`, só fatos
  do currículo). O museu saiu: o Camp Nou é uma nuvem de 32 mil pontos tirada do modelo e dos assentos de verdade
  (`pontos.py`, 262 KB no lugar de 17 MB), e os mesmos pontos viram a tabela da La Liga (uma ficha por ponto) e o ano
  da carta no desafio. Cada projeto leva ao site real por um cartão com a tela dele.
  Conferido por software (a placa estava com outra sessão): navegação, carta, cartas do desafio com mouse e toque, e
  telas de celular. Na placa do servidor, em 1440 × 810, o Camp Nou e a tabela rodam a
  61 quadros por segundo. Celular de verdade segue sem medida.
- **2026-12-24, retorno do Raphael:** o rumo ficou como ele queria. O próximo é o conteúdo: mapear a carreira. O mapa
  mora no Nexus (privado), porque este repo é público; aqui só entra o que ele liberar.
- **2026-12-24, rodada 7, a carreira na sala:** cada marco do fio de latão abre a sua etapa, e a câmera vai até ele. São
  cinco, de 2019 a 2026, mais Formação e Hashord em botões. Dá para andar entre as etapas pelas setas, e clicar em qualquer
  ponto do fio abre a mais próxima. Os textos moram em `carreira.js`; a abertura, as perguntas do notebook e o terminal
  acompanham. Conferido por software em 1280 × 720 e 390 × 844: cliques, setas, Esc e arrasto. Celular de verdade segue
  sem medida.
- **2026-12-24, retorno do Raphael:** quer a carreira agrupada por empresa. Quem clicava no último marco via só o cargo novo
  e perdia as entregas do Boticário, que estavam no marco de full stack.
- **2026-12-24, rodada 8:** três variações no próprio protótipo, trocadas por um seletor. A: chaves juntam os marcos da mesma
  empresa, e o painel traz os cargos e todas as entregas (rola bastante). B: só as empresas na parede e uma aba por cargo.
  C: parede da A, e as entregas viram cartões abertos todos de uma vez. Recomendada: C.
- **2026-12-24, retorno do Raphael:** gostou da B (empresas na parede, cargos em abas) e pediu mais versões, com outras imagens
  e outros detalhes. A e C saíram do código.
- **2026-12-24, rodada 9:** cinco versões novas sobre a B. D: quadros na parede, com a foto trocando junto com a aba. E: maquetes
  3D em prateleiras, que giram na mão. F: a foto toma a tela. G: crachás pendurados no fio, que balançam e viram. H: os quadros
  da D, e entrar em um abre a tela cheia da F. As cinco fotos (uma por cargo) saíram do Codex, pela `scripts/imagens-carreira.sh`,
  com o estilo no próprio script. Recomendada: H.
- **2026-12-24, retorno do Raphael:** seguir só com crachás e quadros, usando a marca real das empresas; crachás agrupados por
  empresa e com as promoções à vista.
- **2026-12-24, rodada 10:** cinco versões com os logos dos sites oficiais (`scripts/marcas-carreira.sh`; os arquivos ficam fora do
  git). Leque: dois crachás no mesmo cordão. Vira: um cargo de cada lado. Corrente: o cargo inicial pende do atual, com a
  plaquinha da promoção no meio. Letreiro: logo em relevo e uma plaqueta por cargo. Cartaz: dois quadros por empresa, o da
  promoção maior, que abrem em tela cheia. As fotos com modelos do site do Boticário ficaram de fora, pelo direito de imagem.
  Os crachás são desenho nosso: não copiam o crachá funcional de nenhuma empresa. Maquetes, fio e tela cheia saíram do código.
- **2026-12-24, retorno do Raphael:** gostou do Leque; quer variações do mural onde ele fica pendurado.
- **2026-12-24, rodada 11:** o Leque ficou, e as outras quatro versões saíram do código. Cinco murais no lugar do filete de latão:
  ripado de nogueira em degraus, vitrines iluminadas, arcos pintados na cor de cada empresa, parede escura com linha de luz e
  painel furado. As peças usam a luz gravada na parede (três pontos do mapa bastam para achar o resto). O filete tinha deixado a
  sombra no mapa de luz: o `montar.mjs` apaga a marca copiando os vizinhos na direção do sol, sem gravar de novo no Blender.
  Testado a 1280×720 e 390×844 sem placa de vídeo; falta um celular de verdade.
- **2026-12-24, retorno do Raphael:** gostou da parede escura; achou estranha a proporção entre crachás e bancada, e os dois colados.
  Camp Nou e Terminal ficam por serem projetos pessoais; Betruck sai, talvez para o Ito, ou um móvel que mostre mais projetos.
- **2026-12-24, rodada 12:** a causa era o crachá de 59 cm sobre um móvel de 68 cm. Agora ele tem 50 cm, a linha subiu e o móvel
  fica centralizado embaixo. Quatro móveis: aparador (Camp Nou, Terminal, Ito), bancada suspensa e pedestais (mais Buildup
  Football e Torcida Fut Gibi) e estante de seis nichos (mais Fui Multado). As maquetes novas são código (`pecas.js`). A Betruck
  continua contada no crachá da nata.house. Os outros murais saíram do código. A sombra do aparador antigo é apagada na
  montagem, e a dos móveis novos é aproximada: a definitiva sai do Blender depois da escolha.
- **2026-12-24, retorno do Raphael:** gostou da estante e pediu outras, aproveitando o espaço em cima dela para projetos.
- **2026-12-24, rodada 13:** a estante de seis nichos ficou como referência, com quatro novas de oito projetos: baixa (um andar e
  o tampo), escada (sobe no passo da linha de luz), metal (aberta, de ferro) e suspensa (duas tábuas). Entraram Match Moment e
  Nexus. Aparador, bancada e pedestais saíram do código. Cada maquete ganhou uma caixa invisível de toque.
- **2026-12-24, escolha do Raphael:** a estante Baixa. As outras saíram do código, e o seletor também.
- **2026-12-24, rodada 14:** a estante, a parede escura e as fitas de luz foram para o Blender (`estudio.py`), com as medidas num
  arquivo só (`parede.json`), que a página também lê. A luz foi gravada duas vezes, porque no celular a estante fica 55 cm mais para
  a esquerda. Saíram do modelo o filete de latão, o aparador e os peões, e do `montar.mjs` o remendo que apagava a sombra deles.
  As fitas são finas e deixaram grão na luz: o `limpar-luz.py` filtra as gravações no processador, em menos de dois minutos.
  Testado a 1280×720 (oito maquetes, crachás e botões) e em prints a 390×844; falta um celular de verdade.
- **2026-12-24, pedido do Raphael:** variações imersivas do carregamento, das perguntas no notebook, de um currículo dinâmico e de
  uma troca mais intuitiva entre Trabalho, Código e Futebol.
- **2026-12-24, rodada 15:** três versões de cada, trocadas ao vivo pelo botão Variações (`variacoes.js`; a escolha fica no endereço).
  Carregamento (`carga.js`): cidade que acende, sala em traços (`planta.py` tira as linhas do modelo) e crachá de visitante. Troca
  (`troca.js`): janela com os três lugares, interruptor e objetos da mesa. Perguntas: a sala responde (`salaresponde.js`), conversa
  escrita (`conversa.js`, respostas prontas, sem IA) e cartas (`cartas.js`). Currículo (`curriculo.js`): por foco, por vaga colada e
  por ano, com PDF pela impressão do navegador (uma página em cada foco). O progresso agora conta os bytes da sala.
  Testado em Chrome sem tela a 1280×720 e 390×844, com quadros controlados: a fluidez das animações falta ver num aparelho.
  Recomendação: cidade, janela, a sala responde e por foco. Imagem: `assets/conceitos/variacoes-rodada15.jpg`.
- **2026-12-24, escolha do Raphael:** carregamento Cidade e troca por Objetos. Do currículo gostou, mas viu pouca diferença entre foco
  e vaga. Das perguntas, quer variações da versão no computador, com uma experiência e uma interação melhores.
- **2026-12-24, rodada 16:** saíram do código os outros carregamentos, as outras trocas, a sala responde, as cartas e o currículo por
  ano. O currículo ficou um só: quatro focos e "Comparar com uma vaga" no mesmo painel. As perguntas ganharam uma página de verdade
  encaixada na tela do notebook (`notebook.js`, `respostas.js`), com digitação, clique, rolagem e teclado, em três versões: Painel
  (lista ao lado), Busca (filtra ao escrever) e Conversa. No celular, as perguntas ficam embaixo do notebook. Testado em Chrome sem
  tela, com mouse e teclado; falta um aparelho de verdade. Recomendação: Painel. Imagem: `assets/conceitos/perguntas-rodada16.jpg`.
- **2026-12-24, escolha do Raphael:** Painel. A tela saía do notebook em certas interações; ele mora em Ibirité, não em Belo Horizonte;
  não gostou da pergunta sobre liderar time; queria IA e tecnologias mais exploradas, e um visual com mais detalhes e ícones.
- **2026-12-24, rodada 17:** saíram a Busca, a Conversa, a versão antiga e o botão Variações. A tela soltava porque o notebook sobe
  quando o mouse passa nele e a página usava os cantos de antes; agora os cantos são lidos a cada quadro e ele fica parado nas
  Perguntas. O Painel virou um pequeno site com nove assuntos. IA tem quatro abas, e Tecnologias mostra 21 itens com o lugar em que
  cada um foi usado, tudo tirado da carreira no Nexus. Testado em Chrome sem tela, com mouse e teclado. Imagem:
  `assets/conceitos/painel-rodada17.jpg`.
- **2026-12-24, e-mail e prontidão para publicar:** o e-mail do site estava errado desde o site atual; o certo é o do
  `CORREIO` no `app.js`. Medido na porta 5310: a entrada baixa 24,7 MB no computador e 22,5 MB no celular. O modelo tem 14,7 MB,
  dos quais 13,1 MB são texturas em PNG e JPEG. Sem JavaScript a página fica vazia, e faltam descrição, canonical, imagem de
  compartilhamento e dados estruturados. O caderno usa `mailto:`, então depende do programa de e-mail de quem visita. No site no
  ar, `/en` e `/es` apontam o canonical para a página em português, com título e descrição iguais. Busca em 28 dias: 10
  impressões e 1 clique.
- **2026-12-24, o estúdio virou o site do repo:** pedido do Raphael. O código saiu de `experimentos/2026-12-23-estudio/` para
  `src/estudio/`, dentro de um Next enxuto com páginas estáticas; o site anterior está na branch `site-antigo`. O celular passou de
  22,5 MB para 8,1 MB na entrada (texturas em webp, reflexos pela metade e a luz do jogo carregada depois). Entraram a versão
  simples (`/simples`, que também aparece sem 3D ou sem JavaScript), uma página por projeto com link, metadados, dados
  estruturados, sitemap, ícones e imagens de compartilhamento. O caderno envia por `/api/recado`, com o e-mail de quem visita como
  caminho de reserva. Testado em Chrome sem tela, com o envio simulado; faltam um envio de verdade e um celular de verdade.
- **2026-12-24, publicado:** com o ok do Raphael, o site novo foi ao ar em www.raphaeloliveira.dev. O teste de ponta a ponta passou
  contra o endereço público. O sitemap já estava cadastrado no Search Console.
- **2026-12-24, correção depois de publicar:** o Raphael viu que o topo com os ícones tinha sumido. Ao levar a página para o Next, o
  topo e o campo do caderno ficaram com `hidden`, e a impressão do currículo saía em branco. Os testes não pegaram porque
  preenchiam o recado por código e ninguém comparou com a versão aprovada. Corrigido com fotos das duas versões lado a lado, e os
  testes agora conferem o topo, a digitação e a impressão.

## Resultado

Deu certo: o estúdio em 3D com três visitas virou o site oficial em 2026-12-24. A escolha é do Raphael, rodada a rodada, e ainda
não há número de público que a confirme. O que mora onde está no README do repo; o que falta (ligar o envio do recado, testar em
celular de verdade e traduzir) está no roadmap da frente, no Nexus.
