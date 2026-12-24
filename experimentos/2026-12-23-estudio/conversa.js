// As perguntas como conversa: a pessoa escreve com as palavras dela e o notebook acha a resposta. Não há IA nem servidor:
// as respostas são estas, e o que não está aqui vira convite para escrever no caderno.
import { PERGUNTAS } from "./entrevista.js";

const FUNDO = "#efe6d8",
  TINTA = "#2a2018",
  COR = "#b5461f";
const BASE = [
  {
    ...PERGUNTAS[0],
    tem: /faz hoje|trabalha hoje|cargo|atual|boticario|emprego|voce faz/,
    segue: [1, 2, 6],
  },
  {
    ...PERGUNTAS[1],
    tem: /lider|time|equipe|gest|tech lead|pessoas/,
    segue: [0, 3, 6],
  },
  {
    ...PERGUNTAS[2],
    tem: /tecnolog|stack|linguage|ferramenta|typescript|node|react|nest|aws|docker|postgres|banco|electron/,
    segue: [3, 4, 7],
  },
  {
    ...PERGUNTAS[3],
    tem: /\bia\b|inteligencia|agente|mcp|claude|gpt|llm|copilot/,
    segue: [4, 2, 0],
  },
  {
    ...PERGUNTAS[4],
    tem: /no ar|projeto|portfolio|produto|terminal|camp nou|pessoal|fez/,
    segue: [2, 10, 3],
  },
  {
    ...PERGUNTAS[5],
    tem: /contato|falar|falo|email|e-mail|contratar|proposta|vaga|orcamento|conversar/,
    segue: [8, 9, 0],
  },
  {
    q: "Qual é a sua formação?",
    r: "Pós em Arquitetura de Software na XP Educação, Sistemas de Informação na Una e técnico em Informática no CEFET-MG.",
    tem: /forma|estud|facul|curso|gradua|\bpos\b|diploma|cefet/,
    segue: [7, 0, 4],
  },
  {
    q: "Há quanto tempo programa?",
    r: "Desde 2016, quando entrei no técnico. Trabalho na área desde 2019.",
    tem: /quanto tempo|anos|experiencia|comec|desde quando|senior/,
    segue: [6, 1, 2],
  },
  {
    q: "Você fala inglês?",
    r: "Falo, em nível intermediário.",
    tem: /ingles|idioma|lingua|english/,
    segue: [9, 6, 5],
  },
  {
    q: "Onde você mora?",
    r: "Em Belo Horizonte. A cidade da janela é uma homenagem a ela.",
    tem: /mora|onde|cidade|belo horizonte|\bbh\b|local/,
    segue: [0, 5, 4],
  },
  {
    q: "O que é a Hashord?",
    r: "É o estúdio de engenharia de software que fundei com um sócio em 2026. É por ele que publico os meus produtos.",
    tem: /hashord|empresa|estudio|socio|fund/,
    segue: [4, 0, 5],
  },
];
const SEM = {
  r: "Essa eu ainda não respondi por aqui. Escreva no caderno e eu respondo por e-mail.",
  ir: ["Abrir o caderno", "caderno"],
  segue: [0, 4, 6],
};
const limpo = (t) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export function achar(texto) {
  const t = limpo(texto),
    exata = BASE.find((x) => limpo(x.q) === t);
  if (exata) return exata;
  const pontos = BASE.map(
      (x) => (t.match(new RegExp(x.tem.source, "g")) ?? []).join("").length,
    ),
    melhor = Math.max(...pontos);
  return melhor ? BASE[pontos.indexOf(melhor)] : SEM;
}

export function criarConversa({ canvas, textura, leve, mandar, focar }) {
  const g = canvas.getContext("2d"),
    { width: w, height: h } = canvas,
    F = leve ? 50 : 36,
    M = leve ? 34 : 48,
    LH = F * 1.34;
  let ligado = false,
    msgs = [],
    sugere = [0, 4, 3],
    digitado = "",
    espera = 0,
    fila = null,
    pisca = true,
    relogio = 0,
    sob = -1,
    alvos = [];
  const fonte = (p, px = F) => (g.font = `${p} ${px}px Archivo, sans-serif`);
  const recomecar = () => {
    msgs = [
      {
        t: "Oi. Deixei respostas prontas aqui. Pergunte com as suas palavras.",
        n: 999,
      },
    ];
    sugere = [0, 4, 3];
    digitado = "";
    fila = null;
  };
  recomecar();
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
  const caixa = (x, y, l, a, r, cor) => {
    g.beginPath();
    g.roundRect(x, y, l, a, r);
    g.fillStyle = cor;
    g.fill();
  };
  function pintar() {
    if (!ligado) return;
    alvos = [];
    g.textAlign = "left";
    g.fillStyle = FUNDO;
    g.fillRect(0, 0, w, h);
    // embaixo, o campo; acima dele, as sugestões; o resto é a conversa
    const ca = F * 1.9,
      cy = h - M * 0.7 - ca;
    let y = cy - F * 0.5;
    fonte(600, F * 0.84);
    if (!fila) {
      const sa = F * 1.55;
      let x = M;
      y -= sa;
      for (const i of sugere) {
        const q = BASE[i].q,
          l = g.measureText(q).width + F * 1.2;
        if (x + l > w - M * 0.6) break;
        const n = alvos.length;
        caixa(x, y, l, sa, sa / 2, sob === n ? COR : "#dccbb1");
        g.fillStyle = sob === n ? "#fff" : TINTA;
        g.fillText(q, x + F * 0.6, y + sa * 0.66);
        alvos.push({ x, y, l, a: sa, faz: () => perguntar(q) });
        x += l + F * 0.3;
      }
      y -= F * 0.55;
    }
    const teto = y;
    g.save();
    g.beginPath();
    g.rect(0, 0, w, teto);
    g.clip();
    const todas = fila ? [...msgs, { pensa: true }] : msgs;
    for (const m of todas.toReversed()) {
      if (y < 0) break;
      fonte(m.eu ? 600 : 540);
      const larg = w * (leve ? 0.76 : 0.66),
        ls = m.pensa ? ["..."] : linhas(m.t, larg),
        l = Math.max(...ls.map((x) => g.measureText(x).width)) + F * 1.5,
        a = ls.length * LH + F * 0.85,
        fim = !m.eu && !m.pensa && m.n >= m.t.length;
      if (m.ir && fim) {
        const ba = F * 1.6;
        y -= ba;
        fonte(620, F * 0.88);
        const bl = g.measureText(m.ir[0]).width + F * 1.3,
          n = alvos.length;
        caixa(M, y, bl, ba, ba / 2, sob === n ? COR : TINTA);
        g.fillStyle = "#fff";
        g.fillText(m.ir[0], M + F * 0.65, y + ba * 0.66);
        alvos.push({ x: M, y, l: bl, a: ba, faz: () => mandar(m.ir[1]) });
        y -= F * 0.3;
        fonte(540);
      }
      y -= a;
      const x = m.eu ? w - M - l : M;
      caixa(x, y, l, a, F * 0.8, m.eu ? COR : "#fffaf2");
      g.fillStyle = m.eu ? "#fff" : TINTA;
      let falta = m.eu || m.pensa ? 1e4 : m.n;
      if (m.pensa)
        [0, 1, 2].forEach((i) => {
          g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(espera * 5 - i * 0.7));
          g.beginPath();
          g.arc(x + F * (0.75 + i * 0.5), y + a / 2, F * 0.13, 0, 7);
          g.fill();
          g.globalAlpha = 1;
        });
      else
        ls.forEach((t, i) => {
          if (falta > 0)
            g.fillText(
              t.slice(0, falta),
              x + F * 0.75,
              y + F * 0.42 + LH * (i + 0.74),
            );
          falta -= t.length + 1;
        });
      y -= F * 0.4;
    }
    g.restore();
    caixa(M, cy, w - 2 * M, ca, ca / 2, "#fff");
    fonte(540);
    const max = w - 2 * M - F * 3.4;
    let t = digitado;
    while (g.measureText(t).width > max) t = t.slice(1);
    g.fillStyle = digitado ? TINTA : "#75685a";
    g.fillText(t || "Escreva a sua pergunta", M + F * 0.9, cy + ca * 0.64);
    if (pisca && digitado) {
      g.fillStyle = COR;
      g.fillRect(M + F + g.measureText(t).width, cy + ca * 0.26, 4, ca * 0.48);
    }
    if (digitado) {
      g.beginPath();
      g.arc(w - M - ca / 2, cy + ca / 2, ca * 0.38, 0, 7);
      g.fillStyle = COR;
      g.fill();
      g.strokeStyle = "#fff";
      g.lineWidth = F * 0.12;
      g.lineCap = "round";
      g.beginPath();
      const c = [w - M - ca / 2, cy + ca / 2],
        d = ca * 0.17;
      g.moveTo(c[0], c[1] + d);
      g.lineTo(c[0], c[1] - d);
      g.moveTo(c[0] - d * 0.8, c[1] - d * 0.2);
      g.lineTo(c[0], c[1] - d);
      g.lineTo(c[0] + d * 0.8, c[1] - d * 0.2);
      g.stroke();
      alvos.push({
        x: w - M - ca,
        y: cy,
        l: ca,
        a: ca,
        faz: () => perguntar(digitado),
      });
    }
    alvos.push({ x: M, y: cy, l: w - 2 * M, a: ca, faz: focar });
    textura.needsUpdate = true;
  }
  function perguntar(t) {
    t = t.trim().slice(0, 120);
    if (!t || fila) return null;
    const a = achar(t);
    msgs.push({ eu: true, t });
    fila = a;
    espera = 0;
    digitado = "";
    sob = -1;
    pintar();
    return a.r;
  }
  document.fonts?.ready.then(pintar);
  return {
    perguntar,
    abrir: (i) => perguntar(BASE[i].q),
    voltar() {
      recomecar();
      pintar();
    },
    digitar(t) {
      digitado = t;
      pisca = true;
      relogio = 0;
      pintar();
    },
    ligar(v) {
      if (v === ligado) return;
      ligado = v;
      pintar();
    },
    alvo(uv) {
      const x = uv ? uv.x * w : -1,
        y = uv ? uv.y * h : -1,
        n = alvos.findIndex(
          (a) => x >= a.x && x <= a.x + a.l && y >= a.y && y <= a.y + a.a,
        );
      if (n !== sob) {
        sob = n;
        pintar();
      }
      return n < 0 ? null : alvos[n].faz;
    },
    anima(dt) {
      if (!ligado) return;
      relogio += dt;
      if (fila) {
        espera += dt;
        if (espera > 0.75) {
          msgs.push({ t: fila.r, ir: fila.ir, n: 0 });
          sugere = fila.segue;
          fila = null;
        }
        return pintar();
      }
      const u = msgs.at(-1);
      if (!u.eu && u.n < u.t.length) {
        u.n += Math.max(1, Math.round(dt / 0.014));
        return pintar();
      }
      if (digitado && relogio > 0.55) {
        relogio = 0;
        pisca = !pisca;
        pintar();
      }
    },
  };
}
