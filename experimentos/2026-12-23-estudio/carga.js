// O carregamento, em três versões: a cidade acende na janela, a sala se desenha em linhas, ou um crachá abre a porta.
// Nas duas primeiras a câmera já está no lugar em que a visita começa, e a sala pronta aparece por cima sem corte.
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, z, -y);
const PECAS = [
  [0, "as paredes"],
  [0.01, "a janela"],
  [0.05, "a mesa"],
  [0.08, "a estante"],
  [0.13, "a cadeira"],
  [0.27, "a planta"],
  [0.45, "a luminária"],
  [0.55, "o notebook"],
  [0.65, "a bola"],
  [0.75, "os livros"],
  [0.88, "as maquetes"],
];
const MOTIVOS = [
  ["trabalho", "Conhecer o trabalho"],
  ["codigo", "Ver como foi feito"],
  ["futebol", "Falar de futebol"],
];

function cidade(noite) {
  const m = new THREE.ShaderMaterial({
    uniforms: { n: { value: noite }, k: { value: 0 }, t: { value: 0 } },
    toneMapped: false,
    vertexShader:
      "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    // cada quadradinho da cidade tem a sua hora de acender, com um clarão no primeiro instante
    fragmentShader: `varying vec2 vUv; uniform sampler2D n; uniform float k, t;
      float sorte(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(n, vUv).rgb * .85;
        float h = sorte(floor(vUv * vec2(230., 130.))) * .94, liga = smoothstep(h, h + .03, k);
        float brasa = smoothstep(.05, .22, max(c.r, c.g));
        float novo = liga * (1. - smoothstep(h, h + .16, k));
        vec3 base = c * mix(.05, 1., smoothstep(.82, 1., k));
        gl_FragColor = vec4(mix(base, c * (1. + novo * 2.2), brasa * liga), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(34, (34 * 9) / 16), m);
  v.position.set(0, 1.9, -15);
  return { malha: v, u: m.uniforms };
}
function tracos(base) {
  const geo = new THREE.BufferGeometry(),
    u = { k: { value: 0 }, some: { value: 1 } };
  const m = new THREE.LineSegments(
    geo,
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        "attribute float aI; varying float vI; void main(){ vI = aI; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      // a ponta do lápis brilha; o que já foi desenhado descansa
      fragmentShader: `varying float vI; uniform float k, some; void main(){ if (vI > k) discard;
        float ponta = exp(-(k - vI) * 26.) * step(k, .995); gl_FragColor = vec4(mix(vec3(.62, .43, .24), vec3(1., .86, .62), ponta), (.42 + ponta * .58) * some); }`,
    }),
  );
  m.frustumCulled = false;
  fetch(`${base}planta.bin`)
    .then((x) => x.arrayBuffer())
    .then((b) => {
      const q = new Int16Array(b),
        p = new Float32Array(q.length),
        n = q.length / 3,
        i = new Float32Array(n);
      for (let a = 0; a < q.length; a++) p[a] = (q[a] / 32767) * 8;
      // cada linha cresce de uma ponta à outra
      for (let a = 0; a < n; a++) i[a] = a / n;
      geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
      geo.setAttribute("aI", new THREE.BufferAttribute(i, 1));
    })
    .catch(() => {});
  return { malha: m, u };
}

export function criarCarga({ tipo, el, r, leve, calmo, base, noite, direto }) {
  const cena = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(40, 1, 0.05, 90),
    olho = { p: V(0.1, 0.75, 1.25), m: V(0.3, 4, 1.45), v: 40 },
    t0 = performance.now();
  let alvo = 0,
    k = 0,
    vivo = tipo === "cidade" || tipo === "tracos",
    depois = null,
    peca = null,
    escolha = null,
    entrar = null,
    resta = 0;
  el.dataset.tipo = tipo;
  if (tipo === "cidade") {
    peca = cidade(noite);
    el.innerHTML = `<p>Raphael de Oliveira Moura</p><b class="quanto">0%</b><span class="frase">Acendendo a cidade</span>`;
  } else if (tipo === "tracos") {
    peca = tracos(base);
    olho.p = V(-0.75, -2.15, 1.62);
    olho.m = V(0.62, 1.4, leve ? 0.56 : 0.98);
    olho.v = 50;
    el.innerHTML = `<p>Raphael de Oliveira Moura</p><b class="quanto">0%</b><span class="frase">Desenhando as paredes</span>`;
  } else if (tipo === "cracha") {
    el.innerHTML = `<i class="porta"></i><i class="porta dir"></i><div class="pende"><div class="fita"></div><div class="cartao">
      <i class="rasgo"></i><small>Estúdio de</small><h1>Raphael de Oliveira Moura</h1><strong>Visitante</strong>
      <div class="motivos" role="group" aria-label="O que traz você aqui?"><p>O que traz você aqui?</p>${MOTIVOS.map(([v, t]) => `<button data-motivo="${v}" aria-pressed="false">${t}</button>`).join("")}</div>
      <div class="leitor"><i></i></div><span class="frase" aria-live="polite">Liberando a porta</span></div></div>`;
    const cartao = el.querySelector(".cartao");
    el.addEventListener("pointermove", (e) => {
      cartao.style.setProperty(
        "--ry",
        `${(e.clientX / innerWidth - 0.5) * 26}deg`,
      );
      cartao.style.setProperty(
        "--rx",
        `${(0.5 - e.clientY / innerHeight) * 14}deg`,
      );
    });
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-motivo]");
      if (!b) return;
      e.stopPropagation();
      escolha = b.dataset.motivo;
      el.querySelectorAll("[data-motivo]").forEach((x) =>
        x.setAttribute("aria-pressed", String(x === b)),
      );
      entrar?.();
    });
  } else el.innerHTML = `<p>Raphael de Oliveira Moura</p><div><i></i></div>`;
  if (peca) cena.add(peca.malha);

  function mirar() {
    const emPe = Math.max(
      0,
      Math.min(1, (1.25 - innerWidth / innerHeight) / 0.75),
    );
    camera.aspect = innerWidth / innerHeight;
    camera.fov = olho.v + (tipo === "tracos" ? emPe * 24 : 0);
    camera.position.copy(olho.p);
    // o desenho começa um pouco de lado e chega ao lugar certo junto com a última linha
    if (tipo === "tracos") camera.position.x += (1 - k) * 0.7;
    camera.lookAt(olho.m);
    camera.updateProjectionMatrix();
  }
  function escrever() {
    const q = el.querySelector(".quanto"),
      barra = el.querySelector("div > i:not(.rasgo)");
    if (q) q.textContent = `${Math.round(k * 100)}%`;
    else if (tipo === "hoje" && barra) barra.style.width = `${k * 100}%`;
    el.style.setProperty("--k", k);
    if (tipo === "tracos")
      el.querySelector(".frase").textContent =
        `Desenhando ${PECAS.findLast((x) => k >= x[0])[1]}`;
  }
  let antes = t0;
  function laco(t) {
    const dt = Math.min(0.1, (t - antes) / 1000);
    antes = t;
    // anda sempre um pouco, para o arquivo grande não parecer travado
    k += Math.max(0, alvo - k) * (1 - Math.exp(-dt * (depois ? 6 : 2.5)));
    if (calmo || (depois && alvo - k < 0.012)) k = alvo;
    escrever();
    if (peca && vivo) {
      peca.u.k.value = k;
      mirar();
      r.render(cena, camera);
    }
    if (depois && k >= 1) {
      if (vivo) {
        // guarda o último quadro por cima e dissolve: a sala acende no mesmo lugar
        const f = document.createElement("canvas");
        f.width = r.domElement.width;
        f.height = r.domElement.height;
        f.getContext("2d").drawImage(r.domElement, 0, 0);
        f.className = "foto";
        el.prepend(f);
        vivo = false;
        resta = tipo === "tracos" ? 1 : 0;
      }
      const d = depois;
      depois = null;
      return abrir(d);
    }
    requestAnimationFrame(laco);
  }
  requestAnimationFrame(laco);
  function abrir(seguir) {
    if (tipo !== "cracha" || direto) {
      seguir(null);
      el.classList.add("foi");
      return;
    }
    // o crachá também é a escolha da visita: sem ela, a porta espera
    seguir(null);
    el.classList.add("pronta");
    el.querySelector(".frase").textContent =
      "Porta liberada. Escolha para entrar.";
    let foi = false;
    entrar = () => {
      if (foi) return;
      foi = true;
      el.querySelector(".frase").textContent = "Bem-vindo.";
      seguir(escolha);
      setTimeout(() => el.classList.add("foi"), calmo ? 0 : 450);
    };
    if (escolha) entrar();
  }
  return {
    olho: tipo === "cidade" || tipo === "tracos" ? olho : null,
    progresso(x) {
      alvo = Math.max(alvo, Math.min(0.97, x));
    },
    pronta(seguir) {
      alvo = 1;
      depois = seguir;
    },
    falhou() {
      vivo = false;
      const f = el.querySelector(".frase") ?? el.querySelector("p");
      f.textContent = "Não consegui abrir o estúdio.";
    },
    // as linhas ficam sobre a sala pronta e apagam aos poucos
    anima(dt, cam) {
      if (resta <= 0) return;
      resta -= dt / 1.8;
      peca.u.some.value = Math.max(0, resta);
      r.autoClear = false;
      r.render(cena, cam);
      r.autoClear = true;
      if (resta <= 0) peca.malha.geometry.dispose();
    },
  };
}
