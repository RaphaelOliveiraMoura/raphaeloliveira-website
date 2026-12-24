// A carreira na parede em três versões 3D: quadros (d), maquetes em prateleiras (e) e crachás no fio (g).
// Tudo é desenhado aqui, num plano de frente para a sala: x corre para a direita, y sobe e z sai da parede.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { EMPRESAS } from "./carreira.js";

const VARIANTES = ["d", "e", "g"];
const suave = (dt, v) => 1 - Math.exp(-dt * v);
const mat = (color, roughness, metalness = 0, mais = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...mais });

function tela(w, h, pinta) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  pinta(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const veio = () =>
  tela(512, 128, (g, w, h) => {
    g.fillStyle = "#5b3a22";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const y = Math.random() * h;
      g.strokeStyle = `rgba(${Math.random() < 0.6 ? "28,15,7" : "150,100,60"},${0.05 + Math.random() * 0.17})`;
      g.lineWidth = 0.5 + Math.random() * 1.6;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + 7, w * 0.7, y - 7, w, y + 3);
      g.stroke();
    }
  });

export function criarParede({ sala, base, leve }) {
  const raiz = new THREE.Group();
  raiz.position.set(-3.985, 0, 0);
  raiz.rotation.y = Math.PI / 2;
  sala.add(raiz);
  const madeira = () => {
    const map = veio();
    return mat("#ffffff", 0.55, 0, {
      map,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0.16,
    });
  };
  const latao = mat("#b48c4c", 0.32, 1),
    nogueira = madeira(),
    gesso = mat("#f1e9dc", 0.85, 0, {
      emissive: "#f1e9dc",
      emissiveIntensity: 0.38,
    }),
    grafite = mat("#2a231d", 0.5),
    brilho = new THREE.MeshBasicMaterial({ color: "#ff9a45" });
  const sombraTex = tela(256, 256, (g) => {
    g.filter = "blur(18px)";
    g.fillStyle = "#000";
    g.fillRect(46, 46, 164, 164);
  });
  const malha = (pai, geo, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    pai.add(o);
    return o;
  };
  const caixa = (pai, w, h, d, m, x, y, z, raio = 0.006) =>
    malha(
      pai,
      new RoundedBoxGeometry(
        w,
        h,
        d,
        3,
        Math.min(raio, w / 2.1, h / 2.1, d / 2.1),
      ),
      m,
      x,
      y,
      z,
    );
  const cano = (pai, a, b, raio, m) => {
    const de = new THREE.Vector3(...a),
      ate = new THREE.Vector3(...b),
      o = malha(
        pai,
        new THREE.CylinderGeometry(raio, raio, de.distanceTo(ate), 14),
        m,
      );
    o.position.copy(de).lerp(ate, 0.5);
    o.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      ate.sub(de).normalize(),
    );
    return o;
  };
  const sombra = (pai, w, h, x, y, z, forca = 0.5, deitada = false) => {
    const o = malha(
      pai,
      new THREE.PlaneGeometry(w * 1.56, h * 1.56),
      new THREE.MeshBasicMaterial({
        map: sombraTex,
        color: "#1a120b",
        transparent: true,
        opacity: forca,
        depthWrite: false,
      }),
      x,
      y,
      z,
    );
    if (deitada) o.rotation.x = -Math.PI / 2;
    return o;
  };
  // onde a câmera para: centro do objeto, largura e altura que precisam caber
  const pecas = {};
  const registrar = (v, k, cargo, grupo, alvo) => {
    grupo.userData = { k, cargo };
    pecas[`${v}/${k}/${cargo}`] = { grupo, ...alvo };
  };
  const grupos = {};
  for (const v of VARIANTES) {
    grupos[v] = new THREE.Group();
    grupos[v].visible = false;
    raiz.add(grupos[v]);
  }

  // ---------- quadros ----------
  const IMAGENS = {
    kukac: ["kukac", "kukac"],
    nata: ["nata-lead", "nata-dev"],
    boticario: ["gb-lead", "gb-dev"],
  };
  const quadros = {};
  function montarQuadros() {
    const tl = new THREE.TextureLoader();
    const LUGAR = {
      kukac: [-2.32, 1.38, 0.98],
      nata: [-1.0, 1.67, 1.14],
      boticario: [0.68, 2.06, 1.46],
    };
    for (const [k, [x, y, w]] of Object.entries(LUGAR)) {
      const g = new THREE.Group(),
        h = w * 0.64,
        b = 0.03,
        margem = 0.055;
      g.position.set(x, y, 0.13);
      grupos.d.add(g);
      sombra(grupos.d, w, h, x + 0.05, y - 0.07, 0.012, 0.62);
      caixa(g, w, b, 0.06, nogueira, 0, h / 2, 0, 0.004);
      caixa(g, w, b, 0.06, nogueira, 0, -h / 2, 0, 0.004);
      caixa(g, b, h + b, 0.06, nogueira, -w / 2, 0, 0, 0.004);
      caixa(g, b, h + b, 0.06, nogueira, w / 2, 0, 0, 0.004);
      malha(g, new THREE.PlaneGeometry(w, h), gesso, 0, 0, -0.012);
      const iw = w - b - margem * 2,
        ih = h - b - margem * 2;
      caixa(g, iw + 0.014, ih + 0.014, 0.004, latao, 0, 0, -0.01, 0.001);
      const [ta, tb] = IMAGENS[k].map((n) => {
        const t = tl.load(`${base}telas/carreira-${n}.webp`);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      });
      // a imagem tem um pouco de sobra: ela desliza com o ponteiro, como uma janela
      const m = new THREE.ShaderMaterial({
        uniforms: {
          a: { value: ta },
          b: { value: tb },
          mistura: { value: 0 },
          desvio: { value: new THREE.Vector2() },
          razao: { value: iw / ih / (16 / 9) },
        },
        vertexShader:
          "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
        fragmentShader: `varying vec2 vUv; uniform sampler2D a, b; uniform float mistura, razao; uniform vec2 desvio;
          void main(){ vec2 u = (vUv - .5) * vec2(min(razao, 1.), 1.) * .9 + .5 + desvio + vec2((1. - min(razao, 1.)) * .4, 0.);
          float corte = smoothstep(-.12, .12, mistura * 1.24 - .12 - (1. - vUv.x));
          gl_FragColor = vec4(mix(texture2D(a, u).rgb, texture2D(b, u).rgb, corte) * 1.12, 1.);
          #include <colorspace_fragment>
          }`,
        toneMapped: false,
      });
      malha(g, new THREE.PlaneGeometry(iw, ih), m, 0, 0, -0.006);
      // a luminária de quadro
      cano(g, [0, h / 2, 0], [0, h / 2 + 0.07, 0.11], 0.006, latao);
      const lum = cano(
        g,
        [-w * 0.17, h / 2 + 0.07, 0.115],
        [w * 0.17, h / 2 + 0.07, 0.115],
        0.014,
        latao,
      );
      lum.renderOrder = 1;
      quadros[k] = { g, m, alvo: 0 };
      registrar("d", k, 0, g, { x, y, z: 0.13, w, h });
      pecas[`d/${k}/1`] = pecas[`d/${k}/0`];
    }
  }

  // ---------- maquetes ----------
  const maquetes = [];
  const balao = (w, h, d, lado) => {
    const s = new THREE.Shape(),
      q = h * 0.32,
      x = -w / 2,
      y = -h / 2;
    s.moveTo(x + q, y);
    if (lado < 0) {
      s.lineTo(x + q + 0.02, y);
      s.lineTo(x + q - 0.01, y - 0.07);
      s.lineTo(x + q + 0.09, y);
    } else {
      s.lineTo(-x - q - 0.09, y);
      s.lineTo(-x - q + 0.01, y - 0.07);
      s.lineTo(-x - q - 0.02, y);
    }
    s.lineTo(-x - q, y);
    s.quadraticCurveTo(-x, y, -x, y + q);
    s.lineTo(-x, -y - q);
    s.quadraticCurveTo(-x, -y, -x - q, -y);
    s.lineTo(x + q, -y);
    s.quadraticCurveTo(x, -y, x, -y - q);
    s.lineTo(x, y + q);
    s.quadraticCurveTo(x, y, x + q, y);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: d,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      bevelSegments: 4,
      curveSegments: 20,
    });
    g.translate(0, 0, -d / 2);
    return g;
  };
  const loja = (pai, s, x, z) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    pai.add(g);
    caixa(g, 0.3, 0.02, 0.24, nogueira, 0, 0.01, 0);
    caixa(g, 0.26, 0.17, 0.17, gesso, 0, 0.105, -0.02);
    caixa(g, 0.29, 0.02, 0.21, nogueira, 0, 0.2, -0.01);
    caixa(g, 0.13, 0.1, 0.01, brilho, -0.045, 0.09, 0.066, 0.002);
    caixa(g, 0.055, 0.13, 0.01, brilho, 0.08, 0.085, 0.066, 0.002);
    caixa(g, 0.008, 0.1, 0.014, latao, -0.045, 0.09, 0.067, 0.001);
    // o toldo, em faixas
    for (let i = 0; i < 7; i++) {
      const t = caixa(
        g,
        0.0375,
        0.006,
        0.08,
        i % 2 ? gesso : latao,
        -0.1125 + i * 0.0375,
        0.163,
        0.1,
        0.001,
      );
      t.rotation.x = 0.42;
    }
    return g;
  };
  const MODELOS = {
    kukac(g) {
      const a = malha(g, balao(0.27, 0.17, 0.05, -1), latao, -0.06, 0.29, 0.05);
      a.rotation.y = 0.24;
      for (let i = -1; i < 2; i++)
        malha(
          a,
          new THREE.SphereGeometry(0.017, 20, 14),
          brilho,
          i * 0.06,
          0,
          0.031,
        );
      const b = malha(
        g,
        balao(0.21, 0.12, 0.045, 1),
        gesso,
        0.09,
        0.137,
        -0.03,
      );
      b.rotation.y = -0.24;
      caixa(b, 0.12, 0.01, 0.006, grafite, 0, 0.018, 0.029, 0.002);
      caixa(b, 0.075, 0.01, 0.006, grafite, -0.022, -0.012, 0.029, 0.002);
      cano(g, [-0.13, 0, 0.03], [-0.13, 0.15, 0.03], 0.004, latao);
      return [
        (t) => {
          a.position.y = 0.29 + Math.sin(t * 1.5) * 0.006;
          a.children.forEach((c, i) =>
            c.scale.setScalar(
              0.8 + 0.3 * Math.max(0, Math.sin(t * 3 - i * 0.7)),
            ),
          );
        },
      ];
    },
    "nata-dev"(g) {
      const n = new THREE.Group();
      n.position.set(-0.05, 0, -0.02);
      g.add(n);
      caixa(n, 0.27, 0.012, 0.18, latao, 0, 0.008, 0.02);
      caixa(n, 0.235, 0.003, 0.08, grafite, 0, 0.0155, -0.005, 0.001);
      const t = new THREE.Group();
      t.position.set(0, 0.012, -0.07);
      t.rotation.x = -0.2;
      n.add(t);
      caixa(t, 0.27, 0.18, 0.008, latao, 0, 0.09, 0);
      caixa(t, 0.25, 0.16, 0.002, grafite, 0, 0.09, 0.004, 0.001);
      [
        [0.07, -0.085, 0.13, brilho],
        [0.13, -0.085 + 0.045, 0.108, gesso],
        [0.1, -0.07, 0.086, latao],
        [0.15, -0.045, 0.064, gesso],
      ].forEach(([w, x, y, m]) =>
        caixa(
          t,
          w,
          0.01,
          0.002,
          m,
          Math.max(x, -0.11 + w / 2),
          y,
          0.006,
          0.001,
        ),
      );
      const f = new THREE.Group();
      f.position.set(0.14, 0.095, 0.08);
      f.rotation.set(-0.14, -0.3, 0);
      g.add(f);
      caixa(f, 0.09, 0.18, 0.011, nogueira, 0, 0, 0, 0.012);
      caixa(f, 0.078, 0.164, 0.002, grafite, 0, 0, 0.006, 0.001);
      caixa(f, 0.062, 0.05, 0.002, brilho, 0, 0.045, 0.0075, 0.001);
      caixa(f, 0.062, 0.026, 0.002, gesso, 0, -0.004, 0.0075, 0.001);
      caixa(f, 0.062, 0.026, 0.002, latao, 0, -0.04, 0.0075, 0.001);
      return [];
    },
    "nata-lead"(g) {
      caixa(g, 0.46, 0.012, 0.17, grafite, 0, 0.006, 0, 0.004);
      const riscos = [-0.18, -0.06, 0.06, 0.18].map((x) =>
        caixa(g, 0.05, 0.002, 0.006, latao, x, 0.0135, 0.066, 0.001),
      );
      const c = new THREE.Group();
      c.position.y = 0.014;
      g.add(c);
      caixa(c, 0.27, 0.135, 0.1, gesso, -0.065, 0.115, 0);
      for (let i = 0; i < 8; i++)
        caixa(c, 0.003, 0.12, 0.103, latao, -0.18 + i * 0.033, 0.115, 0, 0.001);
      caixa(c, 0.4, 0.014, 0.075, nogueira, -0.005, 0.038, 0);
      caixa(c, 0.085, 0.11, 0.096, latao, 0.142, 0.095, 0, 0.016);
      caixa(c, 0.004, 0.042, 0.08, grafite, 0.186, 0.118, 0, 0.001);
      caixa(c, 0.036, 0.038, 0.098, grafite, 0.155, 0.118, 0, 0.004);
      for (const z of [-0.032, 0.032])
        caixa(c, 0.006, 0.014, 0.02, brilho, 0.186, 0.058, z, 0.002);
      const rodas = [];
      for (const x of [-0.165, -0.115, 0.045, 0.145])
        for (const z of [-0.045, 0.045]) {
          const o = new THREE.Group();
          o.position.set(x, 0.024, z);
          c.add(o);
          const p = malha(
            o,
            new THREE.CylinderGeometry(0.024, 0.024, 0.018, 24),
            grafite,
          );
          p.rotation.x = Math.PI / 2;
          caixa(o, 0.024, 0.008, 0.02, latao, 0, 0, 0, 0.001);
          rodas.push(o);
        }
      return [
        (t, dt, perto) => {
          const v = perto ? 1 : 0.35;
          rodas.forEach((o) => (o.rotation.z -= dt * 5 * v));
          riscos.forEach((o) => {
            o.position.x -= dt * 0.12 * v;
            if (o.position.x < -0.2) o.position.x += 0.4;
          });
          c.position.y = 0.014 + Math.sin(t * 17) * 0.0007 * v;
        },
      ];
    },
    "gb-dev"(g) {
      loja(g, 1.05, 0, 0.02);
      cano(g, [0.08, 0.2, -0.05], [0.08, 0.3, -0.05], 0.004, latao);
      malha(
        g,
        new THREE.SphereGeometry(0.009, 16, 12),
        brilho,
        0.08,
        0.3,
        -0.05,
      );
      const ondas = [0.035, 0.062, 0.089].map((raio) => {
        const o = malha(
          g,
          new THREE.TorusGeometry(raio, 0.0032, 10, 40, Math.PI / 2),
          brilho.clone(),
          0.08,
          0.3,
          -0.05,
        );
        o.rotation.z = Math.PI / 4;
        o.material.transparent = true;
        return o;
      });
      return [
        (t) =>
          ondas.forEach((o, i) => {
            o.material.opacity =
              0.25 + 0.75 * Math.max(0, Math.sin(t * 2.6 - i * 0.8));
          }),
      ];
    },
    "gb-lead"(g) {
      caixa(g, 0.46, 0.016, 0.3, nogueira, 0, 0.008, 0);
      const no = malha(
          g,
          new THREE.CylinderGeometry(0.042, 0.042, 0.022, 40),
          latao,
          0,
          0.027,
          0.02,
        ),
        pulsos = [];
      [
        [-0.17, -0.09],
        [0, -0.1],
        [0.17, -0.09],
        [-0.17, 0.09],
        [0.17, 0.09],
      ].forEach(([x, z]) => {
        const l = loja(g, 0.36, x, z);
        l.position.y = 0.016;
        cano(g, [0, 0.018, 0.02], [x, 0.018, z], 0.0028, latao);
        pulsos.push([
          malha(g, new THREE.SphereGeometry(0.0065, 12, 8), brilho),
          x,
          z,
        ]);
      });
      return [
        (t) => {
          no.position.y = 0.027 + Math.sin(t * 2) * 0.001;
          pulsos.forEach(([o, x, z], i) => {
            const f = (t * 0.4 + i * 0.21) % 1;
            o.position.set(x * f, 0.022, 0.02 + (z - 0.02) * f);
          });
        },
      ];
    },
  };
  function montarMaquetes() {
    // uma prateleira por empresa, subindo junto com o fio; da esquerda para a direita, do cargo antigo ao novo
    const PRATELEIRAS = [
      ["kukac", -2.32, 1.0, 0.72, [["kukac", 0, 0]]],
      [
        "nata",
        -1.0,
        1.2,
        1.36,
        [
          ["nata-dev", 1, -0.34],
          ["nata-lead", 0, 0.32],
        ],
      ],
      [
        "boticario",
        0.62,
        1.42,
        1.4,
        [
          ["gb-dev", 1, -0.37],
          ["gb-lead", 0, 0.31],
        ],
      ],
    ];
    for (const [k, x, y, w, itens] of PRATELEIRAS) {
      sombra(grupos.e, w, 0.12, x + 0.05, y - 0.11, 0.012, 0.6);
      caixa(grupos.e, w, 0.034, 0.42, nogueira, x, y - 0.017, 0.21, 0.004);
      caixa(grupos.e, w, 0.006, 0.004, latao, x, y - 0.017, 0.421, 0.001);
      for (const [nome, cargo, dx] of itens) {
        const g = new THREE.Group();
        g.position.set(x + dx, y, 0.2);
        g.scale.setScalar(1.32);
        grupos.e.add(g);
        sombra(grupos.e, 0.52, 0.26, x + dx, y + 0.001, 0.19, 0.5, true);
        const p = {
          k,
          cargo,
          g,
          giro: 0,
          alvoGiro: 0,
          passos: MODELOS[nome](g),
        };
        maquetes.push(p);
        registrar("e", k, cargo, g, {
          x: x + dx,
          y: y + (k === "kukac" ? 0.24 : 0.17),
          z: 0.2,
          w: 0.68,
          h: k === "kukac" ? 0.62 : 0.5,
        });
      }
    }
    pecas["e/kukac/1"] = pecas["e/kukac/0"];
  }

  // ---------- crachás ----------
  const impresso = (map) =>
    mat("#ffffff", 0.42, 0, {
      map,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0.42,
    });
  const crachas = [];
  const CORES = {
    kukac: ["#d8c9ae", "#2b2119", "#8a6a3c"],
    nata: ["#4a2f1c", "#f6ead9", "#ffb27d"],
    boticario: ["#1f1a16", "#f6ead9", "#d0a35c"],
  };
  // o desenho de cada cargo, em linhas
  const TRACO = {
    kukac: (g) => {
      g.roundRect(20, 20, 170, 100, 26);
      g.roundRect(110, 145, 150, 84, 26);
    },
    "nata/1": (g) => {
      g.roundRect(20, 40, 200, 130, 10);
      g.moveTo(0, 195);
      g.lineTo(240, 195);
      g.roundRect(195, 90, 66, 126, 12);
    },
    "nata/0": (g) => {
      g.roundRect(0, 50, 165, 110, 6);
      g.moveTo(165, 90);
      g.lineTo(215, 90);
      g.lineTo(250, 126);
      g.lineTo(250, 160);
      g.lineTo(165, 160);
      for (const x of [45, 205]) {
        g.moveTo(x + 24, 172);
        g.arc(x, 172, 24, 0, 7);
      }
    },
    "boticario/1": (g) => {
      for (const q of [40, 80, 120]) {
        g.moveTo(130 + q * Math.cos(-2.36), 190 + q * Math.sin(-2.36));
        g.arc(130, 190, q, -2.36, -0.78);
      }
      g.moveTo(140, 190);
      g.arc(130, 190, 10, 0, 7);
    },
    "boticario/0": (g) => {
      for (const [x, y] of [
        [30, 40],
        [230, 40],
        [30, 200],
        [230, 200],
      ]) {
        g.moveTo(130, 120);
        g.lineTo(x, y);
        g.roundRect(x - 22, y - 22, 44, 44, 8);
      }
      g.moveTo(166, 120);
      g.arc(130, 120, 36, 0, 7);
    },
  };
  function cartao(k, cargo, verso) {
    const e = EMPRESAS[k],
      c = e.cargos[cargo],
      [fundo, tinta, destaque] = CORES[k];
    return tela(640, 896, (g) => {
      g.fillStyle = fundo;
      g.fillRect(0, 0, 640, 896);
      g.fillStyle = tinta;
      const texto = (t, x, y, tam, peso = 600) => {
        g.font = `${peso} ${tam}px Archivo, sans-serif`;
        // quebra a linha antes da borda
        let l = "";
        for (const p of t.split(" ")) {
          if (l && g.measureText(`${l} ${p}`).width > 540) {
            g.fillText(l, x, y);
            y += tam * 1.25;
            l = p;
          } else l = l ? `${l} ${p}` : p;
        }
        g.fillText(l, x, y);
        return y;
      };
      if (verso) {
        texto("Tecnologias", 48, 180, 36);
        g.globalAlpha = 0.85;
        const lista = (e.tec ?? "IBM Watson").split(/, | e /);
        lista.forEach((t, i) => texto(t, 48, 260 + i * 66, 46, 500));
        return;
      }
      texto(e.nome, 48, 172, 38);
      g.save();
      g.translate(150, 236);
      g.scale(1.3, 1.3);
      g.strokeStyle = destaque;
      g.lineWidth = 7;
      g.lineJoin = g.lineCap = "round";
      g.beginPath();
      (TRACO[`${k}/${cargo}`] ?? TRACO[k])(g);
      g.stroke();
      g.restore();
      texto(c.nome, 48, 690, c.nome.length > 11 ? 68 : 88, 700);
      g.globalAlpha = 0.8;
      texto("Raphael de Oliveira Moura", 48, 762, 34, 500);
      g.fillStyle = destaque;
      g.globalAlpha = 1;
      texto(c.breve, 48, 836, 38);
    });
  }
  function montarCrachas() {
    const W = 0.37,
      H = 0.518,
      CORDA = 0.15;
    for (const [k, e] of Object.entries(EMPRESAS)) {
      const n = e.marcos.length;
      e.marcos.forEach((m, i) => {
        const cargo = n === 1 ? 0 : n - 1 - i,
          pivo = new THREE.Group(),
          x = m.p[1],
          y = m.p[2] - 0.03;
        pivo.position.set(x, y, 0.09);
        grupos.g.add(pivo);
        const fita = mat(CORES[k][2], 0.8);
        for (const s of [-1, 1])
          cano(pivo, [s * 0.035, 0, 0], [s * 0.006, -CORDA, 0], 0.005, fita);
        caixa(pivo, 0.05, 0.034, 0.012, latao, 0, -CORDA - 0.008, 0, 0.004);
        const g = new THREE.Group();
        g.position.y = -CORDA - H / 2 - 0.012;
        pivo.add(g);
        const borda = mat(CORES[k][0], 0.5);
        caixa(g, W, H, 0.012, borda, 0, 0, 0, 0.005);
        const frente = malha(
          g,
          new THREE.PlaneGeometry(W - 0.008, H - 0.008),
          impresso(cartao(k, cargo)),
          0,
          0,
          0.0066,
        );
        frente.name = "frente";
        const verso = malha(
          g,
          new THREE.PlaneGeometry(W - 0.008, H - 0.008),
          impresso(cartao(k, cargo, true)),
          0,
          0,
          -0.0066,
        );
        verso.rotation.y = Math.PI;
        caixa(g, 0.075, 0.014, 0.016, grafite, 0, H / 2 - 0.036, 0, 0.004);
        const s = sombra(
          grupos.g,
          W,
          H,
          x + 0.04,
          y - CORDA - H / 2 - 0.05,
          0.012,
          0.55,
        );
        crachas.push({
          k,
          cargo,
          pivo,
          g,
          s,
          sx: s.position.x,
          ang: 0,
          vel: 0,
          giro: 0,
          alvoGiro: 0,
          fase: Math.random() * 6,
        });
        registrar("g", k, cargo, pivo, {
          x,
          y: y - CORDA * 0.7 - H / 2,
          z: 0.1,
          w: 0.46,
          h: 0.68,
        });
      });
    }
    pecas["g/kukac/1"] = pecas["g/kukac/0"];
  }

  const MONTAR = { d: montarQuadros, e: montarMaquetes, g: montarCrachas };
  const prontos = new Set();
  let atual = "",
    aberto = null,
    sob = null,
    T = 0,
    ultimoX = null;

  function acha(raio) {
    const g = grupos[atual];
    if (!g) return null;
    let o = raio
      .intersectObject(g, true)
      .find((h) => h.object.material.depthWrite)?.object;
    while (o && !o.userData.k) o = o.parent;
    return o?.userData ?? null;
  }
  return {
    async trocar(v) {
      atual = v;
      if (MONTAR[v] && !prontos.has(v)) {
        prontos.add(v);
        if (v === "g")
          await Promise.all(
            [500, 600, 700].map((p) =>
              document.fonts?.load(`${p} 40px Archivo`),
            ),
          ).catch(() => {});
        MONTAR[v]();
      }
      for (const x of VARIANTES) grupos[x].visible = x === atual;
    },
    alvo: acha,
    abrir(k, cargo) {
      aberto = { k, cargo };
      if (quadros[k]) quadros[k].alvo = cargo;
      maquetes.forEach((m) => (m.alvoGiro = 0));
      crachas.forEach((c) => {
        c.alvoGiro = 0;
        if (c.k === k && c.cargo === cargo) c.vel += 1.1;
      });
    },
    fechar() {
      aberto = null;
      for (const q of Object.values(quadros)) q.alvo = 0;
      for (const p of [...maquetes, ...crachas]) p.alvoGiro = 0;
    },
    // o próximo toque no crachá aberto mostra o verso
    virar(k, cargo) {
      const c = crachas.find((x) => x.k === k && x.cargo === cargo);
      if (atual !== "g" || !c || aberto?.k !== k || aberto.cargo !== cargo)
        return false;
      c.alvoGiro = c.alvoGiro > 1.5 ? 0 : Math.PI;
      return true;
    },
    girar(dx) {
      if (!aberto) return;
      const p = (atual === "e" ? maquetes : crachas).find(
        (x) =>
          x.k === aberto.k && (x.cargo === aberto.cargo || x.k === "kukac"),
      );
      if (p) p.alvoGiro += dx;
    },
    // posição e mira da câmera para a peça aberta, já deixando o lugar do painel
    camera(k, cargo, aspecto, v, P, M) {
      const p = pecas[`${atual}/${k}/${cargo}`];
      if (!p) return false;
      const alto = 2 * Math.tan(((v / 2) * Math.PI) / 180),
        largo = alto * aspecto,
        livreX = leve ? 0.82 : 0.5,
        livreY = leve ? 0.27 : 0.62,
        d = Math.max(p.w / (largo * livreX), p.h / (alto * livreY)),
        lado = leve ? 0 : largo * d * 0.17,
        sobe = leve ? alto * d * 0.255 : alto * d * 0.02,
        x = -3.985 + p.z;
      P.set(
        x + d,
        p.y + (atual === "e" ? 0.16 : leve ? 0 : 0.04),
        -(p.x + lado * 0.6),
      );
      M.set(x, p.y - sobe, -(p.x + lado));
      return true;
    },
    anima(dt, raio, ptr, visivel) {
      T += dt;
      if (!grupos[atual] || !visivel) return;
      sob = raio ? acha(raio) : null;
      if (atual === "d")
        for (const [k, q] of Object.entries(quadros)) {
          const u = q.m.uniforms;
          u.mistura.value += (q.alvo - u.mistura.value) * suave(dt, 3.2);
          u.desvio.value.set(ptr.x * 0.022, ptr.y * 0.022);
          const z = sob?.k === k && !aberto ? 0.18 : 0.13;
          q.g.position.z += (z - q.g.position.z) * suave(dt, 8);
          q.g.rotation.y = ptr.x * 0.03;
          q.g.rotation.x = -ptr.y * 0.02;
        }
      if (atual === "e")
        for (const m of maquetes) {
          const perto =
              aberto?.k === m.k &&
              (aberto.cargo === m.cargo || m.k === "kukac"),
            aponta = !aberto && sob?.k === m.k && sob.cargo === m.cargo;
          if (perto) m.alvoGiro += dt * 0.12;
          m.giro += (m.alvoGiro - m.giro) * suave(dt, 6);
          m.g.rotation.y = -0.22 + m.giro + (aponta ? 0.3 : 0);
          m.passos.forEach((f) => f(T, dt, perto || aponta));
        }
      if (atual === "g") {
        const vx =
          ultimoX === null ? 0 : (ptr.x - ultimoX) / Math.max(dt, 0.008);
        for (const c of crachas) {
          // pêndulo: o ponteiro empurra na direção em que passa
          if (sob?.k === c.k && sob.cargo === c.cargo)
            c.vel += Math.max(-3, Math.min(3, vx)) * dt * 9;
          c.vel += Math.sin(T * 0.9 + c.fase) * dt * 0.12;
          c.vel += (-c.ang * 22 - c.vel * 1.5) * dt;
          c.ang = Math.max(-0.5, Math.min(0.5, c.ang + c.vel * dt));
          c.pivo.rotation.z = c.ang;
          c.giro += (c.alvoGiro - c.giro) * suave(dt, 6);
          c.g.rotation.y = c.giro + c.vel * 0.05;
          c.s.position.x = c.sx + c.ang * 0.4;
          const z =
            aberto &&
            aberto.k === c.k &&
            (aberto.cargo === c.cargo || c.k === "kukac")
              ? 0.22
              : 0.09;
          c.pivo.position.z += (z - c.pivo.position.z) * suave(dt, 5);
        }
      }
      ultimoX = ptr.x;
    },
  };
}
