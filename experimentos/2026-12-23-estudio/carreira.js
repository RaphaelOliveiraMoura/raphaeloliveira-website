// Os textos da carreira na visita Trabalho. Os fatos vêm do mapa da carreira, que é privado:
// aqui só entra o que o Raphael aprovou, sem nome de projeto nem dado interno de empregador.
const LISTA = (itens) =>
  `<dl>${itens.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>`;

// na ordem do fio de latão da parede; p é o marco, em coordenadas do Blender
export const ETAPAS = {
  kukac: {
    p: [-4, -2.35, 1.42],
    ano: "2019",
    marco: ["Estágio", "Kukac"],
    onde: "Kukac",
    cargo: "Do estágio a desenvolvedor",
    quando: "Março de 2019 a fevereiro de 2020",
    corpo: LISTA([
      [
        "Chatbots",
        "Desenvolvi chatbots com IBM Watson, do banco de dados à tela.",
      ],
      [
        "Machine learning",
        "Trabalhei em microsserviços que extraíam informações de dados não estruturados.",
      ],
      ["Efetivação", "Passei de estagiário a desenvolvedor em quatro meses."],
    ]),
  },
  "nata-dev": {
    p: [-4, -1.45, 1.6],
    ano: "2020",
    marco: ["Dev", "nata.house"],
    onde: "nata.house",
    cargo: "Desenvolvedor full stack",
    quando: "Fevereiro de 2020 a outubro de 2022",
    corpo: LISTA([
      [
        "Produtos",
        "Desenvolvi aplicações web e mobile para clientes de diferentes setores.",
      ],
      [
        "Clientes",
        "Participei das decisões técnicas, em contato direto com eles.",
      ],
      ["Tecnologias", "React, React Native, Node.js, NestJS e Docker"],
    ]),
  },
  "nata-lead": {
    p: [-4, -0.55, 1.78],
    ano: "2022",
    marco: ["Tech Lead", "nata.house"],
    onde: "nata.house",
    cargo: "Tech Lead",
    quando: "Outubro de 2022 a julho de 2024",
    corpo: LISTA([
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
      ["Tecnologias", "TypeScript, NestJS, React, React Native, AWS e Docker"],
    ]),
  },
  "gb-dev": {
    p: [-4, 0.35, 1.96],
    ano: "2024",
    marco: ["Full stack", "Boticário"],
    onde: "Grupo Boticário",
    cargo: "Engenheiro full stack",
    quando: "Julho de 2024 a dezembro de 2026",
    corpo: LISTA([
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
      ["Tecnologias", "TypeScript, NestJS, React, Next.js, Electron e AWS"],
    ]),
  },
  "gb-lead": {
    p: [-4, 1.25, 2.14],
    ano: "2026",
    marco: ["Tech Lead", "Boticário"],
    onde: "Grupo Boticário",
    cargo: "Tech Lead",
    quando: "Desde dezembro de 2026",
    corpo: LISTA([
      [
        "Time",
        "Lidero tecnicamente o time que cria os produtos digitais da infraestrutura das lojas físicas.",
      ],
      [
        "Arquitetura",
        "Cuido dos padrões das aplicações web, desktop e de conectividade.",
      ],
      ["Produto", "Defino prioridades e soluções junto com a área de produto."],
      [
        "IA no desenvolvimento",
        "Uso em code review, documentação e correção de vulnerabilidades.",
      ],
    ]),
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
