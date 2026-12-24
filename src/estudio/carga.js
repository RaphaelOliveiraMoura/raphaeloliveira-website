// O carregamento: a cidade da janela acende conforme os arquivos chegam. A câmera já está no lugar em que a visita começa,
// e a sala pronta aparece por cima sem corte.
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, z, -y);

export function criarCarga({ el, r, calmo, noite }) {
  const cena = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(40, 1, 0.05, 90),
    olho = { p: V(0.1, 0.75, 1.25), m: V(0.3, 4, 1.45), v: 40 },
    acesas = { value: 0 };
  const vista = new THREE.Mesh(
    new THREE.PlaneGeometry(34, (34 * 9) / 16),
    new THREE.ShaderMaterial({
      uniforms: { n: { value: noite }, k: acesas },
      toneMapped: false,
      vertexShader:
        "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      // cada quadradinho da cidade tem a sua hora de acender, com um clarão no primeiro instante
      fragmentShader: `varying vec2 vUv; uniform sampler2D n; uniform float k;
      float sorte(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(n, vUv).rgb * .85;
        float h = sorte(floor(vUv * vec2(230., 130.))) * .94, liga = smoothstep(h, h + .03, k);
        float brasa = smoothstep(.05, .22, max(c.r, c.g));
        float novo = liga * (1. - smoothstep(h, h + .16, k));
        vec3 base = c * mix(.05, 1., smoothstep(.82, 1., k));
        gl_FragColor = vec4(mix(base, c * (1. + novo * 2.2), brasa * liga), 1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  vista.position.set(0, 1.9, -15);
  cena.add(vista);
  camera.position.copy(olho.p);
  camera.lookAt(olho.m);
  el.innerHTML = `<p>Raphael de Oliveira Moura</p><b class="quanto">0%</b><span class="frase">Acendendo a cidade</span><a href="/simples">Ver a versão simples</a>`;
  const quanto = el.querySelector(".quanto");
  let alvo = 0,
    k = 0,
    depois = null,
    parou = false,
    antes = performance.now();
  function laco(t) {
    if (parou) return;
    const dt = Math.min(0.1, (t - antes) / 1000);
    antes = t;
    k += Math.max(0, alvo - k) * (1 - Math.exp(-dt * (depois ? 6 : 2.5)));
    if (calmo || (depois && alvo - k < 0.012)) k = alvo;
    quanto.textContent = `${Math.round(k * 100)}%`;
    acesas.value = k;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    r.render(cena, camera);
    if (!depois || k < 1) return requestAnimationFrame(laco);
    // guarda o último quadro por cima e dissolve: a sala acende no mesmo lugar
    const f = document.createElement("canvas");
    f.width = r.domElement.width;
    f.height = r.domElement.height;
    f.getContext("2d").drawImage(r.domElement, 0, 0);
    f.className = "foto";
    el.prepend(f);
    depois();
    el.classList.add("foi");
    vista.geometry.dispose();
    vista.material.dispose();
  }
  requestAnimationFrame(laco);
  return {
    olho,
    progresso(x) {
      alvo = Math.max(alvo, Math.min(0.97, x));
    },
    pronta(seguir) {
      alvo = 1;
      depois = seguir;
    },
    falhou() {
      parou = true;
      el.querySelector(".frase").textContent =
        "Não consegui abrir o estúdio. A versão simples tem tudo.";
    },
  };
}
