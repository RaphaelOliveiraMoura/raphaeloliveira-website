// O notebook de verdade: um terminal desenhado na tela da cena, que manda na sala.
const COL = 62,
  LIN = 13;

export function criarTerminal({ canvas, textura, mandar }) {
  const g = canvas.getContext("2d");
  let linhas = [],
    fila = [],
    digitado = "",
    ativo = false,
    relogio = 0,
    pisca = true;
  const passado = [];
  let volta = 0;

  const PROJETOS = {
    campnou: [
      "O Camp Nou em obras, em 3D no navegador",
      "https://campnou.devblaugrana.com",
    ],
    terminal: [
      "Horários de ônibus de Ibirité",
      "https://www.terminal-ibirite.com",
    ],
    barca: [
      "API pública com jogos e tabela do Barça",
      "https://api.fc-barcelona.app",
    ],
    momento: ["Jogo de pôr partidas em ordem", "https://match-moment.com"],
  };
  const COMANDOS = {
    ajuda: () => [
      "quem        quem é o Raphael",
      "projetos    o que está no ar",
      "abrir NOME  abre um projeto",
      "luz         dia, noite ou jogo",
      "lampada     acende ou apaga",
      "bola        chuta a bola",
      "cadeira     gira a cadeira",
      "contratar   vai direto ao ponto",
      "limpar      limpa a tela",
    ],
    quem: () => [
      "Raphael de Oliveira Moura",
      "Engenheiro de software em Belo Horizonte.",
      "Programa profissionalmente desde 2019.",
      "Hoje, desenvolvedor fullstack no Grupo Boticário.",
    ],
    projetos: () =>
      Object.entries(PROJETOS).map(([n, [d]]) => `${n.padEnd(10)}${d}`),
    abrir: (n) => {
      if (!PROJETOS[n]) return ["*Qual? Tente: abrir campnou"];
      mandar("abrir", PROJETOS[n][1]);
      return [`Abrindo ${n} em outra aba.`];
    },
    luz: (q) => {
      const i = ["dia", "noite", "jogo"].indexOf(q);
      if (i < 0) return ["*Escolha: luz dia, luz noite ou luz jogo"];
      mandar("luz", i);
      return [["Amanheceu.", "Anoiteceu.", "Tem jogo hoje. Olhe a janela."][i]];
    },
    lampada: () => [mandar("lampada") ? "Acesa." : "Apagada."],
    bola: () => {
      mandar("bola");
      return ["Cuidado com a janela."];
    },
    cadeira: () => {
      mandar("cadeira");
      return ["Girando."];
    },
    contratar: () => {
      setTimeout(() => mandar("contratar"), 900);
      return ["Boa decisão. Indo para o contato."];
    },
    limpar: () => {
      linhas = [];
      return [];
    },
  };

  function pintar() {
    const { width: w, height: h } = canvas;
    g.fillStyle = "#0b0f17";
    g.fillRect(0, 0, w, h);
    g.font = "500 28px 'Geist Mono', monospace";
    const tudo = [...linhas.slice(-(LIN - 1)), `>${digitado}`];
    tudo.forEach((l, i) => {
      const y = 62 + i * 45;
      const eu = l[0] === ">",
        erro = l[0] === "*";
      if (eu) {
        g.fillStyle = "#8fbcff";
        g.fillText("~", 40, y);
      }
      g.fillStyle = eu ? "#fff" : erro ? "#ffb27d" : "#b9c4d6";
      g.fillText(eu || erro ? l.slice(1) : l, eu ? 74 : 40, y);
      if (i === tudo.length - 1 && (pisca || !ativo)) {
        g.fillStyle = "#8fbcff";
        g.fillRect(78 + g.measureText(digitado).width, y - 24, 14, 31);
      }
    });
    textura.needsUpdate = true;
  }
  const quebrar = (l) => l.match(new RegExp(`.{1,${COL}}`, "g")) ?? [""];
  linhas = ["Terminal do estúdio. Digite ajuda.", ""];
  pintar();
  document.fonts?.load("500 28px 'Geist Mono'").then(pintar);

  return {
    digitar(t) {
      digitado = t.slice(0, COL - 6);
      pisca = true;
      relogio = 0;
      pintar();
    },
    rodar(t) {
      const [nome, ...r] = t
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .split(/\s+/);
      linhas.push(...fila, `>${t}`);
      fila = [];
      digitado = "";
      if (nome) {
        passado.push(t);
        volta = passado.length;
        const f = Object.hasOwn(COMANDOS, nome) ? COMANDOS[nome] : null;
        fila = (
          f ? f(r.join(" ")) : [`*Não conheço "${nome}". Digite ajuda.`]
        ).flatMap(quebrar);
      }
      pintar();
    },
    historico(d) {
      volta = Math.max(0, Math.min(passado.length, volta + d));
      return passado[volta] ?? "";
    },
    ativar(v) {
      if (ativo === v) return;
      ativo = v;
      pintar();
    },
    anima(dt) {
      relogio += dt;
      if (fila.length && relogio > 0.045) {
        relogio = 0;
        linhas.push(fila.shift());
        pintar();
      } else if (ativo && relogio > 0.55) {
        relogio = 0;
        pisca = !pisca;
        pintar();
      }
    },
  };
}
