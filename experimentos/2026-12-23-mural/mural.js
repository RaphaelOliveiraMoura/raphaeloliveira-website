// O mural: cada bloco é um dia de contribuições. Ao entrar, os blocos saem da parede e viram uma avenida no tempo.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const el = (id) => document.getElementById(id);
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hoje = new Date().toISOString().slice(0, 10);
const dias = window.DIAS.filter(([d]) => d <= hoje);
const anos = [...new Set(dias.map(([d]) => +d.slice(0, 4)))];
const COLS = 2,
  LARG = 56,
  ALT = 9.2,
  SEMANA = 1.25;
const linhas = Math.ceil(anos.length / COLS);
const totais = Object.fromEntries(anos.map((a) => [a, 0]));
const inicio = {};

let semanaGeral = 0;
const blocos = dias.map(([data, n]) => {
  const d = new Date(data + "T12:00:00Z"),
    ano = d.getUTCFullYear(),
    dow = d.getUTCDay();
  const jan1 = new Date(Date.UTC(ano, 0, 1));
  const sem = Math.floor(((d - jan1) / 864e5 + jan1.getUTCDay()) / 7);
  const i = anos.indexOf(ano);
  if (data.endsWith("-01-01")) {
    semanaGeral = i * 55;
    inicio[ano] = semanaGeral * SEMANA;
  }
  totais[ano] += n;
  const forca = Math.sqrt(n);
  // avenida: três dias de um lado, quatro do outro, e o meio livre para a câmera
  const lado = dow < 4 ? -1 : 1,
    fila = dow < 4 ? 3 - dow : dow - 4;
  return {
    data,
    n,
    forca,
    px: (i % COLS) * LARG + sem - (COLS * LARG - 3) / 2,
    py: ((linhas - 1) / 2 - Math.floor(i / COLS)) * ALT + 3 - dow,
    cx: lado * (3.2 + fila * 1.7),
    cz: -(semanaGeral + sem) * SEMANA,
    atraso: Math.random() * 0.35,
    onda: 0,
  };
});
const fim = Math.min(...blocos.map((b) => b.cz));
const total = blocos.reduce((s, b) => s + b.n, 0);

const cena = new THREE.Scene();
cena.background = new THREE.Color("#050807");
cena.fog = new THREE.FogExp2("#050807", 0);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 700);
const r = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
});
r.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(r.domElement);
cena.add(new THREE.HemisphereLight("#bfe0ff", "#0b1410", 0.7));
const luz = new THREE.DirectionalLight("#ffe3b8", 1.5);
luz.position.set(-50, 45, 26);
cena.add(luz);

const mat = new THREE.MeshStandardMaterial({
  roughness: 0.42,
  metalness: 0.15,
});
// na avenida a torre acende do chão para o topo; na parede o brilho fica na face da frente
const uAvenida = { value: 0 };
mat.onBeforeCompile = (s) => {
  s.uniforms.uAvenida = uAvenida;
  s.vertexShader = s.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
    .replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n vLocal = position + 0.5;",
    );
  s.fragmentShader = s.fragmentShader.replace(
    "#include <common>",
    "#include <common>\nvarying vec3 vLocal;\nuniform float uAvenida;",
  );
  s.fragmentShader = s.fragmentShader.replace(
    "#include <emissivemap_fragment>",
    "#include <emissivemap_fragment>\n float gr = mix(0.25 + 0.75 * vLocal.z, 0.05 + 0.95 * pow(vLocal.y, 2.2), uAvenida);\n totalEmissiveRadiance += vColor.rgb * gr * mix(0.75, 0.6, uAvenida);",
  );
};
const malha = new THREE.InstancedMesh(
  new THREE.BoxGeometry(1, 1, 1),
  mat,
  blocos.length,
);
malha.frustumCulled = false;
cena.add(malha);
const tons = [
  "#16211b",
  "#0f4a28",
  "#17803f",
  "#2fc565",
  "#6df598",
  "#ffb14e",
].map((c) => new THREE.Color(c));
const nivel = (n) =>
  n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : n < 35 ? 3 : n < 90 ? 4 : 5;
blocos.forEach((b, i) => malha.setColorAt(i, tons[nivel(b.n)]));
const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 1400),
  new THREE.MeshStandardMaterial({ color: "#0a100d", roughness: 0.6 }),
);
chao.rotation.x = -Math.PI / 2;
chao.position.set(0, -0.02, fim / 2);
chao.visible = false;
cena.add(chao);

const comp = new EffectComposer(r);
comp.addPass(new RenderPass(cena, camera));
const brilho = new UnrealBloomPass(
  new THREE.Vector2(256, 256),
  0.22,
  0.45,
  0.62,
);
comp.addPass(brilho);
comp.addPass(new OutputPass());

let dentro = false,
  m = 0,
  pos = 0,
  alvo = 0,
  distMural = 60;
const ptr = new THREE.Vector2(9, 9),
  olho = new THREE.Vector2(),
  raio = new THREE.Raycaster();
const plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1),
  toque = new THREE.Vector3(999, 999, 0);
let mouse = null,
  arrasto = null,
  focado = -1;

function tamanho() {
  const w = innerWidth,
    h = innerHeight;
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.setSize(w, h);
  comp.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  comp.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const t = Math.tan((camera.fov * Math.PI) / 360);
  // em pé, o mural passa da tela e a câmera corre por ele com o arrasto
  distMural = Math.max(
    (linhas * ALT) / 2 / t / 0.8,
    w > h ? (COLS * LARG) / 2 / (t * camera.aspect) / 1.02 : 0,
  );
}
addEventListener("resize", tamanho);
tamanho();

const nf = new Intl.NumberFormat("pt-BR");
let ultimo = "";
function texto(t, s, b) {
  if (t + s === ultimo) return;
  ultimo = t + s;
  el("t").textContent = t;
  el("s").textContent = s;
  el("b").textContent = b;
}
function trocar() {
  dentro = !dentro;
  pos = alvo = 0;
  toque.set(999, 999, 0);
  el("dica").style.opacity = 0;
}
el("b").onclick = trocar;
const andar = (d) => {
  alvo = Math.max(0, Math.min(-fim + 4, alvo + d));
};
addEventListener(
  "wheel",
  (e) => {
    if (dentro) andar(e.deltaY * 0.06);
  },
  { passive: true },
);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && dentro) trocar();
  if (dentro && ["ArrowUp", "w"].includes(e.key)) andar(9);
  if (dentro && ["ArrowDown", "s"].includes(e.key)) andar(-9);
});
let pan = 0;
r.domElement.addEventListener("pointerdown", (e) => {
  arrasto = [e.clientX, e.clientY];
});
addEventListener("pointerup", () => {
  arrasto = null;
});
addEventListener("pointermove", (e) => {
  ptr.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  mouse = [e.clientX, e.clientY];
  if (arrasto) {
    const dx = e.clientX - arrasto[0],
      dy = e.clientY - arrasto[1];
    arrasto = [e.clientX, e.clientY];
    if (dentro) andar(-dy * 0.22);
    else if (camera.aspect < 1)
      pan = Math.max(-42, Math.min(42, pan - dx * 0.12));
  }
});

const suave = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
const M = new THREE.Matrix4(),
  Q = new THREE.Quaternion(),
  P = new THREE.Vector3(),
  E = new THREE.Vector3();
const c1 = new THREE.Vector3(),
  c2 = new THREE.Vector3(),
  o1 = new THREE.Vector3(),
  o2 = new THREE.Vector3();
let relogio = performance.now(),
  antes = relogio,
  nasc = calmo ? 9 : 0;
const cfg = new URLSearchParams(location.search);
if (cfg.has("avenida")) {
  dentro = true;
  m = 1;
  pos = alvo = +cfg.get("avenida");
  nasc = 9;
}

function quadro(agora) {
  const dt = Math.min(0.05, (agora - antes) / 1000);
  antes = agora;
  nasc += calmo ? 9 : Math.min(0.5, (agora - relogio) / 1000);
  relogio = agora;
  const meta = dentro ? 1 : 0;
  m = calmo
    ? meta
    : m + Math.sign(meta - m) * Math.min(Math.abs(meta - m), dt / 2.6);
  pos += (alvo - pos) * (1 - Math.exp(-dt * 5));
  olho.lerp(ptr.x > 1.5 ? new THREE.Vector2() : ptr, 1 - Math.exp(-dt * 4));

  if (m < 0.02 && mouse) {
    raio.setFromCamera(ptr, camera);
    raio.ray.intersectPlane(plano, toque);
    let perto = 0.75,
      achou = -1;
    blocos.forEach((b, i) => {
      const d = Math.hypot(b.px - toque.x, b.py - toque.y);
      if (d < perto) {
        perto = d;
        achou = i;
      }
    });
    if (achou !== focado) {
      focado = achou;
    }
    const dica = el("dica");
    if (achou >= 0) {
      const b = blocos[achou];
      dica.textContent = `${b.data.split("-").reverse().join("/")}: ${b.n ? nf.format(b.n) + (b.n > 1 ? " contribuições" : " contribuição") : "nada"}`;
      dica.style.left = Math.min(mouse[0], innerWidth - 220) + "px";
      dica.style.top = mouse[1] + "px";
      dica.style.opacity = 1;
    } else dica.style.opacity = 0;
  }
  blocos.forEach((b, i) => {
    const k = suave((m - b.atraso) / 0.65),
      entra = suave(nasc * 0.9 - (b.px + 56) / 90);
    const d2 = (b.px - toque.x) ** 2 + (b.py - toque.y) ** 2;
    b.onda +=
      ((m < 0.02 ? Math.exp(-d2 / 14) * 2.6 : 0) - b.onda) *
      (1 - Math.exp(-dt * 9));
    const fundo = (0.3 + b.forca * 0.3) * entra + b.onda,
      altura = 0.12 + b.forca * 1.15;
    const voo = Math.sin(k * Math.PI) * 6;
    P.set(
      b.px + (b.cx - b.px) * k,
      b.py + (altura / 2 - b.py) * k + voo,
      (fundo / 2) * (1 - k) + b.cz * k,
    );
    E.set(0.86 + 0.5 * k, 0.86 + (altura - 0.86) * k, fundo + (1 - fundo) * k);
    malha.setMatrixAt(i, M.compose(P, Q, E));
  });
  malha.instanceMatrix.needsUpdate = true;

  const g = suave(m);
  uAvenida.value = g;
  c1.set(pan + olho.x * 22, 5 + olho.y * 12, distMural);
  o1.set(pan, -linhas * 0.8, 0);
  c2.set(olho.x * 1.4, 2.6 + olho.y * 1.4, 9 - pos);
  o2.set(olho.x * 5, 3.6 + olho.y * 2, -16 - pos);
  camera.position.lerpVectors(c1, c2, g);
  camera.lookAt(o1.lerp(o2, g));
  cena.fog.density = 0.014 * g;
  chao.visible = m > 0.5;

  if (dentro) {
    const ano = anos.findLast((a) => inicio[a] <= pos + 6) ?? anos[0];
    texto(
      String(ano),
      `${nf.format(totais[ano])} contribuições. Cada torre é um dia. Role para andar no tempo.`,
      "Voltar ao mural",
    );
  } else
    texto(
      `${nf.format(total)} contribuições`,
      `Cada bloco é um dia desde ${anos[0]}. Passe o cursor, ou toque, para empurrar a parede.`,
      "Entrar no mural",
    );
  comp.render();
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
