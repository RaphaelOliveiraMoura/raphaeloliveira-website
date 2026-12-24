// O conteúdo do notebook. Só entra o que está liberado na carreira (Nexus, fronts/raphaeloliveira) e não cita projeto interno.
// Cada assunto: nome curto da lista, a pergunta, a resposta e o que aparece embaixo (ver notebook.js).

// tecnologia: [nome, desenho (logo ou traço), cor, onde usei]
const TEC = {
  "Front-end": [
    [
      "TypeScript",
      "ts",
      "#3178c6",
      "No Grupo Boticário, na nata.house e nos meus produtos.",
    ],
    [
      "React",
      "react",
      "#0d7f9f",
      "Base das telas que faço, no trabalho e nos meus produtos.",
    ],
    [
      "Next.js",
      "next",
      "#111",
      "Nas plataformas web do trabalho e em quase todos os meus produtos.",
    ],
    [
      "Tailwind CSS",
      "tailwind",
      "#0a829c",
      "No visual dos meus produtos e em projetos da nata.house.",
    ],
    [
      "three.js",
      "three",
      "#111",
      "No Camp Nou 3D, na Torcida Fut Gibi e nesta sala.",
    ],
    [
      "Blender",
      "blender",
      "#c55f00",
      "Aqui: a luz desta sala foi calculada nele e gravada.",
    ],
  ],
  "Back-end": [
    [
      "Node.js",
      "node",
      "#3c7a33",
      "Nos serviços do Grupo Boticário, da nata.house e nos meus produtos.",
    ],
    [
      "NestJS",
      "nest",
      "#d31c45",
      "Nas APIs do Grupo Boticário e da nata.house.",
    ],
    ["PostgreSQL", "postgres", "#386690", "Banco dos meus produtos."],
    [
      "Drizzle",
      "drizzle",
      "#5a7a00",
      "Acesso ao banco e migrações nos meus produtos.",
    ],
    [
      "WebSocket",
      "raio",
      "#8a5a00",
      "No Ito, um jogo em que todos veem a mesma partida ao vivo.",
    ],
  ],
  "Mobile e desktop": [
    [
      "React Native",
      "react",
      "#0d7f9f",
      "Em aplicativos para clientes da nata.house.",
    ],
    ["Expo", "expo", "#111", "Junto com o React Native, na nata.house."],
    [
      "Electron",
      "electron",
      "#2c6f80",
      "No aplicativo que guia técnicos em campo e automatiza configurações, no Grupo Boticário.",
    ],
  ],
  "Nuvem e entrega": [
    ["AWS", "aws", "#a85b00", "No Grupo Boticário e na nata.house."],
    ["Docker", "docker", "#1670b8", "Nos projetos da nata.house."],
    [
      "GitHub Actions",
      "actions",
      "#1f6fd0",
      "Na entrega automática da nata.house.",
    ],
    ["Vercel", "vercel", "#111", "Onde publico a maioria dos meus produtos."],
    [
      "Vitest",
      "vitest",
      "#5a7a12",
      "Nos testes automáticos dos meus produtos.",
    ],
    [
      "Playwright",
      "teste",
      "#22753a",
      "Nos testes que abrem o navegador e usam a página.",
    ],
    [
      "PostHog",
      "posthog",
      "#111",
      "Para ver como as pessoas usam cada produto.",
    ],
  ],
};

// uso de IA: abas com três cartões cada
const IA = {
  "No desenvolvimento": [
    "codigo",
    [
      [
        "revisao",
        "Code review",
        "A IA revisa o código junto com o time e aponta o que passou.",
      ],
      [
        "escudo",
        "Vulnerabilidades",
        "Automações ajudam a corrigir as falhas de segurança.",
      ],
      [
        "documento",
        "Documentação",
        "Padrões, aprendizados e decisões técnicas do time num lugar só.",
      ],
    ],
  ],
  Agentes: [
    "agente",
    [
      [
        "tomada",
        "Servidor MCP próprio",
        "Dá aos agentes ferramentas para consultar e operar os meus projetos.",
      ],
      [
        "modelos",
        "O modelo certo",
        "Cada tipo de tarefa vai para o modelo que resolve melhor.",
      ],
      [
        "relogio",
        "Rotinas",
        "Agentes com hora marcada fazem varreduras e me entregam um resumo.",
      ],
    ],
  ],
  Contexto: [
    "contexto",
    [
      [
        "busca",
        "Busca por significado",
        "Achou 19 de 20 respostas no meu teste. A busca comum, 13.",
      ],
      ["livro", "Docs para agentes", "A IA lê só o trecho de que precisa."],
      [
        "documento",
        "Decisões guardadas",
        "A próxima tarefa parte do que já foi decidido.",
      ],
    ],
  ],
  Segurança: [
    "escudo",
    [
      [
        "chave",
        "Permissão mínima",
        "Cada agente só alcança o que a tarefa dele pede.",
      ],
      [
        "trava",
        "Travas automáticas",
        "Senha no código ou publicação sem permissão são barradas.",
      ],
      [
        "pessoa",
        "Aprovação humana",
        "O que é público ou difícil de desfazer passa por uma pessoa.",
      ],
    ],
  ],
};

export const ASSUNTOS = [
  {
    id: "hoje",
    grupo: "Trabalho",
    nome: "O que faço hoje",
    q: "O que você faz hoje?",
    r: "Sou Tech Lead no Grupo Boticário. Meu time cria os produtos digitais da infraestrutura das lojas físicas.",
    cartoes: [
      [
        "web",
        "Plataformas web",
        "Dados de infraestrutura das lojas num lugar só.",
      ],
      [
        "desktop",
        "Aplicativos desktop",
        "Guiam o técnico e automatizam a configuração.",
      ],
      ["wifi", "Conectividade", "Acesso à internet em milhares de lojas."],
    ],
    nota: [
      "pessoa",
      "Cuido da arquitetura e das decisões técnicas, em parceria com produto.",
    ],
    acoes: [
      ["Ver a carreira", 'data-ir="trabalho/carreira"', "seta"],
      ["Abrir o currículo", "data-cv", "documento"],
    ],
  },
  {
    id: "tecnologias",
    grupo: "Trabalho",
    nome: "Tecnologias",
    q: "Que tecnologias você usa?",
    r: "Principalmente TypeScript, do banco de dados à tela. Escolha uma para ver onde usei.",
    tec: TEC,
  },
  {
    id: "ia",
    grupo: "Trabalho",
    nome: "IA no trabalho",
    q: "Como você usa IA?",
    r: "Uso todos os dias, no código e fora dele, com contexto bom e limites claros.",
    ia: IA,
    faixa: [
      ["claude", "Claude Code", "#b8532f"],
      ["openai", "Codex", "#111"],
      ["cursor", "Cursor", "#111"],
      ["tomada", "MCP", "#111"],
    ],
    nota: ["relogio", "Trabalho com IA desde 2019, quando fazia chatbots."],
  },
  {
    id: "projetos",
    grupo: "Trabalho",
    nome: "Projetos no ar",
    q: "Tem algo seu no ar?",
    r: "Tem. Estes seis você pode abrir agora.",
    telas: [
      [
        "ibirite",
        "Terminal Ibirité",
        "Horários de ônibus",
        "https://www.terminal-ibirite.com",
      ],
      [
        "campnou",
        "Camp Nou 3D",
        "O estádio no navegador",
        "https://campnou.devblaugrana.com",
      ],
      ["ito", "Ito", "Jogo de cartas online", "https://www.playito.io/pt-BR"],
      [
        "torcida",
        "Torcida Fut Gibi",
        "Estádio cheio, ao vivo",
        "https://www.futgibi.com",
      ],
      [
        "momento",
        "Match Moment",
        "História do futebol",
        "https://www.match-moment.com",
      ],
      [
        "multado",
        "Fui Multado",
        "No ar desde 2021",
        "https://fuimultado.onapp.tech",
      ],
    ],
    acoes: [["Ver por dentro", 'data-ir="trabalho/projetos"', "seta"]],
  },
  {
    id: "trajetoria",
    grupo: "Sobre mim",
    nome: "Trajetória",
    q: "Há quanto tempo você programa?",
    r: "Há mais de 10 anos. Comecei no curso técnico, em 2016, e trabalho na área desde 2019.",
    linha: [
      ["2016", "Curso técnico", "CEFET-MG"],
      ["2019", "Primeiro trabalho", "Kukac"],
      ["2020", "Full stack", "nata.house"],
      ["2022", "Tech Lead", "nata.house"],
      ["2024", "Full stack", "Grupo Boticário"],
      ["2026", "Tech Lead", "Grupo Boticário"],
    ],
    acoes: [["Ver a carreira", 'data-ir="trabalho/carreira"', "seta"]],
  },
  {
    id: "formacao",
    grupo: "Sobre mim",
    nome: "Estudo e idiomas",
    q: "Qual é a sua formação?",
    r: "Fiz técnico, graduação e pós, sempre em software. Falo inglês em nível intermediário.",
    lista: [
      [
        "2025",
        "Pós em Arquitetura de Software e Soluções",
        "XP Educação. O projeto foi o Match Moment, com conceito A.",
      ],
      ["2019 a 2022", "Sistemas de Informação", "Una."],
      [
        "2016 a 2018",
        "Técnico em Informática",
        "CEFET-MG. O trabalho final foi um aplicativo para pacientes com câncer, com a ONG ORCCA.",
      ],
    ],
    niveis: [
      ["Português", "Nativo", 5],
      ["Inglês", "Intermediário", 3],
    ],
  },
  {
    id: "casa",
    grupo: "Sobre mim",
    nome: "Onde moro",
    q: "Onde você mora?",
    r: "Em Ibirité, na região metropolitana de Belo Horizonte. Trabalho de casa.",
    mapa: true,
    nota: [
      "onibus",
      "Os horários de ônibus daqui viraram um dos meus projetos, o Terminal Ibirité.",
    ],
  },
  {
    id: "hashord",
    grupo: "Sobre mim",
    nome: "Hashord",
    q: "O que é a Hashord?",
    r: "É o estúdio de engenharia de software que fundei com um sócio em 2026. É por ele que publico os meus produtos.",
    cartoes: [
      [
        "pessoa",
        "Dois fundadores",
        "Eu e o meu sócio somos técnicos e fazemos de tudo.",
      ],
      [
        "teste",
        "Ideias testadas",
        "Criamos, publicamos e vemos o que funciona.",
      ],
      [
        "projetos",
        "Produtos no ar",
        "Jogos, ferramentas e sites com público real.",
      ],
    ],
    acoes: [["Abrir o site", 'href="https://hashord.com"', "fora"]],
  },
  {
    id: "contato",
    grupo: "Contato",
    nome: "Falar comigo",
    q: "Como falo com você?",
    r: "Escolha o jeito mais fácil para você.",
    contato: true,
  },
];
