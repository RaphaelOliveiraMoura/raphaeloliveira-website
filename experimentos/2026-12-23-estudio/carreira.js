// Os textos da carreira na visita Trabalho, agrupados por empresa. Os fatos vêm do mapa da carreira, que é privado:
// aqui só entra o que pode ser público, sem nome de projeto nem dado interno de empregador.
export const LISTA = (itens) =>
  `<dl>${itens.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>`;

const LIDERANCA_GB = [
  [
    "Liderança técnica",
    "Lidero o time que cria os produtos digitais da infraestrutura das lojas físicas, com prioridades definidas junto com produto.",
  ],
  [
    "IA no desenvolvimento",
    "Uso em code review, documentação e correção de vulnerabilidades.",
  ],
];
const ENTREGAS_GB = [
  [
    "Conectividade",
    "Planejei a arquitetura de uma solução própria de acesso à internet, em uso em milhares de lojas.",
  ],
  [
    "Operação em campo",
    "Criei um aplicativo desktop que guia o técnico e automatiza a configuração. Estimo 40% menos tempo por atendimento.",
  ],
  [
    "Equipamentos",
    "Projetei grande parte da automação que prepara computadores novos, em cerca de 60% menos tempo que a solução anterior.",
  ],
  [
    "Gestão",
    "Construí a base da plataforma web que reúne os dados de infraestrutura das lojas.",
  ],
];
const LIDERANCA_NATA = [
  [
    "Time",
    "Liderei cerca de 5 desenvolvedores na Betruck, plataforma de gestão do transporte rodoviário de cargas.",
  ],
  [
    "Produto",
    "Entrevistei o cliente, modelei os dados e desenhei a arquitetura.",
  ],
  [
    "Operação",
    "Automatizei a entrega com GitHub Actions e acompanhei o sistema em produção.",
  ],
];
const ENTREGAS_NATA = [
  [
    "Web e mobile",
    "Desenvolvi aplicações para clientes de diferentes setores, em contato direto com eles.",
  ],
];
const CHATBOTS = [
  "Chatbots",
  "Desenvolvi chatbots com IBM Watson, do banco de dados à tela.",
];
const APRENDIZADO = [
  "Machine learning",
  "Trabalhei em microsserviços que extraíam informações de dados não estruturados.",
];

// marcos: os pontos do fio de latão, em coordenadas do Blender. cargos: do mais novo para o mais antigo.
export const EMPRESAS = {
  kukac: {
    nome: "Kukac",
    curto: "Kukac",
    titulo: "Do estágio a desenvolvedor",
    faixa: "2019 a 2020",
    quando: "Março de 2019 a fevereiro de 2020",
    marcos: [{ p: [-4, -2.35, 1.42], ano: "2019", cargo: "Estágio" }],
    cargos: [
      {
        nome: "Desenvolvedor",
        quando: "Julho de 2019 a fevereiro de 2020",
        breve: "2019 a 2020",
        itens: [APRENDIZADO, CHATBOTS],
      },
      {
        nome: "Estagiário",
        quando: "Março a julho de 2019",
        breve: "2019",
        itens: [
          CHATBOTS,
          ["Efetivação", "Virei desenvolvedor depois de quatro meses."],
        ],
      },
    ],
    tudo: [CHATBOTS, APRENDIZADO],
  },
  nata: {
    nome: "nata.house",
    curto: "nata.house",
    titulo: "De dev a Tech Lead",
    faixa: "2020 a 2024",
    quando: "Fevereiro de 2020 a julho de 2024",
    marcos: [
      { p: [-4, -1.45, 1.6], ano: "2020", cargo: "Dev" },
      { p: [-4, -0.55, 1.78], ano: "2022", cargo: "Tech Lead" },
    ],
    cargos: [
      {
        nome: "Tech Lead",
        quando: "Outubro de 2022 a julho de 2024",
        breve: "2022 a 2024",
        itens: LIDERANCA_NATA,
      },
      {
        nome: "Full stack",
        quando: "Fevereiro de 2020 a outubro de 2022",
        breve: "2020 a 2022",
        itens: ENTREGAS_NATA,
      },
    ],
    tudo: [...LIDERANCA_NATA, ...ENTREGAS_NATA],
    tec: "TypeScript, NestJS, React, React Native, AWS e Docker",
  },
  boticario: {
    nome: "Grupo Boticário",
    curto: "Boticário",
    titulo: "De full stack a Tech Lead",
    faixa: "2024 a hoje",
    quando: "Desde julho de 2024",
    marcos: [
      { p: [-4, 0.35, 1.96], ano: "2024", cargo: "Full stack" },
      { p: [-4, 1.25, 2.14], ano: "2026", cargo: "Tech Lead" },
    ],
    cargos: [
      {
        nome: "Tech Lead",
        quando: "Desde dezembro de 2026",
        breve: "desde dez. de 2026",
        itens: LIDERANCA_GB,
      },
      {
        nome: "Full stack",
        quando: "Julho de 2024 a dezembro de 2026",
        breve: "2024 a 2026",
        itens: ENTREGAS_GB,
      },
    ],
    tudo: [LIDERANCA_GB[0], ...ENTREGAS_GB, LIDERANCA_GB[1]],
    tec: "TypeScript, NestJS, React, Next.js, Electron e AWS",
  },
};

// abrem pelos botões ao lado do título, sem marco na parede
export const EXTRAS = {
  formacao: {
    onde: "Formação",
    cargo: "Onde estudei",
    quando: "Programo desde 2016, quando entrei no técnico.",
    corpo: LISTA([
      [
        "Pós-graduação, 2025",
        "Arquitetura de Software e Soluções, na XP Educação. O Match Moment foi o meu projeto aplicado, com conceito A.",
      ],
      ["Graduação, 2019 a 2022", "Sistemas de Informação, na Una."],
      [
        "Técnico, 2016 a 2018",
        "Informática, no CEFET-MG. O trabalho final foi um aplicativo para pacientes com câncer, feito com a ONG ORCCA.",
      ],
    ]),
  },
  hashord: {
    onde: "Hashord",
    cargo: "Cofundador",
    quando: "Desde setembro de 2026",
    corpo: `<p class="corpo">Estúdio de engenharia de software que fundei com um sócio. É por ele que coloco no ar os meus produtos digitais.</p>`,
  },
};
