// O notebook de verdade: um terminal desenhado na tela da cena, que manda na sala.
export function criarTerminal({ canvas, textura, mandar, leve }) {
  // no celular a tela é pequena: menos colunas e letra maior
  const COL = leve ? 34 : 62,
    PX = leve ? 48 : 28,
    ALT = leve ? 72 : 45,
    LIN = leve ? 9 : 15;
  const g = canvas.getContext("2d");
  let ligado = false;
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
      "contato     fala comigo",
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
    contato: () => {
      setTimeout(() => mandar("contato"), 900);
      return ["Abrindo o caderno."];
    },
    limpar: () => {
      linhas = [];
      return [];
    },
  };

  function pintar() {
    if (!ligado) return;
    const { width: w, height: h } = canvas;
    g.fillStyle = "#0b0f17";
    g.fillRect(0, 0, w, h);
    g.textAlign = "left";
    g.font = `500 ${PX}px 'Geist Mono', monospace`;
    const tudo = [...linhas.slice(-(LIN - 1)), `>${digitado}`];
    tudo.forEach((l, i) => {
      const y = PX * 2.2 + i * ALT;
      const eu = l[0] === ">",
        erro = l[0] === "*";
      if (eu) {
        g.fillStyle = "#8fbcff";
        g.fillText("~", 40, y);
      }
      g.fillStyle = eu ? "#fff" : erro ? "#ffb27d" : "#b9c4d6";
      g.fillText(eu || erro ? l.slice(1) : l, eu ? 40 + PX * 1.2 : 40, y);
      if (i === tudo.length - 1 && (pisca || !ativo)) {
        g.fillStyle = "#8fbcff";
        const x = 44 + PX * 1.2 + g.measureText(digitado).width;
        g.fillRect(x, y - PX * 0.86, PX / 2, PX * 1.1);
        if (dica && !digitado) {
          g.fillStyle = "#7d8ba3";
          g.fillText("ajuda", x + PX, y);
        }
      }
    });
    textura.needsUpdate = true;
  }
  const quebrar = (l) =>
    l.match(new RegExp(`.{1,${COL}}(?:\\s|$)|.{1,${COL}}`, "g")) ?? [""];
  linhas = [leve ? "Toque na tela e digite." : "Pode digitar.", ""];
  let dica = true;
  pintar();
  document.fonts?.load("500 28px 'Geist Mono'").then(pintar);

  return {
    ligar(v) {
      ligado = v;
      pintar();
    },
    digitar(t) {
      digitado = t.slice(0, COL - 6);
      pisca = true;
      relogio = 0;
      pintar();
    },
    rodar(t) {
      if (!t.trim() && dica) t = "ajuda"; // Enter na sugestão apagada aceita a sugestão
      dica = false;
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
      if (!ligado) return;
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
