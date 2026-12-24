// O estúdio e as três visitas. A cena fica fixa atrás; cada visita é uma fila de
// paradas com nome, e a barra de baixo, a roda do mouse, as setas e o toque andam nela sempre uma por vez.
import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

import { criarVista, iluminar, peso } from "./luz.js";
import { criarMuseu } from "./museu.js";

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const V = (x, y, z) => new THREE.Vector3(x, z, -y); // coordenadas do Blender
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches,
  leve = innerWidth < 700,
  base = "./";
const EM = "mailto:raphael.moura0208@gmail.com",
  LI = "https://www.linkedin.com/in/raphaeloliveiramoura/",
  GH = "https://github.com/RaphaelOliveiraMoura";

// ---------- conteúdo ----------
const VISITAS = {
  entrada: {
    luz: "noite",
    paradas: [
      {
        p: [-0.75, -2.15, 1.62],
        m: [0.62, 1.4, 0.98],
        v: 50,
        nome: "Início",
        html: `<h1>O que te trouxe aqui?</h1><p class="sub">Raphael de Oliveira Moura, engenheiro de software em Belo Horizonte.</p><div class="escolhas">
        <button data-ir="recrutador" data-dono="pasta"><b>Quero contratar</b><span>Resultados, carreira e contato</span></button>
        <button data-ir="dev" data-dono="notebook"><b>Sou dev</b><span>Como esta sala foi feita</span></button>
        <button data-ir="futebol" data-dono="bola"><b>Gosto de futebol</b><span>Um museu com meus projetos</span></button></div>`,
      },
    ],
  },
  recrutador: {
    luz: "dia",
    paradas: [
      {
        p: [-1.5, -3.6, 1.55],
        m: [0.35, 1.6, 1.15],
        v: 52,
        nome: "Quem sou",
        html: `<h1>Da primeira conversa ao sistema no ar.</h1><p class="sub">Raphael de Oliveira Moura, engenheiro de software. Programando profissionalmente desde 2019.</p><div class="bts"><a class="bt" href="${EM}">Conversar comigo</a></div>`,
      },
      {
        p: [-1.2, -0.75, 1.5],
        m: [-3.75, -0.75, 0.62],
        v: 46,
        r: [1.1, 0.2],
        nome: "Provas",
        html: `<h2>Três provas</h2><p class="sub">Escolha um projeto para ver o problema, a decisão e o resultado.</p>`,
        anc: "provas",
      },
      {
        p: [0.35, -0.75, 1.72],
        m: [-4, -0.75, 1.78],
        v: 50,
        r: [2.9, 0.2],
        nome: "Carreira",
        html: `<h2>De estagiário a líder técnico</h2><p class="sub">Hoje, desenvolvedor fullstack no Grupo Boticário.</p>`,
        cls: "claro topo",
        anc: "marcos",
      },
      {
        p: [-0.35, 0.42, 1.5],
        m: [0.12, 1.32, 0.76],
        v: 48,
        nome: "Contato",
        html: `<h2>Vamos conversar?</h2><p class="sub">Respondo por e-mail ou pelo LinkedIn. <span class="falta">Falta o PDF do currículo</span></p><div class="bts"><a class="bt" href="${EM}">Enviar e-mail</a><a class="bt l" href="${LI}" target="_blank" rel="noopener">LinkedIn</a></div>`,
      },
    ],
  },
  dev: {
    luz: "noite",
    paradas: [
      {
        nome: "Código",
        p: [-0.95, -2.35, 1.6],
        m: [0.9, 1.2, 0.95],
        v: 52,
        cls: "topo",
        html: `<h2>Cada objeto é código</h2><p class="sub">Escolha qualquer coisa na sala e veja o trecho que a criou.</p>`,
      },
      {
        nome: "Luz",
        p: [-1.6, -3.1, 1.6],
        m: [0.3, 1.4, 1.2],
        v: 52,
        html: `<h2>Três luzes gravadas</h2><p class="sub">Calculei a luz antes, no Blender. Aqui o navegador só mistura as três.</p><div class="bts" id="luzes"><button class="bt l" data-luz="0">Dia</button><button class="bt l" data-luz="1">Noite</button><button class="bt l" data-luz="2">Jogo</button></div>`,
      },
      {
        nome: "Peças",
        p: [-1.5, -2.2, 1.6],
        m: [0.6, 1.4, 1.2],
        v: 52,
        html: `<h2>Peça por peça</h2><p class="sub">Arraste para separar a sala e juntar de novo.</p><input type="range" id="exp" min="0" max="1" step="0.01" value="1" aria-label="Separar as peças"><div class="bts"><button class="bt l" id="chuta">Chutar a bola</button></div>`,
      },
      {
        nome: "Malha",
        p: [-1.4, -2.9, 1.6],
        m: [0.5, 1.3, 1.1],
        v: 52,
        html: `<h2>Só os triângulos</h2><p class="sub">É isto que a placa de vídeo recebe.</p><div class="bts"><button class="bt l" id="mal">Ver a sala pronta</button><a class="bt" href="${GH}" target="_blank" rel="noopener">Meu GitHub</a></div>`,
      },
    ],
  },
  futebol: {
    luz: "jogo",
    paradas: [
      {
        p: [-0.9, -2.7, 1.6],
        m: [0.3, 3, 1.35],
        v: 50,
        nome: "Estádio",
        html: `<h1>Hoje tem museu.</h1><p class="sub">Atravesse a janela. As obras são os meus projetos de futebol.</p>`,
      },
      {
        museu: 1,
        p: [-0.6, 0.6, 4.1],
        m: [2.5, 7, 1.35],
        v: 50,
        nome: "Camp Nou",
        html: `<h2>Camp Nou 3D</h2><p class="sub">O modelo que eu construí, em obra como o de verdade.</p><div class="bts"><a class="bt" href="https://campnou.devblaugrana.com" target="_blank" rel="noopener">Entrar no estádio</a></div>`,
      },
      {
        museu: 1,
        p: [-1.2, 9.5, 2],
        m: [-5.6, 17, 2.3],
        v: 50,
        r: [0, 0, 3.4],
        nome: "Placar",
        html: `<h2>Barça API</h2><p class="sub">O placar lê a minha API pública agora mesmo.</p><div class="bts"><a class="bt" href="https://api.fc-barcelona.app" target="_blank" rel="noopener">Ver a API</a></div>`,
        cls: "dir",
      },
      {
        museu: 1,
        p: [3.2, 20.6, 1.75],
        m: [leve ? 5.1 : 4.0, 26, 1.72],
        v: 50,
        r: [1.6, 0, 4.4],
        nome: "Desafio",
        html: `<h2>Qual jogo veio antes?</h2><p class="sub" id="quiz">Clique nas finais em ordem, da mais antiga à mais nova.</p><div class="bts"><a class="bt l" href="https://match-moment.com" target="_blank" rel="noopener">Jogar o Match Moment</a></div>`,
      },
      {
        museu: 1,
        p: [0, 38, 1.9],
        m: [-1.6, 46, 2.3],
        v: 50,
        nome: "Saída",
        html: `<h2>Obrigado pela visita.</h2><p class="sub">O jogo continua lá fora.</p><div class="bts"><a class="bt" href="https://campnou.devblaugrana.com" target="_blank" rel="noopener">Ir para o Camp Nou</a><a class="bt l" href="${GH}" target="_blank" rel="noopener">GitHub</a></div>`,
      },
    ],
  },
};
const CASOS = {
  estadio: [
    "Camp Nou 3D",
    "O estádio rodava a 5 quadros por segundo num celular de entrada.",
    "Medi o tempo por partes, aliviei a geometria e deixei a página escolher a qualidade em cada aparelho.",
    "De 28 a 53 quadros por segundo no mesmo celular.",
    "https://campnou.devblaugrana.com",
  ],
  terminal: [
    "Terminal Ibirité",
    "Reunir os horários de ônibus do terminal da minha cidade num lugar só.",
    "Um site em Next.js que eu mantenho sozinho, da grade de horários à operação.",
    "No ar, com público e receita própria.",
    "https://www.terminal-ibirite.com",
  ],
  peoes: [
    "nata.house",
    "Projetos de clientes diferentes, do primeiro contato à entrega.",
    "Fui de dev a líder técnico, cuidando da arquitetura e do time.",
    '<span class="falta">Falta o seu número aqui</span>',
    null,
  ],
};
const ANCORAS = {
  escolha: [
    ["pasta", "recrutador"],
    ["notebook", "dev"],
    ["bola", "futebol"],
  ],
  provas: [
    ["estadio", [-3.7, -1.28, 0.86], "Camp Nou 3D"],
    ["terminal", [-3.7, -0.55, 0.88], "Terminal Ibirité"],
    ["peoes", [-3.7, 0.12, 0.9], "nata.house"],
  ],
  marcos: [
    [[-4, -2.35, 1.42], "2019", "Estágio, Kukac"],
    [[-4, -1.45, 1.6], "2019", "Dev, Kukac"],
    [[-4, -0.55, 1.78], "2020", "Dev, nata.house"],
    [[-4, 0.35, 1.96], "2022", "Líder, nata.house"],
    [[-4, 1.25, 2.14], "2024", "Fullstack III, Boticário"],
  ],
};

// ---------- cena ----------
const r = new THREE.WebGLRenderer({
  canvas: $("#c"),
  antialias: true,
  powerPreference: "high-performance",
});
r.toneMapping = THREE.AgXToneMapping;
r.toneMappingExposure = 1.15;
const sala = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(50, 1, 0.05, 90);
const ORDEM = ["dia", "noite", "jogo"],
  obj = {},
  inicial = {};
const ger = new THREE.LoadingManager();
ger.onProgress = (_, a, b) => {
  $("#carga i").style.width = `${Math.round((a / b) * 100)}%`;
};
const lt = new THREE.TextureLoader(ger),
  pm = new THREE.PMREMGenerator(r),
  ambientes = {};
const tex = (u, luz) => {
  const t = lt.load(base + u);
  t.colorSpace = THREE.SRGBColorSpace;
  if (luz) {
    t.flipY = false;
    t.channel = 1;
  }
  t.anisotropy = 4;
  return t;
};
const suf = leve ? "-m" : "",
  grupos = Object.fromEntries(
    ["casca", "moveis", "objetos"].map((g) => [
      g,
      ORDEM.map((e) => tex(`luz-${e}-${g}${suf}.webp`, true)),
    ]),
  );
sala.add(criarVista(ORDEM.map((e) => tex(`vista-${e}.webp`))));
ORDEM.forEach((e) =>
  new HDRLoader(ger).load(base + `reflexo-${e}.hdr`, (t) => {
    t.mapping = THREE.EquirectangularReflectionMapping;
    ambientes[e] = pm.fromEquirectangular(t).texture;
    t.dispose();
  }),
);

const telaC = document.createElement("canvas");
telaC.width = 768;
telaC.height = 508;
const telaT = new THREE.CanvasTexture(telaC);
telaT.colorSpace = THREE.SRGBColorSpace;
telaT.anisotropy = 8;
function pintarTela(linhas, cor = "#9be7b0") {
  const g = telaC.getContext("2d");
  g.fillStyle = "#0d1117";
  g.fillRect(0, 0, 768, 508);
  g.font = "500 27px 'Geist Mono', monospace";
  linhas.forEach((l, i) => {
    g.fillStyle = i ? "#d7dde5" : cor;
    g.fillText(l, 34, 62 + i * 42);
  });
  telaT.needsUpdate = true;
}
pintarTela([
  "$ whoami",
  "raphael",
  "",
  "$ ls visitas",
  "recrutador  dev  futebol",
  "",
  "$ _",
]);

new GLTFLoader(ger)
  .setDRACOLoader(new DRACOLoader(ger).setDecoderPath(base + "draco/"))
  .load(base + "estudio.glb", (g) => {
    g.scene.updateMatrixWorld(true);
    for (const o of [...g.scene.children]) {
      obj[o.name] = o;
      inicial[o.name] = o.position.clone();
      sala.add(o);
      const mats = new Set();
      let tri = 0;
      o.traverse((m) => {
        if (!m.isMesh) return;
        m.userData.dono = o.name;
        tri += m.geometry.index
          ? m.geometry.index.count / 3
          : m.geometry.attributes.position.count / 3;
        mats.add(m.material.name);
        if (o.name === "tela") {
          m.material = new THREE.MeshBasicMaterial({
            map: telaT,
            toneMapped: false,
          });
          telaT.flipY = false;
          telaT.needsUpdate = true;
          return;
        }
        const gr = grupos[o.userData.grupo];
        if (!gr) return;
        if (!m.geometry.attributes.uv1) {
          console.warn("sem uv de luz", o.name);
          return;
        }
        if (!m.material.userData.g) {
          iluminar(m.material, gr);
          m.material.userData.g = o.userData.grupo;
        } else if (m.material.userData.g !== o.userData.grupo) {
          const n = m.material.name;
          m.material = iluminar(m.material.clone(), gr);
          m.material.userData = { g: o.userData.grupo };
          m.material.name = n;
        }
        if (m.material.map) m.material.map.anisotropy = 8;
      });
      o.userData.tri = Math.round(tri);
      o.userData.mats = mats.size;
    }
  });

// ---------- visitas ----------
const alvoP = new THREE.Vector3(0, 1, 0),
  mPeso = peso.value;
let visita = "",
  museu = null,
  prog = 0,
  noMuseu = false,
  moveu = false,
  pulo = null;
const inspec = { explode: 0 };
const cam = { p: V(-0.75, -2.6, 1.7), m: V(0.62, 1.4, 0.98), v: 50 },
  ptr = new THREE.Vector2(),
  ptrS = new THREE.Vector2();
const secoes = () => $$("#rolo section");
const slug = (x) =>
  x
    .normalize("NFD")
    .replace(/[^\w ]/g, "")
    .toLowerCase()
    .replaceAll(" ", "-");
const TITULOS = { recrutador: "Contratar", dev: "Dev", futebol: "Futebol" };
let idx = 0,
  salto = 1;

function passo(d) {
  if (visita === "entrada") return;
  if (zoom) return fecharCaso();
  const n = VISITAS[visita].paradas.length;
  if (idx + d < 0 || idx + d >= n) ir("entrada");
  else chegar(idx + d);
}
function barra() {
  const ps = VISITAS[visita].paradas,
    fim = idx === ps.length - 1;
  $("#barra").hidden = $("nav").hidden = visita === "entrada";
  $("#passos").innerHTML = ps
    .map(
      (x, i) =>
        `<li><button data-parada="${i}" ${i === idx ? 'aria-current="step"' : ""}>${x.nome}</button></li>`,
    )
    .join("");
  $("#onde").textContent = `${idx + 1} de ${ps.length}: ${ps[idx].nome}`;
  $("#volta").textContent = idx ? "Voltar" : "Início";
  $("#segue").innerHTML = fim
    ? "Outra visita"
    : `Próximo<span>: ${ps[idx + 1].nome}</span>`;
}
function chegar(i) {
  if (i === idx) return;
  salto = Math.max(1, Math.abs(i - prog)); // salto longo leva o mesmo tempo que um passo
  idx = i;
  aoChegar();
  history.replaceState(
    {},
    "",
    `#${visita}/${slug(VISITAS[visita].paradas[i].nome)}`,
  );
}
function luzDe(e) {
  alvoP.set(+(e === 0), +(e === 1), +(e === 2));
  $$("[data-luz]").forEach((b) =>
    b.setAttribute("aria-pressed", String(+b.dataset.luz === e)),
  );
}
// cada parada começa sempre do mesmo jeito, não importa de onde a pessoa veio
function aoChegar() {
  fecharCaso();
  barra();
  const nome = VISITAS[visita].paradas[idx].nome;
  luzDe(ORDEM.indexOf(VISITAS[visita].luz));
  inspec.explode = nome === "Peças" ? 1 : 0;
  if ($("#exp")) $("#exp").value = 1;
  malha(nome === "Malha");
  if ($("#mal")) $("#mal").textContent = "Ver a sala pronta";
  $("#insp").hidden = nome !== "Código";
  $("#caixa").hidden = true;
  preso = null;
  if (nome === "Código") {
    sob = "bola";
    dentroCanvas = true;
    moveu = false;
    $("#insp").innerHTML = `<h3>Objeto</h3><div class="q"></div>`;
    mostrar(sob);
  }
}

function ir(rota, empurra = true) {
  const [pedida, onde] = rota.split("/"),
    nome = VISITAS[pedida] ? pedida : "entrada";
  const cfg = VISITAS[nome],
    i = Math.max(
      0,
      cfg.paradas.findIndex((x) => slug(x.nome) === onde),
    );
  if (nome === visita) return chegar(i);
  visita = nome;
  document.body.dataset.visita = nome;
  $("#rolo").innerHTML = cfg.paradas
    .map((s) => `<section class="${s.cls ?? ""}">${s.html}</section>`)
    .join("");
  idx = prog = i;
  $$("nav button").forEach((b) =>
    b.toggleAttribute("aria-current", b.dataset.ir === nome),
  );
  if (nome === "dev") {
    pintarTela(
      ["$ git log --sala", "bola", "luz", "peças", "malha", "", "$ _"],
      "#9cc7ff",
    );
    $("#exp").oninput = (e) => {
      inspec.explode = +e.target.value;
    };
    $("#mal").onclick = (e) => {
      const liga = !sala.overrideMaterial;
      malha(liga);
      e.target.textContent = liga ? "Ver a sala pronta" : "Ver os triângulos";
    };
    $("#chuta").onclick = () => {
      pulo = { t: 0 };
    };
  }
  if (nome === "futebol" && !museu) museu = criarMuseu({ leve, base });
  document.title =
    (TITULOS[nome] ? `${TITULOS[nome]}, ` : "") + "Raphael de Oliveira Moura";
  aoChegar();
  if (empurra) history.pushState({}, "", nome === "entrada" ? "#" : `#${nome}`);
}
addEventListener("popstate", () =>
  ir(location.hash.slice(1) || "entrada", false),
);
// um gesto anda uma parada só: a roda (e a inércia do trackpad) espera silenciar antes de valer de novo
let ultimaRoda = 0,
  ultimoPasso = 0,
  toque = null;
addEventListener(
  "wheel",
  (e) => {
    if (e.target.closest?.("aside") || Math.abs(e.deltaY) < 4) return;
    const t = performance.now(),
      quieto = t - ultimaRoda > 140;
    ultimaRoda = t;
    if (t - ultimoPasso < (quieto ? 500 : 1300)) return;
    const d = Math.sign(e.deltaY);
    if (d < 0 && !idx) return; // rolar para cima na primeira parada não expulsa ninguém da visita
    if (d > 0 && idx === VISITAS[visita].paradas.length - 1) return;
    ultimoPasso = t;
    passo(d);
  },
  { passive: true },
);
addEventListener("touchstart", (e) => {
  toque = e.target.closest("aside,input,footer") ? null : e.touches[0];
});
addEventListener("touchend", (e) => {
  if (!toque) return;
  const f = e.changedTouches[0],
    x = toque.clientX - f.clientX,
    y = toque.clientY - f.clientY,
    d = Math.abs(x) > Math.abs(y) ? x : y;
  toque = null;
  if (Math.abs(d) < 45) return;
  if (d < 0 ? idx > 0 : idx < VISITAS[visita].paradas.length - 1)
    passo(Math.sign(d));
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("button,#nome");
  if (!b) return;
  const d = b.dataset;
  if (b.id === "nome") {
    e.preventDefault();
    ir("entrada");
  } else if (d.ir) ir(d.ir);
  else if (d.parada) chegar(+d.parada);
  else if (d.luz) luzDe(+d.luz);
  else if (d.caso) abrirCaso(d.caso);
  else if (b.id === "volta") passo(-1);
  else if (b.id === "segue") passo(1);
  else if (b.matches(".x")) fecharCaso();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") return fecharCaso();
  if (e.target.matches("input") || e.ctrlKey || e.metaKey || e.altKey) return;
  const d = {
    ArrowRight: 1,
    ArrowDown: 1,
    PageDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
    PageUp: -1,
  }[e.key];
  if (!d || visita === "entrada") return;
  e.preventDefault();
  passo(d);
});

let zoom = null;
function abrirCaso(k) {
  const [t, a, b, c, l] = CASOS[k];
  const ks = Object.keys(CASOS),
    prox = ks[(ks.indexOf(k) + 1) % ks.length];
  zoom = k;
  $("#caso").innerHTML =
    `<button class="x" aria-label="Fechar">×</button><h3>${t}</h3><dl><dt>Problema</dt><dd>${a}</dd><dt>Decisão</dt><dd>${b}</dd><dt>Resultado</dt><dd>${c}</dd></dl><div class="bts">${l ? `<a class="bt" href="${l}" target="_blank" rel="noopener">Ver no ar</a>` : ""}<button class="bt l" data-caso="${prox}">Ver ${CASOS[prox][0]}</button></div>`;
  $("#caso").hidden = false;
}
function fecharCaso() {
  zoom = null;
  $("#caso").hidden = true;
}

// ---------- âncoras: rótulos em HTML presos a pontos da cena ----------
const ancs = [];
const nova = (grupo, pos, html, cls = "", dono) => {
  const d = document.createElement("div");
  d.className = `anc ${cls}`;
  d.innerHTML = html;
  $("#ancoras").append(d);
  ancs.push({
    d,
    grupo,
    pos: V(...pos),
    dono,
    cls,
    n: ancs.filter((x) => x.grupo === grupo).length,
  });
};
ANCORAS.provas.forEach(([o, p, t]) =>
  nova("provas", p, `<button data-caso="${o}">${t}</button>`, "", o),
);
ANCORAS.marcos.forEach(([p, a, t]) =>
  nova("marcos", p, `<b>${a}</b>${t}`, "marco"),
);
let apontado = null;
ancs.forEach((a) => {
  if (a.dono) {
    a.d.addEventListener("pointerenter", () => {
      apontado = a.dono;
    });
    a.d.addEventListener("pointerleave", () => {
      apontado = null;
    });
  }
});
const grupoAlto = (x) => x.grupo === "provas" && x.n === 1;
const q = new THREE.Vector3();
function projetar(v) {
  q.copy(v).project(camera);
  return [((q.x + 1) / 2) * innerWidth, ((1 - q.y) / 2) * innerHeight, q.z];
}

// ---------- a visita do dev: inspetor ----------
const raio = new THREE.Raycaster();
let sob = null,
  preso = null;
const linhas = new THREE.MeshBasicMaterial({
    color: "#7fb2ff",
    wireframe: true,
    transparent: true,
    opacity: 0.32,
  }),
  azul = new THREE.Color("#0b1730");
function malha(liga) {
  sala.overrideMaterial = liga ? linhas : null;
  sala.background = liga ? azul : null;
  const v = sala.getObjectByName("vista");
  if (v) v.visible = !liga;
}
function mostrar(n) {
  const o = obj[n];
  if (!o) return;
  const b = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()),
    f = (x) => x.toFixed(2).replace(".", ",");
  $("#insp .q").innerHTML =
    `<dl><dt>nome</dt><dd>${n}</dd><dt>tamanho</dt><dd>${f(b.x)} × ${f(b.z)} × ${f(b.y)} m</dd><dt>triângulos</dt><dd>${o.userData.tri.toLocaleString("pt-BR")}</dd><dt>materiais</dt><dd>${o.userData.mats}</dd></dl><pre></pre>`;
  $("#insp pre").textContent = (window.FONTES ?? {})[n] ?? "";
}
function inspecionar() {
  if (visita !== "dev" || idx) return;
  const cx = $("#caixa");
  if (!preso && moveu) {
    moveu = false;
    raio.setFromCamera(ptr, camera);
    const h = raio.intersectObjects(Object.values(obj), true)[0],
      n = h
        ? h.object.userData.dono === "tela"
          ? "notebook"
          : h.object.userData.dono
        : null;
    if (n !== sob) {
      sob = n;
      if (n) mostrar(n);
    }
  }
  const n = preso ?? sob;
  if (!n || !obj[n] || (!preso && !dentroCanvas)) {
    cx.hidden = true;
    return;
  }
  const b = new THREE.Box3().setFromObject(obj[n]);
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (let i = 0; i < 8; i++) {
    const [x, y, z] = projetar(
      new THREE.Vector3(
        i & 1 ? b.max.x : b.min.x,
        i & 2 ? b.max.y : b.min.y,
        i & 4 ? b.max.z : b.min.z,
      ),
    );
    if (z > 1) continue;
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  x0 = Math.max(0, x0);
  y0 = Math.max(0, y0);
  x1 = Math.min(innerWidth, x1);
  y1 = Math.min(innerHeight, y1);
  cx.hidden = false;
  cx.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px`;
  const s = cx.firstElementChild;
  s.textContent = `${n}  ${Math.round(x1 - x0)} × ${Math.round(y1 - y0)}`;
  s.style.cssText = y0 < 110 ? "bottom:auto;top:110px;left:8px" : "";
}
let dentroCanvas = false,
  olhar = false;
// o que dá para clicar na cena mostra a mãozinha e, na entrada, acende a opção correspondente
function tocavel() {
  if (!olhar) return;
  olhar = false;
  let ok = false;
  if (dentroCanvas && visita !== "dev") {
    raio.setFromCamera(ptr, camera);
    if (noMuseu) ok = raio.intersectObjects(museu.placas, false).length > 0;
    else if (
      visita === "entrada" ||
      VISITAS[visita].paradas[idx].anc === "provas"
    ) {
      let n = raio.intersectObjects(Object.values(obj), true)[0]?.object
        .userData.dono;
      if (n === "tela") n = "notebook";
      ok =
        visita === "entrada"
          ? ANCORAS.escolha.some((x) => x[0] === n)
          : !!CASOS[n];
      if (visita === "entrada") apontado = ok ? n : null;
    }
  }
  document.body.style.cursor = ok ? "pointer" : "";
  $$("[data-dono]").forEach((b) =>
    b.classList.toggle("aceso", b.dataset.dono === apontado),
  );
}
addEventListener("pointermove", (e) => {
  ptr.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  dentroCanvas = !e.target.closest?.("aside,header,footer,button,a");
  moveu = true;
  olhar = true;
  const c = e.target.closest?.("[data-dono]");
  if (visita === "entrada") apontado = c ? c.dataset.dono : null;
});
document.addEventListener("click", (e) => {
  if (e.target.closest("button,a,aside,header,footer,input")) return;
  if (zoom) return fecharCaso();
  ptr.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  raio.setFromCamera(ptr, camera);
  if (visita === "dev" && !idx) {
    dentroCanvas = moveu = true;
    const era = preso;
    preso = null;
    inspecionar();
    preso = sob && sob !== era ? sob : null;
  }
  if (noMuseu && museu) {
    const h = raio.intersectObjects(museu.placas, false)[0];
    if (h) {
      const m = museu.escolher(h.object);
      if (m) $("#quiz").textContent = m;
    }
  }
  if (visita === "entrada" || (visita === "recrutador" && idx === 1)) {
    const h = raio.intersectObjects(Object.values(obj), true)[0],
      n = h?.object.userData.dono;
    const a = ANCORAS.escolha.find(
      (x) => x[0] === (n === "tela" ? "notebook" : n),
    );
    if (visita === "entrada" && a) ir(a[1]);
    else if (visita === "recrutador" && CASOS[n]) abrirCaso(n);
  }
});

// ---------- laço ----------
function tamanho() {
  r.setPixelRatio(Math.min(devicePixelRatio, leve ? 1.5 : 1.75));
  r.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
}
addEventListener("resize", tamanho);
tamanho();
const sv = (x) => x * x * (3 - 2 * x),
  A = new THREE.Vector3(),
  B = new THREE.Vector3(),
  C1 = new THREE.Vector3(),
  C2 = new THREE.Vector3();
let antes = performance.now(),
  T = 0;
const emPe = () => Math.max(0, Math.min(1, (1.25 - camera.aspect) / 0.75));

function quadro(agora) {
  const dt = Math.min(0.05, (agora - antes) / 1000);
  antes = agora;
  T += dt;
  const ps = VISITAS[visita].paradas,
    n = ps.length;
  const falta = idx - prog,
    anda = dt * 0.95 * salto;
  prog =
    calmo || Math.abs(falta) <= anda ? idx : prog + Math.sign(falta) * anda;
  const i = Math.min(n - 1, Math.floor(prog)),
    j = Math.min(n - 1, i + 1),
    f = prog - i;
  let a = ps[i],
    b = ps[j],
    k = sv(Math.max(0, Math.min(1, (f - 0.12) / 0.76)));
  let escuro = 0,
    dm = !!a.museu,
    passagem = false;
  if (!a.museu && b.museu) {
    passagem = true;
    dm = f > 0.5;
    escuro = 1 - Math.min(1, Math.abs(f - 0.5) / 0.16);
    if (!dm) {
      b = { p: [0, 2.7, 1.5], m: [0, 8, 1.3], v: 50 };
      k = sv(Math.min(1, f / 0.5));
    } else {
      a = { ...b, p: [b.p[0], b.p[1] - 5, b.p[2] + 0.4] };
      k = sv((f - 0.5) / 0.5);
    }
  }
  A.copy(V(...a.p)).lerp(B.copy(V(...b.p)), k);
  C1.copy(V(...a.m)).lerp(C2.copy(V(...b.m)), k);
  let v = a.v + (b.v - a.v) * k;
  {
    const e = emPe(),
      ra = a.r ?? [0, 0],
      rb = b.r ?? [0, 0];
    A.x += e * (ra[0] + (rb[0] - ra[0]) * k);
    A.z +=
      e * ((ra[2] ?? 0) + ((rb[2] ?? 0) - (ra[2] ?? 0)) * k) -
      e * (ra[1] + (rb[1] - ra[1]) * k);
    C1.z -= e * (ra[1] + (rb[1] - ra[1]) * k);
  }
  if (visita === "dev") {
    A.z += inspec.explode * 1.7;
    A.y += inspec.explode * 0.3;
    C1.y += inspec.explode * 0.5;
  }
  if (zoom && obj[zoom] && visita === "recrutador") {
    const c = ANCORAS.provas.find((x) => x[0] === zoom)[1];
    A.copy(V(c[0] + 1.25, c[1] + (leve ? 0 : 0.18), 1.2));
    C1.copy(V(c[0], c[1] + (leve ? 0 : 0.22), leve ? 0.5 : 0.8));
    v = 40;
  }
  if (visita === "entrada" && leve) C1.y -= 0.42;
  v += emPe() * (a.museu || dm ? 14 : 24);
  ptrS.lerp(ptr, 1 - Math.exp(-dt * 3));
  const sol = passagem ? 14 : 5,
    e = calmo ? 1 : 1 - Math.exp(-dt * sol);
  if (dm !== noMuseu) {
    cam.p.copy(A);
    cam.m.copy(C1);
    noMuseu = dm;
  }
  cam.p.lerp(A, e);
  cam.m.lerp(C1, e);
  cam.v += (v - cam.v) * e;
  camera.position.copy(cam.p);
  camera.position.x += ptrS.x * 0.1;
  camera.position.y += ptrS.y * 0.05;
  camera.fov = cam.v;
  camera.lookAt(cam.m);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  $("#preto").style.opacity = Math.max(0, escuro);

  const ant = mPeso.clone();
  mPeso.lerp(alvoP, calmo ? 1 : 1 - Math.exp(-dt * 2.4));
  const dom =
    ORDEM[
      [mPeso.x, mPeso.y, mPeso.z].indexOf(Math.max(mPeso.x, mPeso.y, mPeso.z))
    ];
  if (ambientes[dom] && sala.environment !== ambientes[dom])
    sala.environment = ambientes[dom];
  sala.environmentIntensity =
    0.95 * Math.max(0.1, Math.max(mPeso.x, mPeso.y, mPeso.z) * 1.6 - 0.6);
  void ant;
  for (const nome in obj) {
    const o = obj[nome],
      z = inicial[nome];
    let y = 0;
    if (apontado === nome || (apontado === "notebook" && nome === "tela"))
      y = visita === "entrada" ? 0.09 : 0.03;
    const ex = inspec.explode;
    let dx = 0,
      dz = 0;
    if (ex && !["piso", "vista"].includes(nome)) {
      o.userData.c ??= new THREE.Box3()
        .setFromObject(o)
        .getCenter(new THREE.Vector3());
      const c = o.userData.c;
      if (nome === "teto") y += ex * 1.6;
      else if (nome === "paredes" || nome === "janela") y += 0;
      else {
        dx = (c.x - 0.5) * ex * 0.35;
        dz = (c.z + 0.6) * ex * 0.3;
        y += nome === "tapete" ? ex * 0.12 : ex * (0.2 + c.y * 0.6);
      }
    }
    if (nome === "bola" && pulo) {
      pulo.t += dt;
      const s = pulo.t;
      if (s > 3.4) pulo = null;
      else {
        let h = 0,
          t0 = s,
          v0 = 4.2;
        for (let c = 0; c < 6; c++) {
          const d = (2 * v0) / 9.8;
          if (t0 < d) {
            h = v0 * t0 - 4.9 * t0 * t0;
            break;
          }
          t0 -= d;
          v0 *= 0.68;
        }
        y += h;
      }
    }
    o.position.x += (z.x + dx - o.position.x) * (1 - Math.exp(-dt * 9));
    o.position.z += (z.z + dz - o.position.z) * (1 - Math.exp(-dt * 9));
    o.position.y =
      nome === "bola" && pulo
        ? z.y + y
        : o.position.y + (z.y + y - o.position.y) * (1 - Math.exp(-dt * 9));
  }

  if (obj.cadeira)
    obj.cadeira.visible = !(
      leve &&
      visita === "recrutador" &&
      prog > 1.3 &&
      prog < 2.6
    ); // de pé, ela tapa a parede
  const parada = Math.round(prog),
    assenta = parada === idx && Math.abs(prog - parada) < 0.25;
  secoes().forEach((s, x) =>
    s.classList.toggle("on", x === parada && assenta && !zoom && carregou),
  );
  const g = ps[parada].anc;
  ancs.forEach((x) => {
    const lig = carregou && x.grupo === g && assenta && !zoom && !noMuseu;
    x.d.classList.toggle("on", lig);
    if (!lig) return;
    const [px, py] = projetar(x.pos);
    x.d.style.transform =
      x.cls === "marco"
        ? `translate(${px}px,${py}px) translate(-50%,${leve && x.n % 2 ? "16px" : `calc(-100% - ${x.pos.y > 2.1 ? (leve ? 24 : 58) : 20}px)`})`
        : `translate(${px}px,${py}px) translate(-50%,calc(-100% - ${leve && grupoAlto(x) ? 82 : 30}px))`;
    x.d.classList.toggle("alto", leve && grupoAlto(x));
  });
  inspecionar();
  tocavel();
  if (noMuseu && museu) {
    museu.anima(T);
    r.toneMappingExposure = 1.25;
    r.render(museu.cena, camera);
  } else {
    r.toneMappingExposure = 1.15 + mPeso.x * 0.2;
    r.render(sala, camera);
  }
  requestAnimationFrame(quadro);
}
let carregou = false;
ir(location.hash.slice(1) || "entrada", false);
mPeso.copy(alvoP);
ger.onLoad = () => {
  if (carregou) return;
  carregou = true;
  aoChegar(); // os objetos só existem agora
  r.compile(sala, camera);
  $("#carga").classList.add("foi");
  requestAnimationFrame((t) => {
    antes = t;
    quadro(t);
  });
  window.PRONTO = true;
};
ger.onError = (u) => {
  console.error("não carregou", u);
  $("#carga p").textContent = "Não consegui abrir o estúdio.";
};
