// As respostas do notebook. Não há IA nem servidor: a pergunta escrita acha uma destas pelas palavras, e o que não está aqui
// vira convite para escrever no caderno. passos, grupos, telas e foto são o que aparece embaixo do texto.
import { PERGUNTAS } from "./entrevista.js";

export const BASE = [
  {
    ...PERGUNTAS[0],
    tem: /faz hoje|trabalha hoje|cargo|atual|boticario|emprego|voce faz/,
    tema: "Trabalho",
    passos: [
      ["Dez 2026", "Tech Lead", "Grupo Boticário"],
      ["Jul 2024", "Desenvolvedor full stack", "Grupo Boticário"],
      ["Out 2022", "Tech Lead", "nata.house"],
    ],
    segue: [1, 2, 6],
  },
  {
    ...PERGUNTAS[1],
    tem: /lider|time|equipe|gest|tech lead|pessoas/,
    tema: "Trabalho",
    passos: [
      ["Desde 2026", "Grupo Boticário", "Tech Lead"],
      ["2022 a 2024", "nata.house", "Tech Lead de cerca de 5 desenvolvedores"],
    ],
    segue: [0, 3, 6],
  },
  {
    ...PERGUNTAS[2],
    tem: /tecnolog|stack|linguage|ferramenta|typescript|node|react|nest|aws|docker|postgres|banco|electron/,
    tema: "Trabalho",
    grupos: [
      [
        "Web e back-end",
        ["TypeScript", "Node.js", "NestJS", "React", "Next.js"],
      ],
      ["Mobile e desktop", ["React Native", "Electron"]],
      ["Dados e nuvem", ["PostgreSQL", "AWS", "Docker"]],
    ],
    segue: [3, 4, 7],
  },
  {
    ...PERGUNTAS[3],
    tem: /\bia\b|inteligencia|agente|mcp|claude|gpt|llm|copilot/,
    tema: "Trabalho",
    grupos: [
      [
        "No dia a dia",
        ["Code review", "Documentação", "Correção de vulnerabilidades"],
      ],
      ["O que eu crio", ["Agentes", "Servidores MCP"]],
    ],
    segue: [4, 2, 0],
  },
  {
    ...PERGUNTAS[4],
    tem: /no ar|projeto|portfolio|produto|terminal|camp nou|pessoal|fez/,
    tema: "Trabalho",
    telas: [
      ["ibirite", "Terminal Ibirité", "https://www.terminal-ibirite.com"],
      ["campnou", "Camp Nou 3D", "https://campnou.devblaugrana.com"],
    ],
    segue: [2, 10, 3],
  },
  {
    ...PERGUNTAS[5],
    tem: /contato|falar|falo|email|e-mail|contratar|proposta|vaga|orcamento|conversar/,
    tema: "Contato",
    segue: [8, 9, 0],
  },
  {
    q: "Qual é a sua formação?",
    r: "Pós em Arquitetura de Software na XP Educação, Sistemas de Informação na Una e técnico em Informática no CEFET-MG.",
    tem: /forma|estud|facul|curso|gradua|\bpos\b|diploma|cefet/,
    tema: "Sobre mim",
    passos: [
      ["2025", "Pós em Arquitetura de Software", "XP Educação"],
      ["2019 a 2022", "Sistemas de Informação", "Una"],
      ["2016 a 2018", "Técnico em Informática", "CEFET-MG"],
    ],
    segue: [7, 0, 4],
  },
  {
    q: "Há quanto tempo programa?",
    r: "Desde 2016, quando entrei no técnico. Trabalho na área desde 2019.",
    tem: /quanto tempo|anos|experiencia|comec|desde quando|senior/,
    tema: "Sobre mim",
    passos: [
      ["2016", "Técnico em Informática", "CEFET-MG"],
      ["2019", "Primeiro trabalho na área", "Kukac"],
      ["2026", "Tech Lead", "Grupo Boticário"],
    ],
    segue: [6, 1, 2],
  },
  {
    q: "Você fala inglês?",
    r: "Falo, em nível intermediário.",
    tem: /ingles|idioma|lingua|english/,
    tema: "Sobre mim",
    segue: [9, 6, 5],
  },
  {
    q: "Onde você mora?",
    r: "Em Belo Horizonte. A cidade da janela é uma homenagem a ela.",
    tem: /mora|onde|cidade|belo horizonte|\bbh\b|local/,
    tema: "Sobre mim",
    foto: "vista-dia.webp",
    segue: [0, 5, 4],
  },
  {
    q: "O que é a Hashord?",
    r: "É o estúdio de engenharia de software que fundei com um sócio em 2026. É por ele que publico os meus produtos.",
    tem: /hashord|empresa|estudio|socio|fund/,
    tema: "Sobre mim",
    segue: [4, 0, 5],
  },
];
export const SEM = {
  r: "Essa eu ainda não respondi por aqui. Escreva no caderno e eu respondo por e-mail.",
  ir: ["Abrir o caderno", "caderno"],
  segue: [0, 4, 6],
};
export const limpo = (t) =>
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
