// O currículo que se rearranja: por foco, pela vaga que a pessoa cola, ou ano a ano. A folha é uma só, e o PDF sai dela pela
// impressão do navegador, com texto de verdade, que os sistemas de recrutamento conseguem ler. Os fatos são os de carreira.js.
import { EMPRESAS } from "./carreira.js";

const FOCOS = {
  geral: [
    "Visão geral",
    "Engenheiro de software e Tech Lead",
    "Trabalho com arquitetura de software, desenvolvimento full stack e engenharia com IA. Programo há mais de 10 anos.",
  ],
  lideranca: [
    "Liderança",
    "Tech Lead",
    "Lidero um time no Grupo Boticário e já liderei cerca de 5 desenvolvedores na nata.house. Defino as prioridades junto com produto e acompanho o sistema em produção.",
  ],
  full: [
    "Full stack",
    "Engenheiro de software full stack",
    "Desenvolvo produtos web, mobile e desktop com TypeScript, Node.js e React, do banco de dados à tela. Programo há mais de 10 anos.",
  ],
  ia: [
    "IA",
    "Engenheiro de software com IA",
    "Uso IA em code review, documentação e correção de vulnerabilidades. Também crio agentes e servidores MCP. Meu primeiro trabalho com IA aplicada foi em 2019.",
  ],
};
const TAGS = {
  "Liderança técnica": "lideranca",
  "IA no desenvolvimento": "ia",
  Conectividade: "full",
  "Operação em campo": "full",
  Equipamentos: "full",
  Gestão: "full",
  Time: "lideranca",
  Produto: "lideranca",
  Operação: "lideranca full",
  "Web e mobile": "full",
  Chatbots: "ia full",
  "Machine learning": "ia",
};
const INICIO = {
    kukac: [2019, 2019],
    nata: [2022, 2020],
    boticario: [2026, 2024],
  },
  FIM = { kukac: [2020, 2019], nata: [2024, 2022], boticario: [9999, 2026] };
const vistos = new Set();
const CARGOS = Object.entries(EMPRESAS)
  .toReversed()
  .flatMap(([k, e]) =>
    e.cargos.map((c, i) => ({
      id: `${k}${i}`,
      cargo: c.nome === "Full stack" ? "Desenvolvedor full stack" : c.nome,
      onde: e.nome,
      quando: c.quando,
      de: INICIO[k][i],
      ate: FIM[k][i],
      tec: i ? null : e.tec,
      itens: c.itens
        .filter(([t]) => TAGS[t] && !vistos.has(k + t) && vistos.add(k + t))
        .map(([t, d]) => ({ t, d, tag: TAGS[t] })),
    })),
  );
const PROJETOS = [
  {
    n: "Camp Nou 3D",
    d: "Estádio em 3D no navegador, de 28 a 53 quadros por segundo num celular de entrada.",
    u: "campnou.devblaugrana.com",
    tag: "full",
    de: 2026,
  },
  {
    n: "Nexus",
    d: "Painel, linha de comando e servidor MCP que os meus agentes de IA usam em todos os projetos.",
    tag: "ia lideranca",
    de: 2026,
  },
  {
    n: "Match Moment",
    d: "Jogo de história do futebol. Foi o projeto aplicado da minha pós, com conceito A.",
    u: "match-moment.com",
    tag: "full lideranca",
    de: 2025,
  },
  {
    n: "Terminal Ibirité",
    d: "Horários de ônibus, com público e receita própria. No ar desde 2021.",
    tag: "full lideranca ia",
    de: 2021,
  },
];
const TECS = {
  "Web e back-end": [
    "TypeScript",
    "JavaScript",
    "Node.js",
    "NestJS",
    "React",
    "Next.js",
  ],
  "Mobile e desktop": ["React Native", "Electron"],
  "Dados e nuvem": ["PostgreSQL", "AWS", "Docker", "GitHub Actions"],
  IA: ["Agentes", "MCP", "Code review com IA"],
};
const ESTUDO = [
  {
    id: "pos",
    n: "Pós-graduação em Arquitetura de Software e Soluções",
    o: "XP Educação, 2025",
    de: 2025,
  },
  {
    id: "grad",
    n: "Graduação em Sistemas de Informação",
    o: "Una, 2019 a 2022",
    de: 2019,
  },
  {
    id: "tec",
    n: "Técnico em Informática",
    o: "CEFET-MG, 2016 a 2018",
    de: 2016,
  },
];
// o que uma vaga costuma pedir: nome, como aparece no texto dela e se está no currículo
const PEDE = [
  ["TypeScript", /typescript|\bts\b/, 1],
  ["JavaScript", /javascript|(?<![.\w])js\b|\bes6/, 1],
  ["Node.js", /node/, 1],
  ["NestJS", /nest/, 1],
  ["React", /react(?![ .-]?native)/, 1],
  ["Next.js", /next\.?js/, 1],
  ["React Native", /react[ -]?native/, 1],
  ["Electron", /electron/, 1],
  ["PostgreSQL", /postgres|\bsql\b|banco de dados relaciona/, 1],
  ["AWS", /\baws\b|amazon web/, 1],
  ["Docker", /docker|container/, 1],
  [
    "GitHub Actions",
    /github actions|ci ?\/? ?cd|integracao continua|deploy automat/,
    1,
  ],
  ["Arquitetura", /arquitet/, 1],
  ["Liderança", /lider|tech lead|mentor|gestao de (time|equipe|pessoas)/, 1],
  ["Produto", /\bproduto\b|stakeholder|discovery/, 1],
  ["Microsserviços", /micros?servi|microservice/, 1],
  ["IA", /\bia\b|inteligencia artificial|\bllm|\bgpt|generativ|agentes/, 1],
  ["MCP", /\bmcp\b/, 1],
  ["Machine learning", /machine learning|aprendizado de maquina/, 1],
  ["Inglês intermediário", /ingles|english/, 1],
  ...[
    "Java",
    "Kotlin",
    "Python",
    "Go",
    "Golang",
    "Rust",
    "PHP",
    "Ruby",
    "Angular",
    "Vue",
    "Kubernetes",
    "Terraform",
    "Azure",
    "Kafka",
    "GraphQL",
    "Flutter",
    "MongoDB",
    "Spring",
    "Elixir",
  ].map((n) => [n, new RegExp(`\\b${n.toLowerCase()}\\b`), 0]),
  ["C#", /c#|\.net\b/, 0],
];
const PROVA = {
  Arquitetura: ["Conectividade", "Produto"],
  Liderança: ["Liderança técnica", "Time"],
  Produto: ["Liderança técnica", "Produto"],
  "GitHub Actions": ["Operação"],
  Electron: ["Operação em campo"],
  "React Native": ["Web e mobile"],
  IA: ["IA no desenvolvimento", "Chatbots"],
  "Machine learning": ["Machine learning"],
  Microsserviços: ["Machine learning"],
};
const EXEMPLO =
  "Buscamos uma pessoa Tech Lead para liderar um time de produto. Você vai definir a arquitetura, trabalhar com TypeScript, Node.js, React e AWS, cuidar de CI/CD e usar IA no desenvolvimento. Kubernetes e inglês são diferenciais.";
const limpo = (t) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const escapa = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const X = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
const ANO0 = 2016,
  ANO1 = 2026;

export function criarCurriculo(el, { correio, linkedin, github, calmo }) {
  let modo = "foco",
    foco = "geral",
    ano = ANO1,
    vaga = "",
    pedidos = [],
    anda = 0,
    aberto = false;
  const marca = (t) => {
    let s = escapa(t);
    if (modo !== "vaga") return s;
    for (const [n, , tem] of pedidos)
      if (tem)
        s = s.replace(
          new RegExp(
            `(?<![\\w>])(${n.replace(/[.+]/g, "\\$&")})(?![\\w]| Native)`,
            "g",
          ),
          "<mark>$1</mark>",
        );
    return s;
  };
  // quanto cada trecho interessa agora: é o que decide a ordem e o que some
  function peso(x) {
    if (modo === "foco")
      return foco === "geral" ? 1 : x.tag.includes(foco) ? 2 : 0;
    if (modo === "vaga" && pedidos.length)
      return pedidos.filter(
        ([n, , tem]) =>
          tem && (PROVA[n]?.includes(x.t) || `${x.d}`.includes(n)),
      ).length;
    return 1;
  }
  function dados() {
    const porAno = modo === "anos",
      naEpoca = (x) => !porAno || x.de <= ano;
    let titulo = FOCOS[modo === "foco" ? foco : "geral"][1],
      resumo = FOCOS[modo === "foco" ? foco : "geral"][2];
    const cargos = CARGOS.filter(naEpoca).map((c) => {
      const vale = c.itens
          .map((x) => ({ ...x, p: peso(x) }))
          .sort((a, b) => b.p - a.p),
        fica = vale.some((x) => x.p)
          ? vale.filter((x) => x.p)
          : vale.slice(0, 1);
      return {
        ...c,
        itens: fica,
        quando: porAno && c.ate > ano ? `Desde ${c.de}` : c.quando,
      };
    });
    if (porAno && ano < ANO1) {
      titulo = cargos[0]?.cargo ?? "Estudante de Informática";
      resumo =
        ano === 2016
          ? "Entrei no técnico do CEFET-MG e comecei a programar."
          : cargos[0]
            ? `Em ${ano}, eu trabalhava como ${cargos[0].cargo.toLowerCase().replace("tech lead", "Tech Lead")} na ${cargos[0].onde}.`.replace(
                "na Grupo",
                "no Grupo",
              )
            : `Em ${ano}, eu estudava Informática no CEFET-MG.`;
    }
    const tudo = cargos.map((c) => c.tec ?? "").join(" ");
    const tecs = Object.entries(TECS)
      .map(([n, ts]) => [
        n,
        porAno && ano < ANO1 ? ts.filter((t) => tudo.includes(t)) : ts,
      ])
      .filter(([, ts]) => ts.length);
    if (modo === "foco" && foco === "ia")
      tecs.sort((a, b) => (b[0] === "IA") - (a[0] === "IA"));
    const projetos = PROJETOS.filter(naEpoca)
      .map((p) => ({
        ...p,
        p: modo === "foco" && foco !== "geral" ? +p.tag.includes(foco) : 1,
      }))
      .filter((p) => p.p);
    return {
      titulo,
      resumo,
      cargos,
      tecs,
      projetos,
      estudo: ESTUDO.filter(naEpoca),
    };
  }
  function folha() {
    const d = dados(),
      bloco = (k, t, c) =>
        c ? `<section data-k="${k}"><h3>${t}</h3>${c}</section>` : "";
    return `<div data-k="topo"><h1>Raphael de Oliveira Moura</h1><p class="cargo">${d.titulo}</p><p class="fale">Belo Horizonte, MG · <a href="mailto:${correio}">${correio}</a> · <a href="${linkedin}">LinkedIn</a> · <a href="${github}">GitHub</a></p></div>
      <p class="resumo" data-k="resumo">${marca(d.resumo)}</p>
      ${bloco(
        "exp",
        "Experiência",
        d.cargos
          .map(
            (c) =>
              `<article data-k="${c.id}"><h4>${marca(c.cargo)}, ${c.onde}</h4><time>${c.quando}</time><ul>${c.itens.map((x) => `<li data-k="${c.id}-${x.t}">${marca(x.d)}</li>`).join("")}</ul>${c.tec ? `<p class="tec">${marca(c.tec)}</p>` : ""}</article>`,
          )
          .join(""),
      )}
      ${bloco("proj", "Projetos próprios", d.projetos.map((p) => `<p data-k="p-${p.n}"><b>${p.n}.</b> ${marca(p.d)}${p.u ? ` <a href="https://${p.u}">${p.u}</a>` : ""}</p>`).join(""))}
      ${bloco("tecs", "Tecnologias", d.tecs.map(([n, t]) => `<p data-k="t-${n}"><b>${n}:</b> ${marca(t.join(", "))}</p>`).join(""))}
      ${bloco("est", "Formação", d.estudo.map((e) => `<p data-k="${e.id}"><b>${e.n}.</b> ${e.o}</p>`).join(""))}
      ${modo === "anos" && ano < ANO1 ? "" : bloco("idi", "Idiomas", `<p>Português e ${modo === "vaga" && pedidos.some((x) => x[0].startsWith("Inglês")) ? "<mark>inglês</mark>" : "inglês"} intermediário.</p>`)}`;
  }
  function pintarFolha() {
    const f = el.querySelector(".folha"),
      era = new Map(
        [...f.querySelectorAll("[data-k]")].map((x) => [
          x.dataset.k,
          x.getBoundingClientRect().top,
        ]),
      );
    f.innerHTML = folha();
    if (calmo) return;
    // o que ficou desliza para o lugar novo; o que chegou aparece
    for (const x of f.querySelectorAll(
      "li[data-k], article, section > p, .resumo",
    )) {
      const a = era.get(x.dataset.k),
        d = a === undefined ? 0 : a - x.getBoundingClientRect().top;
      if (a === undefined)
        x.animate(
          [
            { opacity: 0, transform: "translateY(16px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 520,
            delay: 90,
            fill: "backwards",
            easing: "cubic-bezier(.16,1,.3,1)",
          },
        );
      else if (Math.abs(d) > 2 && x.matches("li, section > p"))
        x.animate(
          [{ transform: `translateY(${d}px)` }, { transform: "none" }],
          { duration: 620, easing: "cubic-bezier(.16,1,.3,1)" },
        );
    }
  }
  const controles = () =>
    ({
      foco: `<h2>Qual lado do meu trabalho interessa mais?</h2><p>A folha se reorganiza e mostra primeiro o que tem a ver.</p><div class="focos" role="group" aria-label="Foco do currículo">${Object.entries(
        FOCOS,
      )
        .map(
          ([k, [n]]) =>
            `<button data-foco="${k}" aria-pressed="${k === foco}">${n}</button>`,
        )
        .join("")}</div>`,
      vaga: `<h2>Tem uma vaga em mente?</h2><p>Cole a descrição. A comparação acontece no seu navegador e nada é enviado.</p><textarea id="vaga" rows="6" aria-label="Descrição da vaga" placeholder="Cole aqui a descrição da vaga">${escapa(vaga)}</textarea><button class="bt l" data-exemplo>Usar um exemplo</button><div class="achados" aria-live="polite"></div>`,
      anos: `<h2>Um currículo para cada ano</h2><p>Arraste e veja como ele cresceu desde 2016.</p><output class="ano">${ano}</output><input type="range" id="ano" min="${ANO0}" max="${ANO1}" value="${ano}" aria-label="Ano"><div class="pontas"><span>${ANO0}</span><span>${ANO1}</span></div>`,
    })[modo];
  function achados() {
    const a = el.querySelector(".achados");
    if (!a) return;
    const tem = pedidos.filter((x) => x[2]),
      falta = pedidos.filter((x) => !x[2]);
    a.innerHTML = pedidos.length
      ? `<p><b>${tem.length} de ${pedidos.length}</b> pontos da vaga estão no currículo.</p>${tem.map((x) => `<i>${x[0]}</i>`).join("")}${falta.length ? `<p>Não estão:</p>${falta.map((x) => `<i class="nao">${x[0]}</i>`).join("")}` : ""}`
      : vaga.trim().length > 20
        ? "<p>Não reconheci tecnologias nem responsabilidades nesse texto.</p>"
        : "";
  }
  function comparar(t) {
    vaga = t;
    const l = limpo(t);
    pedidos = PEDE.filter((x) => x[1].test(l));
    achados();
    pintarFolha();
  }
  const mudarAno = (a) => {
    if (a === ano) return;
    ano = a;
    el.querySelector(".ano").textContent = a;
    el.querySelector("#ano").value = a;
    pintarFolha();
  };
  function montar() {
    el.innerHTML = `<div class="lado"><button class="x" aria-label="Fechar o currículo">${X}</button>${controles()}<button class="bt" id="baixacv">Baixar em PDF</button></div><div class="rolo"><article class="folha" aria-label="Currículo">${folha()}</article></div>`;
    achados();
  }
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.foco) {
      foco = b.dataset.foco;
      el.querySelectorAll("[data-foco]").forEach((x) =>
        x.setAttribute("aria-pressed", String(x === b)),
      );
      pintarFolha();
      el.querySelector(".rolo").scrollTo({
        top: 0,
        behavior: calmo ? "auto" : "smooth",
      });
    } else if ("exemplo" in b.dataset) {
      el.querySelector("#vaga").value = EXEMPLO;
      comparar(EXEMPLO);
    } else if (b.id === "baixacv") {
      const era = document.title;
      document.title = "Raphael de Oliveira Moura - Currículo"; // vira o nome do arquivo
      addEventListener("afterprint", () => (document.title = era), {
        once: true,
      });
      window.print();
    }
  });
  el.addEventListener("input", (e) => {
    clearInterval(anda);
    if (e.target.id === "vaga") comparar(e.target.value);
    if (e.target.id === "ano") mudarAno(+e.target.value);
  });
  return {
    abrir(m) {
      modo = m;
      clearInterval(anda);
      ano = m === "anos" && !calmo ? ANO0 : ANO1;
      montar();
      el.hidden = false;
      aberto = true;
      // no modo por ano, o currículo se escreve sozinho uma vez
      if (m === "anos" && !calmo)
        anda = setInterval(() => {
          if (ano >= ANO1) return clearInterval(anda);
          mudarAno(ano + 1);
        }, 620);
    },
    fechar() {
      clearInterval(anda);
      if (aberto) el.hidden = true;
      aberto = false;
    },
  };
}
