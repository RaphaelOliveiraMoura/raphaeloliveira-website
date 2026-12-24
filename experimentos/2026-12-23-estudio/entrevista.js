// A tela do notebook na visita Trabalho: a pessoa faz a pergunta e o notebook responde. Só fatos já públicos ou aprovados pelo Raphael.
// Cada resposta cabe em quatro linhas no celular: até uns 120 caracteres.
const TINTA = "#2a2018",
  FUNDO = "#f6efe4",
  COR = "#b5461f";
export const PERGUNTAS = [
  {
    q: "O que você faz hoje?",
    r: "Sou Tech Lead no Grupo Boticário. Meu time cria os produtos digitais da infraestrutura das lojas físicas.",
  },
  {
    q: "Já liderou um time?",
    r: "Sim. Lidero um time no Boticário e já liderei cerca de 5 desenvolvedores na nata.house.",
    ir: ["Ver a carreira", "trabalho/carreira"],
  },
  {
    q: "Com o que você trabalha?",
    r: "TypeScript, Node.js, NestJS, React, Next.js, React Native e Electron, com AWS, PostgreSQL e Docker.",
  },
  {
    q: "Como você usa IA?",
    r: "Em code review, documentação e correção de vulnerabilidades. Também crio agentes e servidores MCP.",
  },
  {
    q: "Tem algo seu no ar?",
    r: "Tem. Os horários do Terminal Ibirité e o Camp Nou em 3D são dois projetos que faço sozinho.",
    ir: ["Ver os projetos", "trabalho/projetos"],
  },
  {
    q: "Como falo com você?",
    r: "Olhe para o lado: tem um caderno na mesa. Escreva nele e eu recebo por e-mail.",
    ir: ["Abrir o caderno", "caderno"],
  },
];

export function criarEntrevista({ canvas, textura, leve, mandar }) {
  const g = canvas.getContext("2d"),
    { width: w, height: h } = canvas,
    F = leve ? 60 : 46,
    M = leve ? 56 : 84;
  let ligado = false,
    qual = -1,
    letras = 0,
    relogio = 0,
    sob = -1,
    alvos = [];
  const vistas = new Set();

  function linhas(t, larg) {
    const ls = [];
    let l = "";
    for (const p of t.split(" ")) {
      if (l && g.measureText(`${l} ${p}`).width > larg) {
        ls.push(l);
        l = p;
      } else l = l ? `${l} ${p}` : p;
    }
    return [...ls, l];
  }
  const fonte = (peso, px) => {
    g.font = `${peso} ${px}px Archivo, sans-serif`;
  };
  function botao(t, x, y, cheio, faz) {
    fonte(600, F * 0.78);
    const l = g.measureText(t).width + F * 1.3,
      a = F * 1.7,
      n = alvos.length;
    g.beginPath();
    g.roundRect(x, y, l, a, a / 2);
    g.fillStyle = sob === n ? COR : cheio ? TINTA : "#e4d8c5";
    g.fill();
    g.fillStyle = cheio || sob === n ? "#fff" : TINTA;
    g.fillText(t, x + F * 0.65, y + a * 0.66);
    alvos.push({ x, y, l, a, faz });
    return x + l + F * 0.35;
  }
  function pintar() {
    if (!ligado) return;
    alvos = [];
    g.fillStyle = FUNDO;
    g.fillRect(0, 0, w, h);
    g.textAlign = "left";
    if (qual < 0) {
      fonte(650, F * 1.35);
      g.fillStyle = TINTA;
      g.fillText("Pode perguntar.", M, M + F * 0.85);
      const y0 = M + F * 1.75,
        a = (h - y0 - M * 0.5) / PERGUNTAS.length;
      PERGUNTAS.forEach((p, i) => {
        const y = y0 + i * a;
        if (sob === i) {
          g.fillStyle = "#ecdcc6";
          g.beginPath();
          g.roundRect(M - 26, y + 4, w - 2 * M + 52, a - 8, 22);
          g.fill();
        }
        g.fillStyle = sob === i ? COR : vistas.has(i) ? "#75685a" : TINTA;
        fonte(560, F);
        g.fillText(p.q, M, y + a / 2 + F * 0.35);
        alvos.push({ x: 0, y, l: w, a, faz: () => abrir(i) });
      });
    } else {
      const p = PERGUNTAS[qual];
      g.fillStyle = COR;
      fonte(620, F);
      g.fillText(p.q, M, M + F * 0.8);
      g.fillStyle = TINTA;
      fonte(560, F * (leve ? 1.1 : 1.3));
      let falta = letras;
      const lh = F * (leve ? 1.45 : 1.72);
      linhas(p.r, w - 2 * M).forEach((l, i) => {
        if (falta <= 0) return;
        g.fillText(l.slice(0, falta), M, M + F * 2.7 + i * lh);
        falta -= l.length + 1;
      });
      if (letras >= p.r.length) {
        const y = h - M * 0.75 - F * 1.7;
        let x = M;
        if (p.ir) x = botao(p.ir[0], x, y, true, () => mandar(p.ir[1]));
        botao(leve ? "Outra" : "Outra pergunta", x, y, !p.ir, voltar);
      }
    }
    textura.needsUpdate = true;
  }
  function abrir(i) {
    qual = i;
    letras = 0;
    sob = -1;
    vistas.add(i);
    pintar();
  }
  function voltar() {
    qual = -1;
    sob = -1;
    pintar();
  }
  document.fonts?.ready.then(pintar);
  return {
    abrir,
    voltar,
    ligar(v) {
      if (v === ligado) return;
      ligado = v;
      qual = -1;
      pintar();
    },
    // recebe o ponto da tela (uv) e diz se há algo clicável ali
    alvo(uv) {
      const x = uv ? uv.x * w : -1,
        y = uv ? uv.y * h : -1;
      const n = alvos.findIndex(
        (a) => x >= a.x && x <= a.x + a.l && y >= a.y && y <= a.y + a.a,
      );
      if (n !== sob) {
        sob = n;
        pintar();
      }
      return n < 0 ? null : alvos[n].faz;
    },
    anima(dt) {
      if (!ligado || qual < 0 || letras >= PERGUNTAS[qual].r.length) return;
      relogio += dt;
      if (relogio < 0.03) return;
      letras += Math.max(1, Math.round(relogio / 0.016));
      relogio = 0;
      pintar();
    },
  };
}
