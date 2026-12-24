// O estúdio e as três visitas. A cena fica fixa atrás; cada visita é uma fila de
// paradas com nome, e a barra de baixo, a roda do mouse, as setas e o toque andam nela sempre uma por vez.
import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

import { criarCaderno, FOLHA, LIMITE } from "./caderno.js";
import { criarCarga } from "./carga.js";
import { EMPRESAS, EXTRAS, LISTA } from "./carreira.js";
import { criarCartas } from "./cartas.js";
import { criarConversa } from "./conversa.js";
import { criarCurriculo } from "./curriculo.js";
import { criarEntrevista, PERGUNTAS } from "./entrevista.js";
import { criarFutebol } from "./futebol.js";
import { criarVista, iluminar, janela, penumbra, peso } from "./luz.js";
import { criarMexer } from "./mexer.js";
import { criarParede } from "./parede.js";
import { lista, LUGAR, resposta, telaNomes } from "./salaresponde.js";
import { criarTerminal } from "./terminal.js";
import { criarFaixas, montarTroca, MUNDOS } from "./troca.js";
import { criarPainel, VAR } from "./variacoes.js";

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const V = (x, y, z) => new THREE.Vector3(x, z, -y); // coordenadas do Blender
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches,
  leve = innerWidth < 700,
  base = "./";
const CORREIO = "raphael.moura0208@gmail.com",
  LI = "https://www.linkedin.com/in/raphaeloliveiramoura/",
  GH = "https://github.com/RaphaelOliveiraMoura";

// cartão que leva ao projeto de verdade, com a tela real dele
const telaReal = (img, href, titulo) =>
  `<a class="tela" href="${href}" target="_blank" rel="noopener"><img src="telas/${img}.webp" alt="" width="640" height="400"><span><b>${titulo}</b>${href.replace(/https:\/\/(www\.)?/, "")}</span></a>`;

// em pé, o palco do futebol fica no meio e mais longe, acima do texto
const palco = (p, m, r) =>
  leve
    ? { p: [0.7, -3.95, p[2] > 2 ? 2.7 : 1.75], m: [0.7, -0.5, 0.5], v: 46 }
    : { p, m, r, v: 46 };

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
        px: ["cadeira", "luminaria"],
        html: `<h1>Por onde a gente começa?</h1><p class="sub">Raphael de Oliveira Moura, engenheiro de software em Belo Horizonte.</p><div class="escolhas">
        <button data-ir="trabalho" data-dono="pasta"><b>Meu trabalho</b><span>Projetos, carreira e contato</span></button>
        <button data-ir="codigo" data-dono="notebook"><b>Por trás do código</b><span>Como esta sala foi feita</span></button>
        <button data-ir="futebol" data-dono="bola"><b>Futebol</b><span>Camp Nou, Barça e um desafio</span></button></div>`,
      },
    ],
  },
  trabalho: {
    luz: "dia",
    paradas: [
      {
        p: [-1.5, -3.6, 1.55],
        m: [0.35, 1.6, 1.15],
        v: 52,
        nome: "Quem sou",
        px: ["bola", "cadeira", "planta"],
        html: `<h1>Tech Lead no Grupo Boticário</h1><p class="sub">Trabalho com arquitetura de software, desenvolvimento full stack e engenharia com IA. Programo há mais de 10 anos.</p><div class="bts"><button class="bt" data-parada="2">Ver a carreira</button><button class="bt l" data-parada="1">Ver projetos</button><button class="bt l" data-cv>Currículo</button></div>`,
      },
      {
        p: [-1.2, -0.75, 1.5],
        m: [-3.75, -0.75, 0.62],
        v: 46,
        r: [1.1, 0.2],
        nome: "Projetos",
        html: `<h2>Oito projetos por dentro</h2><p class="sub">Escolha um e veja o problema que ele tinha e o que eu decidi.</p>`,
        cls: "chao",
        anc: "projetos",
      },
      {
        p: [0.6, -0.75, 1.72],
        m: [-4, -0.75, 1.5],
        v: 50,
        r: [2.9, 0.2],
        nome: "Carreira",
        html: `<h2>De estagiário a Tech Lead</h2><p class="sub">Escolha uma empresa e veja o que eu fiz nela.</p><div class="bts"><button class="bt l" data-etapa="formacao">Formação</button><button class="bt l" data-etapa="hashord">Hashord</button></div>`,
        cls: "claro topo",
        anc: "marcos",
      },
      {
        nome: "Perguntas",
        p: [0.57, 1.0, 0.95],
        m: [0.57, 1.43, 0.88],
        v: 46,
        r: [0, 0, 0.17],
        cls: "term",
        html: `<h2 class="so">Perguntas para o Raphael</h2><div class="so" id="lerpg">${PERGUNTAS.map((x, i) => `<button data-perg="${i}">${x.q}</button>`).join("")}<p aria-live="polite" id="resp"></p></div><form id="fala"><input id="pergunta" class="fantasma" aria-label="Sua pergunta" maxlength="120" autocomplete="off" enterkeyhint="send"></form><div class="convite"><h2>Pergunte, e a sala responde</h2><div class="lista">${lista()}</div></div>`,
      },
      {
        p: [-0.35, 0.42, 1.5],
        m: [0.12, 1.32, 0.76],
        v: 48,
        nome: "Contato",
        px: ["notebook", "pasta"],
        html: `<h2>Vamos conversar?</h2><p class="sub">Deixe um recado no caderno. Ele chega no meu e-mail.</p><div class="bts"><button class="bt" data-mexe="pasta">Abrir o caderno</button><button class="bt l" data-cv>Ver meu currículo</button><a class="bt l" href="${LI}" target="_blank" rel="noopener">LinkedIn</a></div>`,
      },
    ],
  },
  codigo: {
    luz: "noite",
    paradas: [
      {
        nome: "Objetos",
        p: [-0.95, -2.35, 1.6],
        m: [0.9, 1.2, 0.95],
        v: 52,
        cls: "topo",
        html: `<h2>Cada objeto é código</h2><p class="sub">Escolha qualquer coisa na sala e veja o trecho que a criou.</p>`,
      },
      {
        nome: "Terminal",
        p: [0.57, 1.0, 0.95],
        m: [0.57, 1.43, 0.88],
        v: 46,
        r: [0, 0, 0.17],
        cls: "term",
        html: `<h2 class="so">Terminal</h2><form id="cmd"><input id="linha" class="fantasma" aria-label="Comando do terminal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></form><div class="chips"><button data-cmd="ajuda">ajuda</button><button data-cmd="projetos">projetos</button><button data-cmd="luz jogo">luz jogo</button><button data-cmd="bola">bola</button><button data-cmd="contato">contato</button></div>`,
      },
      {
        nome: "Luz",
        px: ["luminaria"],
        p: [-1.6, -3.1, 1.6],
        m: [0.3, 1.4, 1.2],
        v: 52,
        html: `<h2>Três luzes gravadas</h2><p class="sub">Calculei a luz antes, no Blender. Aqui o navegador só mistura as três. A luminária também funciona.</p><div class="hora"><input type="range" id="hora" min="0" max="2" step="0.01" value="1" aria-label="Hora do dia"><div><button data-luz="0">Dia</button><button data-luz="1">Noite</button><button data-luz="2">Jogo</button></div></div>`,
      },
      {
        nome: "Peças",
        px: ["bola", "cadeira"],
        p: [-1.5, -2.2, 1.6],
        m: [0.6, 1.4, 1.2],
        v: 52,
        html: `<h2>Peça por peça</h2><p class="sub">Arraste para separar a sala e juntar de novo.</p><input type="range" id="exp" min="0" max="1" step="0.01" value="1" aria-label="Separar as peças">`,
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
        px: ["bola", "cadeira"],
        html: `<h1>Hoje tem jogo.</h1><p class="sub">E três projetos meus que nasceram por causa dele.</p>`,
      },
      {
        forma: "estadio",
        ...palco([-0.35, -2.75, 2.05], [0.1, -0.5, 1.0], [0.95, 0.32, 1.1]),
        nome: "Camp Nou",
        html: `<h2>Camp Nou 3D</h2><p class="sub">Cada ponto saiu do modelo que eu construí. Arraste para girar.</p>${telaReal("campnou", "https://campnou.devblaugrana.com", "Entrar no estádio")}`,
      },
      {
        forma: "tabela",
        ...palco([-0.1, -2.75, 1.7], [-0.02, -0.5, 1.12], [0.75, 0.32, 1.0]),
        nome: "Barça API",
        anc: "liga",
        html: `<h2>Barça API</h2><p class="sub" id="liga">Cada ficha é um ponto na La Liga, lido agora da minha API.</p>${telaReal("api", "https://api.fc-barcelona.app", "Usar a API")}`,
      },
      {
        forma: "ano",
        ...palco([-0.05, -3.4, 1.55], [-0.02, -0.5, 1.47], [0.7, 0.32, 1.0]),
        nome: "Match Moment",
        html: `<h2>Qual final veio antes?</h2><p class="sub" id="quiz">Toque nas cartas em ordem, da mais antiga à mais nova.</p>${telaReal("momento", "https://match-moment.com", "Jogar o Match Moment")}`,
      },
    ],
  },
};
const CASOS = {
  estadio: {
    img: "campnou",
    nome: "Camp Nou 3D",
    curto: "Camp Nou",
    numero: "28 a 53",
    legenda: "quadros por segundo num celular de entrada. Antes, eram 5.",
    problema: "O estádio inteiro no navegador travava em celular simples.",
    decisao:
      "Medi o tempo por partes, aliviei a geometria e deixei a página escolher a qualidade em cada aparelho.",
    link: "https://campnou.devblaugrana.com",
  },
  terminal: {
    img: "ibirite",
    nome: "Terminal Ibirité",
    curto: "Terminal",
    numero: "No ar",
    legenda: "com público e receita própria.",
    problema:
      "Reunir os horários de ônibus do terminal da minha cidade num lugar só.",
    decisao:
      "Um site em Next.js que eu mantenho sozinho, da grade de horários à operação.",
    link: "https://www.terminal-ibirite.com",
  },
  ito: {
    img: "ito",
    nome: "Ito",
    numero: "5 idiomas",
    legenda: "num jogo de cartas cooperativo para até 16 pessoas.",
    problema: "Jogar a distância com todo mundo vendo a mesma mesa na hora.",
    decisao:
      "Partidas em tempo real por WebSocket e sem cadastro: quem recebe o link já entra na sala.",
    link: "https://www.playito.io/pt-BR",
  },
  tatica: {
    img: "buildup",
    nome: "Buildup Football",
    curto: "Buildup",
    numero: "3 níveis",
    legenda: "de adversário num jogo de futebol por turnos.",
    problema: "Fazer a tática decidir a partida, sem depender de sorte.",
    decisao:
      "Separei as regras da tela e pus robôs para jogar entre si, o que ajuda a calibrar o equilíbrio.",
    link: "https://www.buildupfootball.com",
  },
  torcida: {
    img: "torcida",
    nome: "Torcida Fut Gibi",
    curto: "Torcida",
    numero: "Ao vivo",
    legenda: "cada torcedor ocupa uma cadeira no estádio do seu time.",
    problema: "Juntar muita gente no mesmo estádio 3D, dentro do navegador.",
    decisao:
      "Cena em three.js e um servidor de tempo real que mantém todo mundo sincronizado.",
    link: "https://www.futgibi.com",
  },
  radar: {
    img: "multado",
    nome: "Fui Multado",
    numero: "Desde 2021",
    legenda: "no ar, e refeito do zero em outubro de 2026.",
    problema: "Passar no radar e não saber se vem multa.",
    decisao:
      "Uma frase para completar. A página aplica a tolerância da lei e responde na hora, com valor e pontos.",
    link: "https://fuimultado.onapp.tech",
  },
  momento: {
    img: "momento",
    nome: "Match Moment",
    numero: "Conceito A",
    legenda: "como projeto aplicado da minha pós em Arquitetura de Software.",
    problema:
      "Transformar a história do futebol num jogo rápido de ordenar partidas.",
    decisao:
      "As partidas ficam em arquivos e passam por revisão antes de entrar. O jogo roda sem banco, que só guarda o ranking.",
    link: "https://www.match-moment.com",
  },
  nexus: {
    nome: "Nexus",
    numero: "Um lugar só",
    legenda: "para tudo que eu mantenho: painel, linha de comando e MCP.",
    problema:
      "Tocar vários projetos sozinho e dar à IA o contexto certo em cada um.",
    decisao:
      "Um núcleo com três entradas. Os agentes consultam o que já foi decidido e registram o que descobrem.",
  },
};
const ANCORAS = {
  escolha: [
    ["pasta", "trabalho"],
    ["notebook", "codigo"],
    ["bola", "futebol"],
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
// a sala é quase todo o peso: conta pelos bytes dela, e não pelo número de arquivos
let carga = null,
  parte = 0,
  sala3d = 0;
const ger = new THREE.LoadingManager();
ger.onProgress = (_, a, b) => {
  parte = a / b;
  carga?.progresso(parte * 0.35 + sala3d * 0.65);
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
    ["casca", "moveis", "armario", "objetos"].map((g) => [
      g,
      ORDEM.map((e) => tex(`luz-${e}-${g}${suf}.webp`, true)),
    ]),
  );
const vistas = ORDEM.map((e) => tex(`vista-${e}.webp`));
sala.add(criarVista(vistas));
janela.faixas.value = +leve;
carga = criarCarga({
  tipo: VAR.carga,
  el: $("#carga"),
  r,
  leve,
  calmo,
  base,
  noite: vistas[1],
  direto: location.hash.length > 1,
});
ORDEM.forEach((e) =>
  new HDRLoader(ger).load(base + `reflexo-${e}.hdr`, (t) => {
    t.mapping = THREE.EquirectangularReflectionMapping;
    ambientes[e] = pm.fromEquirectangular(t).texture;
    t.dispose();
  }),
);

const telaC = document.createElement("canvas");
telaC.width = 1152;
telaC.height = 762;
const telaT = new THREE.CanvasTexture(telaC);
telaT.colorSpace = THREE.SRGBColorSpace;
telaT.anisotropy = 8;
const term = criarTerminal({
  leve,
  canvas: telaC,
  textura: telaT,
  mandar(que, v) {
    if (que === "luz") luzDe(v);
    else if (que === "bola") mexer.chutar(camera);
    else if (que === "cadeira") mexer.girar();
    else if (que === "lampada") return mexer.acender();
    else if (que === "contato") agir("pasta");
    else if (que === "abrir") window.open(v, "_blank", "noopener");
  },
});
// o mesmo notebook, outra conversa: na visita Trabalho ele responde perguntas
const ent = criarEntrevista({
  canvas: telaC,
  textura: telaT,
  leve,
  mandar: (q) => (q === "caderno" ? agir("pasta") : ir(q)),
});
const conversa = criarConversa({
  canvas: telaC,
  textura: telaT,
  leve,
  mandar: (q) => (q === "caderno" ? agir("pasta") : ir(q)),
  focar: () => $("#pergunta").focus({ preventScroll: true }),
});
const cartas = criarCartas({ sala, leve });
const faixas = criarFaixas($("#faixas"), {
  leve,
  projetar: (x, y) => projetar(C2.set(x, y, -3.04)),
});
const curriculo = criarCurriculo($("#cv"), {
  correio: CORREIO,
  linkedin: LI,
  github: GH,
  calmo,
});
let mexer = null,
  caderno = null;
// giram em torno do próprio centro, e não da origem do Blender
const PIVO = ["bola", "cadeira", "planta", "estadio", "terminal"],
  centro = {};

new GLTFLoader(ger)
  .setDRACOLoader(new DRACOLoader(ger).setDecoderPath(base + "draco/"))
  .load(
    base + "estudio.glb",
    (g) => {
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
        const cx = new THREE.Box3().setFromObject(o),
          c = cx.getCenter(new THREE.Vector3());
        centro[o.name] = c.clone();
        if (PIVO.includes(o.name)) {
          const g = new THREE.Group();
          g.position.copy(c);
          if (o.name !== "bola") g.position.y = cx.min.y;
          sala.add(g);
          g.updateMatrixWorld();
          g.attach(o);
          g.userData = o.userData;
          obj[o.name] = g;
          inicial[o.name] = g.position.clone();
        }
      }
      // a parada do terminal olha a tela de frente, onde quer que o Blender a tenha posto
      const nt = new THREE.Vector3(),
        na = obj.tela.geometry.attributes.normal;
      nt.fromBufferAttribute(na, 0).transformDirection(obj.tela.matrixWorld);
      const ct = centro.tela.clone(),
        pt = ct.clone().addScaledVector(nt, 0.42),
        par = VISITAS.codigo.paradas[1];
      ct.y -= 0.025;
      par.m = [ct.x, -ct.z, ct.y];
      par.p = [pt.x, -pt.z, pt.y];
      const pg = VISITAS.trabalho.paradas.find((x) => x.nome === "Perguntas");
      pg.m = par.m;
      pg.p = par.p;
      pg.perto = { p: par.p, m: par.m, v: pg.v, r: pg.r };
      enquadrarPerguntas();
      // no celular a estante fica noutro ponto da parede, com a luz gravada para lá
      obj.armario.position.z -= parede.desvio;
      inicial.armario.z -= parede.desvio;
      centro.armario.z -= parede.desvio;
      sala.updateMatrixWorld(true);
      entregarCasca({ malha: obj.armario, mapas: grupos.armario });
      caderno = criarCaderno({ sala, obj });
      for (const t of teclas) sala.add(t);
      mexer = criarMexer({ sala, obj, inicial, leve });
    },
    (e) => {
      sala3d = e.total ? e.loaded / e.total : 0;
      carga?.progresso(parte * 0.35 + sala3d * 0.65);
    },
  );

// a tecla acende no notebook quando a pessoa digita: é o que mostra que o teclado dela já está ligado nele
const teclas = [
  "1234567890-= ",
  "qwertyuiop[]",
  "asdfghjkl;'",
  "zxcvbnm,./",
].flatMap((l, lin) =>
  [...l].map((ch, col) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.02, 0.02).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: "#8fbcff",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    m.position.set(0.426 + col * 0.024, 0.7805, -1.382 + lin * 0.024);
    m.visible = false;
    m.name = ch;
    return m;
  }),
);
function acenderTecla(ch) {
  const c = ch
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const t = teclas.find((x) => x.name === c);
  if (t) t.material.opacity = 0.95;
}

// ---------- visitas ----------
const alvoP = new THREE.Vector3(0, 1, 0),
  mPeso = peso.value;
let visita = "",
  futebol = null,
  prog = 0,
  moveu = false,
  tVisita = 0;
const inspec = { explode: 0 };
const olhar3 = { x: 0, y: 0, sx: 0, sy: 0 };
const cam = { p: V(0.1, 0.75, 1.25), m: V(0.3, 4, 1.45), v: 40 },
  ptr = new THREE.Vector2(),
  ptrS = new THREE.Vector2();
const secoes = () => $$("#rolo section");
const slug = (x) =>
  x
    .normalize("NFD")
    .replace(/[^\w ]/g, "")
    .toLowerCase()
    .replaceAll(" ", "-");
const TITULOS = {
  trabalho: "Meu trabalho",
  codigo: "Por trás do código",
  futebol: "Futebol",
};
const ANTIGOS = { recrutador: "trabalho", dev: "codigo" }; // links já enviados
let idx = 0,
  salto = 1;

const RODADA = Object.keys(MUNDOS),
  seguinte = () => RODADA[(RODADA.indexOf(visita) + 1) % RODADA.length];
function abrirJanela() {
  fecharCaso();
  zoom = "janela";
  olhar3.x = olhar3.y = 0;
  document.body.dataset.zoom = zoom;
  faixas.abrir(visita);
}
// nos objetos, a câmera mergulha na peça antes de a visita trocar
let mergulho = null;
const PECA = { trabalho: "pasta", codigo: "notebook", futebol: "bola" };
function trocar(rota) {
  if (rota === visita) return fecharCaso();
  const troca = VISITAS[rota] && visita !== "entrada" && !calmo;
  if (troca && VAR.troca === "objetos") {
    if (mergulho) return;
    fecharCaso();
    mergulho = PECA[rota];
    return setTimeout(() => {
      mergulho = null;
      ir(rota);
    }, 750);
  }
  if (troca && VAR.troca === "interruptor") penumbra.value = 0.02; // apaga, e a luz nova acende
  ir(rota);
}
const naSala = () => visita === "trabalho" && VAR.perguntas === "sala";
// cada versão das perguntas olha a mesa de um jeito
function enquadrarPerguntas() {
  const pg = VISITAS.trabalho.paradas.find((x) => x.nome === "Perguntas");
  Object.assign(
    pg,
    {
      cartas: leve
        ? { p: [0.6, 0.35, 1.5], m: [0.6, 0.98, 0.7], v: 34, r: [0, 0, 0] }
        : { p: [0.6, 0.12, 1.42], m: [0.6, 0.95, 0.78], v: 44, r: [0, 0, 0] },
      sala: { p: [-1.5, -3.1, 1.6], m: [-1.3, 1.2, 1.15], v: 54, r: [0, 0] },
    }[VAR.perguntas] ?? pg.perto,
  );
}

function passo(d) {
  if (visita === "entrada") return;
  if (zoom) return fecharCaso();
  const n = VISITAS[visita].paradas.length;
  if (idx + d >= n && VAR.troca === "janela") abrirJanela();
  else if (idx + d >= n && VAR.troca !== "hoje") trocar(seguinte());
  else if (idx + d < 0 || idx + d >= n) ir("entrada");
  else chegar(idx + d);
}
function barra() {
  const ps = VISITAS[visita].paradas,
    fim = idx === ps.length - 1,
    outra =
      { janela: "Trocar de visita", hoje: "Outra visita" }[VAR.troca] ??
      `Ir para ${MUNDOS[seguinte()][0]}`;
  $("#barra").hidden = $("nav").hidden = visita === "entrada";
  $("#passos").innerHTML = ps
    .map(
      (x, i) =>
        `<li style="--p:${ps.length > 1 ? i / (ps.length - 1) : 0}"><button data-parada="${i}" ${i === idx ? 'aria-current="step"' : ""}><i></i><span>${x.nome}</span></button></li>`,
    )
    .join("");
  $("#onde").textContent = ps[idx].nome;
  $("#volta").setAttribute("aria-label", idx ? "Voltar" : "Início");
  $("#segue").setAttribute(
    "aria-label",
    fim ? outra : `Próximo: ${ps[idx + 1].nome}`,
  );
  $("#segue span").textContent = fim ? outra : ps[idx + 1].nome;
}
function marcarVisita() {
  const at = $("nav [aria-current]");
  if (at)
    $("nav").style.cssText = `--x:${at.offsetLeft}px;--w:${at.offsetWidth}px`;
}
document.fonts?.ready.then(marcarVisita);
addEventListener("resize", marcarVisita);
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
  if ($("#hora")) $("#hora").value = e;
  $$("[data-luz]").forEach((b) =>
    b.setAttribute("aria-pressed", String(+b.dataset.luz === e)),
  );
}
// cada parada começa sempre do mesmo jeito, não importa de onde a pessoa veio
function aoChegar() {
  fecharCaso();
  barra();
  marcarVisita();
  montarPontos();
  olhar3.x = olhar3.y = 0;
  mexer?.guardar();
  mexer?.acender(true);
  const nome = VISITAS[visita].paradas[idx].nome;
  luzDe(ORDEM.indexOf(VISITAS[visita].luz));
  inspec.explode = nome === "Peças" ? 1 : 0;
  document.body.dataset.parada = slug(nome);
  const pergunta = visita === "trabalho",
    fala = pergunta && VAR.perguntas === "conversa",
    naMesa = pergunta && nome === "Perguntas" && VAR.perguntas === "cartas";
  document.body.dataset.perguntas = VAR.perguntas;
  if (!pergunta || fala) ent.ligar(false);
  if (!fala) conversa.ligar(false);
  term.ligar(!pergunta);
  if (fala) {
    conversa.ligar(true);
    conversa.voltar();
  } else if (pergunta) {
    ent.ligar(true);
    ent.voltar();
  }
  if (naMesa) {
    ent.ligar(false);
    telaNomes(telaC, telaT, ["Escolha", "uma carta."], 1);
  }
  cartas.ligar(naMesa);
  if (fala && nome === "Perguntas" && fino)
    setTimeout(() => $("#pergunta")?.focus({ preventScroll: true }), 900);
  else if (document.activeElement?.id === "pergunta")
    document.activeElement.blur();
  futebol?.formar(VISITAS[visita].paradas[idx].forma ?? "longe");
  if (nome === "Match Moment")
    $("#quiz").textContent =
      "Toque nas cartas em ordem, da mais antiga à mais nova.";
  term.ativar(nome === "Terminal");
  if (nome === "Terminal" && matchMedia("(pointer:fine)").matches)
    setTimeout(() => $("#linha")?.focus({ preventScroll: true }), 900);
  else if (document.activeElement?.id === "linha")
    document.activeElement.blur();
  if ($("#exp")) $("#exp").value = 1;
  malha(nome === "Malha");
  if ($("#mal")) $("#mal").textContent = "Ver a sala pronta";
  $("#insp").hidden = nome !== "Objetos";
  $("#caixa").hidden = true;
  preso = null;
  if (nome === "Objetos") {
    sob = "bola";
    dentroCanvas = true;
    moveu = false;
    $("#insp").innerHTML = `<h3>Objeto</h3><div class="q"></div>`;
    mostrar(sob);
  }
}

// o título sobe palavra por palavra
const quebrar = (h) =>
  h.replace(/<(h[12])>(.*?)<\/\1>/, (_, t, x) => {
    const p = x
      .split(" ")
      .map((w, i) => `<span class="pal"><i style="--n:${i}">${w}</i></span>`);
    return `<${t}>${p.join(" ")}</${t}>`;
  });
function ir(rota, empurra = true) {
  const [bruta, onde] = rota.split("/"),
    pedida = ANTIGOS[bruta] ?? bruta,
    nome = VISITAS[pedida] ? pedida : "entrada";
  const cfg = VISITAS[nome],
    i = Math.max(
      0,
      cfg.paradas.findIndex((x) => slug(x.nome) === onde),
    );
  if (nome === visita) return chegar(i);
  visita = nome;
  tVisita = T;
  document.body.dataset.visita = nome;
  $("#rolo").innerHTML = cfg.paradas
    .map((s) => `<section class="${s.cls ?? ""}">${quebrar(s.html)}</section>`)
    .join("");
  idx = prog = i;
  $$("nav button").forEach((b) =>
    b.toggleAttribute("aria-current", b.dataset.ir === nome),
  );
  if (nome === "codigo") {
    $("#hora").oninput = (e) => {
      const h = +e.target.value;
      alvoP.set(Math.max(0, 1 - h), 1 - Math.abs(h - 1), Math.max(0, h - 1));
    };
    const linha = $("#linha");
    linha.oninput = (e) => {
      if (e.data) acenderTecla(e.data.at(-1));
      term.digitar(linha.value);
    };
    linha.onkeydown = (e) => {
      const d = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!d) return;
      e.preventDefault();
      linha.value = term.historico(d);
      term.digitar(linha.value);
    };
    $("#cmd").onsubmit = (e) => {
      e.preventDefault();
      term.rodar(linha.value);
      linha.value = "";
    };
    $("#exp").oninput = (e) => {
      inspec.explode = +e.target.value;
    };
    $("#mal").onclick = (e) => {
      const liga = !sala.overrideMaterial;
      malha(liga);
      e.target.textContent = liga ? "Ver a sala pronta" : "Ver os triângulos";
    };
  }
  if (nome === "trabalho") {
    const campo = $("#pergunta");
    campo.oninput = () => conversa.digitar(campo.value);
    $("#fala").onsubmit = (e) => {
      e.preventDefault();
      $("#resp").textContent = conversa.perguntar(campo.value) ?? "";
      campo.value = "";
    };
  }
  if (nome === "futebol" && !futebol)
    futebol = criarFutebol({ sala, leve, base, aoTerTabela: mostrarLiga });
  document.title =
    (TITULOS[nome] ? `${TITULOS[nome]}, ` : "") + "Raphael de Oliveira Moura";
  aoChegar();
  if (empurra)
    history.pushState(
      {},
      "",
      nome === "entrada"
        ? "#"
        : `#${nome}${i ? `/${slug(cfg.paradas[i].nome)}` : ""}`,
    );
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
  toque =
    zoom || e.target.closest("aside,input,footer,.chips") ? null : e.touches[0];
});
addEventListener("touchend", (e) => {
  if (!toque) return;
  const f = e.changedTouches[0],
    x = toque.clientX - f.clientX,
    y = toque.clientY - f.clientY,
    d = Math.abs(x) > Math.abs(y) ? 0 : y;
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
  } else if (d.ir) trocar(d.ir);
  else if (b.id === "abrejanela")
    (zoom === "janela" ? fecharCaso : abrirJanela)();
  else if ("cv" in d) abrirCurriculo();
  else if (d.parada) chegar(+d.parada);
  else if (d.luz) luzDe(+d.luz);
  else if (d.caso) abrirCaso(d.caso);
  else if (d.etapa) abrirEtapa(d.etapa, +(d.cargo ?? 0));
  else if (d.aba) {
    b.focus();
    abrirEtapa(zoom, +d.aba);
  } else if (d.cmd) term.rodar(d.cmd);
  else if (d.perg) responder(+d.perg);
  else if (d.carta) sugerir(+d.carta);
  else if (b.id === "envia") enviarCarta();
  else if (b.id === "copia") copiar(b);
  else if (d.mexe) agir(d.mexe);
  else if (b.id === "volta") passo(-1);
  else if (b.id === "segue") passo(1);
  else if (b.matches(".x")) fecharCaso();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") return fecharCaso();
  const lado = { ArrowRight: 1, ArrowLeft: -1 }[e.key],
    etapas = Object.keys(EMPRESAS);
  if (lado && EMPRESAS[zoom] && e.target.matches("[role=tab]"))
    return abrirEtapa(zoom, 1 - cargoAberto);
  if (lado && EMPRESAS[zoom]) {
    const outra = etapas[etapas.indexOf(zoom) + lado];
    if (outra) abrirEtapa(outra);
    return;
  }
  if (
    document.body.dataset.parada === "terminal" &&
    e.target.id !== "linha" &&
    e.key.length === 1 &&
    !e.ctrlKey &&
    !e.metaKey
  )
    return $("#linha").focus({ preventScroll: true }); // a letra já cai no notebook
  if (e.target.matches("#cv *, #variacoes *")) return;
  if (
    document.body.dataset.parada === "perguntas" &&
    VAR.perguntas === "conversa"
  ) {
    if (
      e.target.id !== "pergunta" &&
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey
    )
      $("#pergunta").focus({ preventScroll: true });
  } else if (
    document.body.dataset.parada === "perguntas" &&
    PERGUNTAS[+e.key - 1]
  )
    return responder(+e.key - 1);
  if (e.target.matches("input,textarea") || e.ctrlKey || e.metaKey || e.altKey)
    return;
  const d = {
    ArrowRight: 1,
    ArrowDown: 1,
    PageDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
    PageUp: -1,
  }[e.key];
  if (!d || visita === "entrada" || zoom) return;
  e.preventDefault();
  passo(d);
});

let zoom = null;
const SETA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
function abrirCaso(k) {
  const c = CASOS[k],
    ks = Object.keys(parede.itens),
    prox = ks[(ks.indexOf(k) + 1) % ks.length];
  zoom = k;
  $("#caso").innerHTML =
    `${c.img ? `<img src="telas/${c.img}.webp" alt="Tela do ${c.nome}" width="640" height="400">` : ""}<button class="x" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h3>${c.nome}</h3><p class="num">${c.numero}</p><p class="leg">${c.legenda}</p><dl><dt>Problema</dt><dd>${c.problema}</dd><dt>Decisão</dt><dd>${c.decisao}</dd></dl><div class="bts">${c.link ? `<a class="bt" href="${c.link}" target="_blank" rel="noopener">Ver no ar</a>` : ""}<button class="bt l" data-caso="${prox}">${CASOS[prox].nome} ${SETA}</button></div>`;
  $("#caso").hidden = false;
}
let entregarCasca;
const casca = new Promise((ok) => (entregarCasca = ok));
const parede = criarParede({ sala, base, leve, casca });
let cargoAberto = 0;
async function arrumarEstante() {
  const maquetes = await parede.maquetes;
  for (const [n, g] of Object.entries(maquetes)) {
    if (obj[n]) continue;
    obj[n] = g;
    inicial[n] = new THREE.Vector3();
    sala.add(g);
  }
  // maquete fina tem vão, e o toque passaria por ele: cada uma leva uma caixa invisível em volta
  for (const n of Object.keys(CASOS)) {
    if (obj[n].userData.toque) continue;
    obj[n].userData.toque = true;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.3, 0.56).translate(0, 0.15, 0),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    m.userData.dono = n;
    obj[n].add(m);
  }
  for (const [n, [px, py, pz]] of Object.entries(parede.itens)) {
    inicial[n].set(-3.985 + pz, py, -px);
    obj[n].position.copy(inicial[n]);
    centro[n] = inicial[n].clone().setY(py + 0.1);
    // o nome fica na borda da prateleira, embaixo da maquete
    const { pos } = ancs.find((k) => k.dono === n);
    pos.copy(inicial[n]);
    pos.y -= 0.03;
    pos.x = -3.46;
  }
}
const SOBE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`;
const SETA_VOLTA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>`;
const FECHAR = `<button class="x" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
function abrirEtapa(k, cargo = 0) {
  const c = EMPRESAS[k],
    x = EXTRAS[k],
    ks = Object.keys(EMPRESAS),
    vizinha = (d) => {
      const v = ks[ks.indexOf(k) + d];
      return v
        ? `<button class="bt l" data-etapa="${v}">${d < 0 ? "" : `${EMPRESAS[v].curto} ${SETA}`}${d < 0 ? `${SETA_VOLTA} ${EMPRESAS[v].curto}` : ""}</button>`
        : "";
    },
    topo = (onde, titulo, quando) =>
      `${FECHAR}<h3>${onde}</h3><p class="num cargo">${titulo}</p>${quando ? `<p class="leg">${quando}</p>` : ""}`;
  let html;
  if (x) html = topo(x.onde, x.cargo, x.quando) + x.corpo;
  else {
    const g = c.cargos[cargo],
      tec = c.tec ? [["Tecnologias", c.tec]] : [];
    html = `${topo(c.nome, c.titulo, c.quando)}<div class="abas" role="tablist">${c.cargos
      .map(
        (q, i) =>
          `<button role="tab" data-aba="${i}" aria-selected="${i === cargo}">${q.nome}</button>`,
      )
      .join(
        "",
      )}</div><p class="leg">${g.quando}</p>${g.promo ? `<p class="promo">${SOBE}${g.promo}</p>` : ""}${LISTA([...g.itens, ...tec])}`;
    html += `<div class="bts fixo">${vizinha(-1)}${vizinha(1)}</div>`;
  }
  const naAba = document.activeElement?.matches("[role=tab]");
  zoom = k;
  cargoAberto = cargo;
  olhar3.x = olhar3.y = 0;
  if (x) parede.fechar();
  else parede.abrir(k, cargo);
  $("#caso").innerHTML = html;
  if (naAba) $("#caso [aria-selected=true]")?.focus();
  $("#caso").hidden = false;
  $("#caso").scrollTop = 0;
}
function fecharCaso() {
  if (zoom === "pasta") {
    caderno.fechar();
    $("#papel").blur();
    $("#carta").hidden = true;
  }
  zoom = null;
  $("#caso").hidden = true;
  parede.fechar();
  faixas.fechar();
  curriculo.fechar();
  cartas.voltar();
  delete document.body.dataset.zoom;
}
function abrirCurriculo() {
  fecharCaso();
  zoom = "curriculo";
  document.body.dataset.zoom = zoom;
  curriculo.abrir(VAR.curriculo);
}

// ---------- o caderno: escrever, dobrar e mandar ----------
const CARTAS = [
  ["Tenho uma vaga", "Tenho uma vaga que pode combinar com você. ", "Uma vaga"],
  [
    "Tenho um projeto",
    "Tenho um projeto e queria conversar sobre ele. ",
    "Um projeto",
  ],
  ["Só um oi", "Passei pelo seu site e quis dar um oi. ", "Um oi"],
];
let assunto = "Vim pelo seu site",
  maquina = 0;
function abrirCarta() {
  if (!caderno) return;
  apontado = null;
  zoom = "pasta";
  assunto = "Vim pelo seu site";
  $("#papel").value = "";
  $("#carta").innerHTML =
    `<button class="x" aria-label="Fechar o caderno"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="chips">${CARTAS.map((c, i) => `<button data-carta="${i}">${c[0]}</button>`).join("")}</div><button class="bt" id="envia" disabled>Enviar ${SETA}</button>`;
  $("#carta").hidden = false;
  caderno.escrever("");
  caderno.abrir();
  if (fino) $("#papel").focus({ preventScroll: true });
}
function anotar() {
  const t = $("#papel").value;
  caderno.escrever(t);
  if ($("#envia")) $("#envia").disabled = !t.trim();
}
function sugerir(i) {
  clearInterval(maquina);
  assunto = CARTAS[i][2];
  const papel = $("#papel"),
    t = CARTAS[i][1];
  let n = 0;
  papel.value = "";
  papel.focus({ preventScroll: true });
  maquina = setInterval(() => {
    papel.value = t.slice(0, ++n);
    anotar();
    if (n >= t.length) clearInterval(maquina);
  }, 24);
}
function enviarCarta() {
  const papel = $("#papel");
  clearInterval(maquina);
  if (!papel.value.trim() || caderno.voando()) return;
  const link = `mailto:${CORREIO}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(`Oi, Raphael.\n\n${papel.value.trim()}\n`)}`;
  papel.blur();
  $("#carta").classList.add("foi");
  caderno.enviar(() => {
    if (zoom !== "pasta") return;
    $("#carta").classList.remove("foi");
    $("#carta").innerHTML =
      `<p>Não abriu o seu e-mail?</p><div class="bts"><a class="bt" href="${link}">Tentar de novo</a><button class="bt l" id="copia">Copiar meu endereço</button></div><button class="x" aria-label="Fechar o caderno"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    location.href = link;
  });
}
async function copiar(b) {
  try {
    await navigator.clipboard.writeText(CORREIO);
    b.textContent = "Copiado";
  } catch {
    b.textContent = CORREIO; // sem permissão de copiar, mostra o endereço
  }
}
$("#papel").maxLength = LIMITE;
$("#papel").oninput = () => {
  clearInterval(maquina);
  anotar();
};
function responder(i) {
  if (naSala()) return mostrarNaSala(i);
  if (VAR.perguntas === "conversa") conversa.abrir(i);
  else if (VAR.perguntas === "cartas") cartas.abrir(i);
  else ent.abrir(i);
  $("#resp").textContent = PERGUNTAS[i].r;
}

function mostrarNaSala(i) {
  const [tipo, qual] = LUGAR[i].split(":");
  if (tipo === "caderno") return agir("pasta");
  parede.fechar();
  zoom = qual ?? "notebook";
  olhar3.x = olhar3.y = 0;
  if (tipo === "cracha") {
    cargoAberto = 0;
    parede.abrir(qual, 0);
  }
  if (tipo === "tela") {
    ent.ligar(false);
    telaNomes(telaC, telaT);
  }
  $("#caso").innerHTML = resposta(i, FECHAR);
  $("#caso").hidden = false;
  $("#caso").scrollTop = 0;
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
for (const [k, c] of Object.entries(CASOS))
  nova(
    "projetos",
    [0, 0, 0],
    `<button data-caso="${k}" aria-label="${c.nome}">${(leve && c.curto) || c.nome}</button>`,
    "",
    k,
  );
for (const [k, e] of Object.entries(EMPRESAS)) {
  const [a, b] = [e.marcos[0].p, e.marcos.at(-1).p];
  nova(
    "marcos",
    [a[0], (a[1] + b[1]) / 2, b[2]],
    `<button data-etapa="${k}"><b>${e.curto}</b><span>${e.faixa}</span></button>`,
    "marco",
  );
  ancs.at(-1).etapa = k;
}
function mostrarLiga(times, jogo) {
  const p = $("#liga");
  if (!times) {
    if (p) p.textContent = "A API não respondeu agora. Tente daqui a pouco.";
    return;
  }
  times.forEach((t) =>
    nova("liga", t.pos, `<b>${t.pontos}</b>${t.time}`, "time"),
  );
  if (!p || !jogo) return;
  const quando = new Date(jogo.matchDate).toLocaleString("pt-BR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
  p.textContent += ` Próximo jogo: ${jogo.homeTeam} x ${jogo.awayTeam}, ${quando}.`;
}
let apontado = null;

// ---------- o que dá para mexer ----------
const MEXE = {
  bola: ["Chutar", () => mexer.chutar(camera)],
  cadeira: ["Girar", () => mexer.girar()],
  planta: ["Balançar", () => mexer.ventar()],
  luminaria: [
    () => (mexer.acesa() ? "Apagar" : "Acender"),
    () => mexer.acender(),
    () => alvoP.y > 0.5,
  ],
  notebook: [
    () => (visita === "trabalho" ? "Fazer uma pergunta" : "Abrir o terminal"),
    () => ir(visita === "trabalho" ? "trabalho/perguntas" : "codigo/terminal"),
  ],
  pasta: [
    "Escrever para mim",
    () => {
      ir("trabalho/contato");
      abrirCarta();
    },
  ],
};
const pode = (n) => MEXE[n] && (MEXE[n][2]?.() ?? true);
const rotulo = (n) =>
  typeof MEXE[n][0] === "function" ? MEXE[n][0]() : MEXE[n][0];
function agir(n) {
  if (pode(n)) MEXE[n][1]();
  $$(".ponto").forEach((b) => {
    b.querySelector("span").textContent = rotulo(b.dataset.mexe);
  });
}
let pontosVivos = [];
function montarPontos() {
  if (!mexer) return;
  const px = VISITAS[visita].paradas[idx].px ?? [];
  $("#pontos").innerHTML = px
    .map(
      (n) =>
        `<button class="ponto" data-mexe="${n}"><i></i><span>${rotulo(n)}</span></button>`,
    )
    .join("");
  pontosVivos = $$("#pontos .ponto");
}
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
  sala.children.forEach((x) => {
    if (x.isPoints) x.visible = !liga;
  });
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
  if (visita !== "codigo" || idx) return;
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
function donoSob() {
  raio.setFromCamera(ptr, camera);
  const n = raio.intersectObjects(Object.values(obj), true)[0]?.object.userData
    .dono;
  return n === "tela" ? "notebook" : n;
}
const pertoDaBola = () => {
  if (!mexer?.bola.solta) return false;
  const [x, y] = projetar(obj.bola.position);
  return (
    Math.hypot(
      ((ptr.x + 1) / 2) * innerWidth - x,
      ((1 - ptr.y) / 2) * innerHeight - y,
    ) < 80
  );
};
// o que existe debaixo do ponteiro, com o nome da ação e o que ela faz
function alvoAtual() {
  if (!mexer || !dentroCanvas || zoom) return null;
  const ps = VISITAS[visita].paradas[idx];
  if (ps.forma) {
    raio.setFromCamera(ptr, camera);
    const a = futebol.alvo(raio);
    if (!a) return null;
    return {
      dica: a.dica,
      faz() {
        const m = a.que === "carta" && futebol.escolher(a.carta);
        if (m) $("#quiz").textContent = m;
      },
    };
  }
  if (ps.nome === "Perguntas" && VAR.perguntas === "cartas") {
    raio.setFromCamera(ptr, camera);
    const i = cartas.alvo(raio);
    return i < 0
      ? { faz: () => cartas.voltar() }
      : {
          dica: "",
          faz: () => (cartas.aberta() === i ? cartas.voltar() : responder(i)),
        };
  }
  if (ps.nome === "Perguntas" && !naSala()) {
    raio.setFromCamera(ptr, camera);
    const uv = raio.intersectObject(obj.tela, true)[0]?.uv,
      faz = (VAR.perguntas === "conversa" ? conversa : ent).alvo(uv);
    return faz ? { faz } : null;
  }
  if (ps.nome === "Terminal")
    return {
      faz: () => $("#linha").focus({ preventScroll: true }),
    };
  if (["Objetos", "Malha"].includes(ps.nome)) return null;
  if (pertoDaBola())
    return { dica: "Mais um toque", faz: () => mexer.chutar(camera) };
  const n = donoSob(),
    e = visita === "entrada" && ANCORAS.escolha.find((x) => x[0] === n);
  if (e)
    return {
      n,
      dica: $(`[data-dono=${n}] b`).textContent,
      faz: () => ir(e[1]),
    };
  if (ps.anc === "projetos" && CASOS[n])
    return { n, dica: "Ver de perto", faz: () => abrirCaso(n) };
  if (ps.anc === "marcos") {
    const p = parede.alvo(raio);
    if (p)
      return {
        dica: `Ver ${EMPRESAS[p.k].nome}`,
        faz: () => abrirEtapa(p.k, p.cargo),
      };
  }
  return pode(n) ? { n, dica: rotulo(n), faz: () => agir(n) } : null;
}
function tocavel() {
  if (!olhar && !mexer.bola.solta) return;
  olhar = false;
  const a = arrasto?.andou ? null : alvoAtual();
  if (visita === "entrada" && dentroCanvas)
    apontado = ANCORAS.escolha.some((x) => x[0] === a?.n) ? a.n : null;
  else if (dentroCanvas) apontado = a?.n ?? null;
  document.body.style.cursor = arrasto?.andou ? "grabbing" : a ? "pointer" : "";
  const d = $("#dica");
  d.classList.toggle("on", !!a?.dica && fino);
  if (a?.dica) d.textContent = a.dica;
  d.style.transform = `translate(${((ptr.x + 1) / 2) * innerWidth + 18}px,${((1 - ptr.y) / 2) * innerHeight + 20}px)`;
  $$("[data-dono]").forEach((b) =>
    b.classList.toggle("aceso", b.dataset.dono === apontado),
  );
}
const fino = matchMedia("(hover:hover)").matches;

// arrastar olha em volta; de perto, gira a maquete ou o estádio
let arrasto = null;
addEventListener("pointerdown", (e) => {
  if (
    e.target.closest?.(
      "button,a,input,textarea,aside,header,footer,details,#carga",
    )
  )
    return;
  arrasto = {
    x: e.clientX,
    y: e.clientY,
    px: e.clientX,
    py: e.clientY,
    andou: false,
  };
});
addEventListener("pointermove", (e) => {
  if (!arrasto) return;
  const dx = e.clientX - arrasto.px,
    dy = e.clientY - arrasto.py;
  if (Math.hypot(e.clientX - arrasto.x, e.clientY - arrasto.y) > 7)
    arrasto.andou = true;
  if (!arrasto.andou) return;
  arrasto.px = e.clientX;
  arrasto.py = e.clientY;
  if (zoom === "pasta") return;
  if (zoom) {
    if (CASOS[zoom]) obj[zoom].rotation.y += dx * 0.01;
    else if (EMPRESAS[zoom]) parede.girar(dx * 0.012);
  } else if (VISITAS[visita].paradas[idx].forma === "estadio")
    futebol.girar(dx * 0.006);
  else {
    const k = 1.7 / innerWidth;
    olhar3.x = Math.max(-0.75, Math.min(0.75, olhar3.x + dx * k));
    if (e.pointerType === "mouse")
      olhar3.y = Math.max(-0.3, Math.min(0.3, olhar3.y + dy * k));
  }
});
let acabouArrasto = 0;
for (const ev of ["pointerup", "pointercancel"])
  addEventListener(ev, () => {
    if (arrasto?.andou) acabouArrasto = performance.now();
    arrasto = null;
    olhar = true;
  });
addEventListener("pointermove", (e) => {
  ptr.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  dentroCanvas = !e.target.closest?.(
    "aside,header,footer,button,a,input,details,#carga",
  );
  moveu = true;
  olhar = true;
  const c = e.target.closest?.("[data-dono]");
  if (visita === "entrada") apontado = c ? c.dataset.dono : null;
});
document.addEventListener("click", (e) => {
  if (e.target.closest("button,a,aside,header,footer,input,details,#carga"))
    return;
  if (performance.now() - acabouArrasto < 60) return;
  if (zoom === "pasta")
    return caderno.voando() || $("#papel").focus({ preventScroll: true });
  if (zoom === "curriculo") return;
  if (EMPRESAS[zoom] && $("#caso .abas")) {
    // tocar na peça aberta troca de cargo; tocar em outra vai até ela
    ptr.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    );
    raio.setFromCamera(ptr, camera);
    const p = parede.alvo(raio);
    if (p) {
      const mesma = p.k === zoom && p.cargo === cargoAberto;
      abrirEtapa(p.k, mesma ? 1 - cargoAberto : p.cargo);
      return;
    }
  }
  if (zoom) return fecharCaso();
  ptr.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  raio.setFromCamera(ptr, camera);
  dentroCanvas = true;
  if (visita === "codigo" && !idx) {
    moveu = true;
    const era = preso;
    preso = null;
    inspecionar();
    preso = sob && sob !== era ? sob : null;
  } else alvoAtual()?.faz();
});

// ---------- laço ----------
function tamanho() {
  r.setPixelRatio(Math.min(devicePixelRatio, leve ? 1.5 : 1.75));
  r.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
}
addEventListener("resize", tamanho);
tamanho();
const CIMA = new THREE.Vector3(0, 1, 0),
  giroY = new THREE.Quaternion();
const sv = (x) => x * x * (3 - 2 * x),
  A = new THREE.Vector3(),
  B = new THREE.Vector3(),
  C1 = new THREE.Vector3(),
  C2 = new THREE.Vector3();
let antes = performance.now(),
  T = 0;
const emPe = () => Math.max(0, Math.min(1, (1.25 - camera.aspect) / 0.75));

function quadro(agora) {
  const dt = Math.min(0.05, (agora - antes) / 1000) * (window.RITMO ?? 1); // RITMO: os testes param a cena
  antes = agora;
  T += dt;
  window.TEMPO = T; // os testes esperam pelo relógio da cena
  const ps = VISITAS[visita].paradas,
    n = ps.length;
  const falta = idx - prog,
    anda = dt * 0.95 * salto;
  prog =
    calmo || Math.abs(falta) <= anda ? idx : prog + Math.sign(falta) * anda;
  const i = Math.min(n - 1, Math.floor(prog)),
    j = Math.min(n - 1, i + 1),
    f = prog - i;
  const a = ps[i],
    b = ps[j],
    k = sv(Math.max(0, Math.min(1, (f - 0.12) / 0.76)));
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
  if (visita === "codigo") {
    A.z += inspec.explode * 1.7;
    A.y += inspec.explode * 0.3;
    C1.y += inspec.explode * 0.5;
  }
  if (zoom === "pasta") {
    // de cima, com a folha em pé na tela; no voo, o olhar acompanha o avião
    A.copy(FOLHA).add(
      leve ? C2.set(0.035, 0.66, 0.2) : C2.set(0.035, 0.5, 0.27),
    );
    C1.copy(FOLHA).add(C2.set(0, 0, leve ? 0.075 : 0.035));
    v = leve ? 36 : 42;
    if (caderno.voando()) {
      // a câmera desce para trás do avião e vai com ele até a janela
      const w = caderno.segue(),
        q = caderno.onde();
      A.lerp(C2.copy(FOLHA).add(B.set(-0.06, 0.42, 0.85)), w);
      C1.lerp(C2.copy(q).add(B.set(0, 0.02, 0)), w);
    }
  } else if (CASOS[zoom] && visita === "trabalho") {
    // dentro da estante, o olhar entra reto, por baixo da tábua de cima
    const [y, z, , coberto] = parede.itens[zoom] ?? [0, 0],
      sobe = coberto ? 0.2 : 0.52;
    A.copy(V(-2.45, y + (leve ? 0 : 0.18), z + sobe));
    C1.copy(V(-3.7, y + (leve ? 0 : 0.22), z + (leve ? -0.18 : 0.12)));
    v = 40;
  } else if (zoom === "janela") {
    A.set(0, 1.72, leve ? 1.7 : 1.35);
    C1.set(0, leve ? 1.55 : 1.62, -3);
    v = leve ? 42 : 54;
  } else if (zoom === "notebook") {
    const { p, m } = VISITAS.trabalho.paradas.find(
      (x) => x.nome === "Perguntas",
    ).perto;
    A.copy(V(...p));
    C1.copy(V(...m));
    // o painel fica à direita no computador e embaixo no celular
    C2.copy(A)
      .sub(C1)
      .multiplyScalar(leve ? 0.9 : 0.55);
    A.add(C2);
    if (leve) C1.y -= 0.16;
    else C1.x += 0.17;
    v = 46;
  } else if (zoom === "curriculo") {
    // o olhar baixa para o caderno enquanto a folha sobe dele
    A.copy(FOLHA).add(C2.set(0.1, 0.62, 0.5));
    C1.copy(FOLHA);
    v = 44;
  } else if (EMPRESAS[zoom]) {
    v = 44;
    parede.camera(zoom, camera.aspect, v + emPe() * 24, A, C1);
  }
  if (visita === "entrada" && leve) C1.y -= 0.42;
  if (visita === "entrada") {
    // passar por uma opção já mostra a sala daquela visita
    const e = ANCORAS.escolha.find((x) => x[0] === apontado);
    luzDe(ORDEM.indexOf(e ? VISITAS[e[1]].luz : "noite"));
    if (e) {
      C1.lerp(centro[e[0]], 0.3);
      A.lerp(centro[e[0]], 0.14);
      v -= 3;
    }
  }
  if (mergulho) {
    C1.copy(centro[mergulho]);
    A.sub(C1).setLength(0.42).add(C1);
    v = 40;
  }
  if (zoom === "janela")
    luzDe(faixas.sob() < 0 ? ORDEM.indexOf(VISITAS[visita].luz) : faixas.sob());
  janela.abre.value +=
    (+(zoom === "janela") - janela.abre.value) *
    (calmo ? 1 : 1 - Math.exp(-dt * 4));
  ["x", "y", "z"].forEach((c, i) => {
    const b = janela.brilho.value,
      q =
        zoom !== "janela" || faixas.sob() < 0
          ? 1
          : faixas.sob() === i
            ? 1.15
            : 0.35;
    b[c] += (q - b[c]) * (calmo ? 1 : 1 - Math.exp(-dt * 6));
  });
  v += Math.sin(Math.PI * k) * 5; // abre a lente no meio do caminho
  v += emPe() * 24;
  ptrS.lerp(ptr, 1 - Math.exp(-dt * 3));
  const chegando = T - tVisita;
  const sol = caderno.voando()
      ? 6
      : tVisita === 0 && chegando < 4
        ? 1.3
        : chegando < 2.2 || visita === "entrada" || zoom === "pasta"
          ? 2.4
          : 5,
    e = calmo ? 1 : 1 - Math.exp(-dt * sol);
  cam.p.lerp(A, e);
  cam.m.lerp(C1, e);
  cam.v += (v - cam.v) * e;
  camera.position.copy(cam.p);
  camera.position.x += ptrS.x * 0.1;
  camera.position.y += ptrS.y * 0.05;
  camera.fov = cam.v;
  camera.lookAt(cam.m);
  const eo = 1 - Math.exp(-dt * 8);
  olhar3.sx += (olhar3.x - olhar3.sx) * eo;
  olhar3.sy += (olhar3.y - olhar3.sy) * eo;
  camera.rotateX(olhar3.sy);
  camera.quaternion.premultiply(giroY.setFromAxisAngle(CIMA, olhar3.sx));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  mPeso.lerp(alvoP, calmo ? 1 : 1 - Math.exp(-dt * 2.4));
  const dom =
    ORDEM[
      [mPeso.x, mPeso.y, mPeso.z].indexOf(Math.max(mPeso.x, mPeso.y, mPeso.z))
    ];
  if (ambientes[dom] && sala.environment !== ambientes[dom])
    sala.environment = ambientes[dom];
  penumbra.value +=
    ((futebol?.ativa() ? 0.13 : 1) - penumbra.value) * (1 - Math.exp(-dt * 2));
  sala.environmentIntensity =
    0.95 *
    penumbra.value *
    Math.max(0.1, Math.max(mPeso.x, mPeso.y, mPeso.z) * 1.6 - 0.6);
  for (const nome in obj) {
    const o = obj[nome],
      z = inicial[nome];
    let y = 0;
    if (apontado === nome || (apontado === "notebook" && nome === "tela"))
      y = nome === "pasta" ? 0.012 : 0.03;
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
    if (nome === "cadeira" && ps[idx].forma) dx += 1.7; // dá lugar ao palco
    if (nome === "bola" && mexer.bola.solta) continue;
    o.position.x += (z.x + dx - o.position.x) * (1 - Math.exp(-dt * 9));
    o.position.z += (z.z + dz - o.position.z) * (1 - Math.exp(-dt * 9));
    o.position.y += (z.y + y - o.position.y) * (1 - Math.exp(-dt * 9));
  }

  if (obj.cadeira)
    obj.cadeira.visible = !(
      leve &&
      visita === "trabalho" &&
      prog > 0.4 &&
      prog < 2.6
    ); // de pé, ela tapa a parede
  const parada = Math.round(prog),
    assenta =
      parada === idx && Math.abs(prog - parada) < 0.25 && chegando > 0.45;
  secoes().forEach((s, x) =>
    s.classList.toggle("on", x === parada && assenta && !zoom && carregou),
  );
  const g = ps[parada].anc;
  ancs.forEach((x) => {
    const lig =
      carregou &&
      x.grupo === g &&
      assenta &&
      !zoom &&
      (!x.etapa || !!parede.legenda(x.etapa));
    x.d.classList.toggle("on", lig);
    if (!lig) return;
    const lugar = x.etapa && parede.legenda(x.etapa);
    if (lugar) x.pos.copy(V(-3.9, ...lugar));
    const [cx, py] = projetar(x.pos);
    let px = cx;
    // o nome da ponta não sai da tela do celular
    if (leve && g === "projetos") {
      const meio = x.d.offsetWidth / 2 + 8;
      px = Math.max(meio, Math.min(innerWidth - meio, px));
    }
    if (lugar) {
      x.d.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%)`;
      return;
    }
    x.d.style.transform = `translate(${px}px,${py}px) translate(-50%,${g === "projetos" ? "-50%" : "calc(-100% - 30px)"})`;
  });
  pontosVivos.forEach((b) => {
    const n = b.dataset.mexe,
      lig = assenta && !zoom && pode(n) && !(n === "bola" && mexer.bola.solta);
    b.classList.toggle("on", lig);
    if (!lig) return;
    C2.copy(centro[n]).add(obj[n].position).sub(inicial[n]);
    const [px, py] = projetar(C2);
    b.style.transform = `translate(${px}px,${py}px)`;
  });
  const tq = $("#toques"),
    nt = mexer.bola.toques;
  tq.classList.toggle("on", nt > 1);
  if (nt > 1) {
    const [px, py] = projetar(obj.bola.position);
    tq.textContent = nt;
    tq.style.transform = `translate(${px}px,${py - 60}px)`;
  }
  $("#barra").style.setProperty("--g", n > 1 ? prog / (n - 1) : 0);
  mexer.anima(dt);
  raio.setFromCamera(ptr, camera);
  parede.anima(
    dt,
    fino && dentroCanvas && moveu ? raio : null,
    ptrS,
    visita === "trabalho" && ps[parada].anc === "marcos",
  );
  term.anima(dt);
  conversa.anima(dt);
  cartas.anima(dt, camera, calmo);
  if (zoom === "janela") faixas.arrumar();
  inspecionar();
  tocavel();
  caderno.anima(dt);
  if (!(naSala() && zoom)) ent.anima(dt);
  teclas.forEach((t) => {
    t.material.opacity *= Math.exp(-dt * 5);
    t.visible = t.material.opacity > 0.02;
  });
  raio.setFromCamera(ptrS, camera);
  futebol?.anima(
    dt,
    fino && dentroCanvas ? raio : null,
    r.domElement.height,
    camera.fov,
  );
  r.toneMappingExposure = 1.15 + mPeso.x * 0.2;
  r.render(sala, camera);
  carga.anima(dt, camera);
  requestAnimationFrame(quadro);
}
let carregou = false;
const par = VISITAS.trabalho.paradas.find((x) => x.anc === "projetos");
par.p = [-0.25, parede.centro, 1.52];
par.m = [-3.75, parede.centro, 0.5];
par.r = [3.4, 0];
arrumarEstante().catch((e) => console.error("a estante não carregou", e));
ir(location.hash.slice(1) || "entrada", false);
mPeso.copy(alvoP);
let pronto = false;
ger.onLoad = () => {
  if (pronto) return;
  pronto = true;
  aoChegar(); // os objetos só existem agora
  r.compile(sala, camera);
  // chamada quando a sala pode aparecer e, no crachá, de novo com a visita escolhida
  carga.pronta((escolha) => {
    if (!carregou) {
      carregou = true;
      if (carga.olho) {
        cam.p.copy(carga.olho.p);
        cam.m.copy(carga.olho.m);
        cam.v = carga.olho.v + (VAR.carga === "tracos" ? emPe() * 24 : 0);
      }
      if (visita !== "entrada")
        cam.p.copy(V(...VISITAS[visita].paradas[idx].p));
      requestAnimationFrame((t) => {
        antes = t;
        quadro(t);
      });
      window.PRONTO = true;
    }
    if (escolha) ir(escolha);
  });
};
ger.onError = (u) => {
  console.error("não carregou", u);
  carga.falhou();
};
montarTroca($("nav"), VAR.troca);
const marcarNav = () =>
  $$("nav button").forEach((b) =>
    b.toggleAttribute("aria-current", b.dataset.ir === visita),
  );
marcarNav();
criarPainel((tema) => {
  if (tema === "carga") {
    history.replaceState({}, "", location.pathname + location.search);
    return location.reload();
  }
  fecharCaso();
  if (tema === "troca") {
    montarTroca($("nav"), VAR.troca);
    if (visita === "entrada") ir("trabalho");
    marcarNav();
    barra();
    marcarVisita();
    if (VAR.troca === "janela") abrirJanela();
  }
  if (tema === "perguntas") {
    enquadrarPerguntas();
    ir("trabalho/perguntas");
    aoChegar();
  }
  if (tema === "curriculo") {
    if (visita !== "trabalho") ir("trabalho/contato");
    abrirCurriculo();
  }
});
