// A visita de futebol acontece no próprio estúdio: uma nuvem de pontos sai do estádio na janela e monta cada projeto.
// Os pontos do Camp Nou vêm do modelo de verdade (pontos.py); a tabela, da Barça API.
import * as THREE from "three";

export const PALCO = new THREE.Vector3(0.7, 1.02, 0.5);
const JOGOS = [
  {
    ano: 2006,
    data: "17 MAI 2006",
    a: "Barcelona",
    p: "2–1",
    b: "Arsenal",
    onde: "Paris",
  },
  {
    ano: 1992,
    data: "20 MAI 1992",
    a: "Barcelona",
    p: "1–0",
    b: "Sampdoria",
    onde: "Wembley",
  },
  {
    ano: 2015,
    data: "6 JUN 2015",
    a: "Juventus",
    p: "1–3",
    b: "Barcelona",
    onde: "Berlim",
  },
];
const suave = (x) => x * x * (3 - 2 * x);
const DURA = 2.6,
  ATRASO = 0.45;

export function criarFutebol({ sala, leve, base, aoTerTabela }) {
  const N = leve ? 15000 : 32000;
  const de = new Float32Array(N * 3),
    para = new Float32Array(N * 3),
    cDe = new Float32Array(N * 3),
    cPara = new Float32Array(N * 3),
    sorte = new Float32Array(N);
  for (let i = 0; i < N; i++) sorte[i] = Math.random();
  const geo = new THREE.BufferGeometry();
  const at = (n, a, k) => {
    const b = new THREE.BufferAttribute(a, k);
    geo.setAttribute(n, b);
    return b;
  };
  const aDe = at("position", de, 3),
    aPara = at("para", para, 3),
    aCDe = at("corDe", cDe, 3),
    aCPara = at("corPara", cPara, 3);
  at("sorte", sorte, 1);
  const u = {
    k: { value: 1 },
    giro: { value: 0 },
    centro: { value: PALCO },
    escala: { value: 900 },
    tam: { value: 0.012 },
    ver: { value: 0 },
    ro: { value: new THREE.Vector3() },
    rd: { value: new THREE.Vector3(0, 0, -1) },
    t: { value: 0 },
  };
  const nuvem = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      uniforms: u,
      toneMapped: false,
      vertexShader: `attribute vec3 para, corDe, corPara; attribute float sorte;
        uniform float k, giro, escala, tam, ver, t; uniform vec3 centro, ro, rd; varying vec3 vCor;
        void main(){
          float x = clamp((k - sorte * ${ATRASO}) / ${(1 - ATRASO).toFixed(2)}, 0., 1.); x = x * x * (3. - 2. * x);
          vec3 q = para - centro; float c = cos(giro), s = sin(giro);
          q = vec3(c * q.x + s * q.z, q.y, -s * q.x + c * q.z) + centro;
          vec3 p = mix(position, q, x);
          float voo = x * (1. - x) * 4., a = sorte * 40.;
          p += vec3(sin(a + t), cos(a * 1.7 + t) + .5, sin(a * 2.3 - t)) * voo * .16;
          p.y += sin(t * .9) * .008;
          vec3 d = p - ro; d -= rd * dot(d, rd); float l = length(d); // o ponteiro abre caminho na nuvem
          float f = smoothstep(.17, 0., l); p += d / max(l, .001) * f * (.05 + .1 * sorte);
          vCor = mix(corDe, corPara, x) * (1. + f * .5) + voo * vec3(.25, .18, .08);
          vec4 v = modelViewMatrix * vec4(p, 1.);
          gl_PointSize = max(1., escala * tam * (.75 + sorte * .5) * ver / -v.z);
          gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform float ver; varying vec3 vCor;
        void main(){ vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1. || ver < .02) discard;
          gl_FragColor = vec4(vCor * (.55 + .5 * sqrt(1. - d)), 1.); }`,
    }),
  );
  nuvem.frustumCulled = false;
  nuvem.visible = false;
  nuvem.name = "nuvem";
  sala.add(nuvem);

  // ---------- formas: cada uma preenche alvo e cor ----------
  const formas = {
    longe(p, c) {
      for (let i = 0; i < N; i++) {
        const x = (Math.random() - 0.5) * 20;
        p.set([x, -0.6 + Math.random() * 1.4 + x * x * 0.003, -14.5], i * 3);
        c.set([1, 0.86, 0.6], i * 3);
      }
    },
  };
  fetch(`${base}pontos.bin`)
    .then((r) => r.arrayBuffer())
    .then((b) => {
      const s = new Int16Array(b),
        cor = new Uint16Array(b),
        n = s.length / 4,
        e = (160 / 32767) * 0.0066;
      formas.estadio = (p, c) => {
        for (let i = 0; i < N; i++) {
          const j = (i % n) * 4,
            q = cor[j + 3];
          p[i * 3] = PALCO.x + s[j] * e;
          p[i * 3 + 1] = PALCO.y - 0.16 + s[j + 2] * e;
          p[i * 3 + 2] = PALCO.z - s[j + 1] * e;
          c[i * 3] = (q >> 11) / 31;
          c[i * 3 + 1] = ((q >> 5) & 63) / 63;
          c[i * 3 + 2] = (q & 31) / 31;
        }
      };
      if (atual === "estadio") trocar();
    })
    .catch(() => {});

  let tabela = null;
  const dado = (r) =>
    fetch(`${base}barca/${r}`).then((x) => {
      if (!x.ok) throw new Error(r);
      return x.json();
    });
  Promise.all([dado("standings"), dado("next-match").catch(() => null)])
    .then(([t, j]) => {
      tabela = [...t.data].sort((a, b) => a.position - b.position).slice(0, 5);
      const passo = 0.4,
        alto = 1.15 / Math.max(1, tabela[0].points);
      const fichas = tabela.flatMap((l, i) =>
        Array.from({ length: l.points }, (_, y) => ({
          x: PALCO.x + (i - 2) * passo,
          y: 0.55 + y * alto,
          barca: l.team === "Barcelona",
          y0: y,
        })),
      );
      // cada ficha da pilha é um ponto no campeonato
      formas.tabela = (p, c) => {
        for (let i = 0; i < N; i++) {
          const f = fichas[i % fichas.length],
            a = Math.random() * 6.2832,
            r = 0.125 * Math.sqrt(0.35 + 0.65 * Math.random());
          p[i * 3] = f.x + Math.cos(a) * r;
          p[i * 3 + 1] = f.y + (Math.random() - 0.5) * alto * 0.45;
          p[i * 3 + 2] = PALCO.z + Math.sin(a) * r;
          const l = 0.7 + Math.random() * 0.3;
          c.set(
            f.barca
              ? f.y0 % 2
                ? [0.9 * l, 0.12 * l, 0.28 * l]
                : [0.16 * l, 0.36 * l, 0.95 * l]
              : [0.72 * l, 0.68 * l, 0.6 * l],
            i * 3,
          );
        }
      };
      aoTerTabela(
        tabela.map((l, i) => ({
          pos: [
            PALCO.x + (i - 2) * passo,
            -PALCO.z,
            0.55 + l.points * alto + 0.02,
          ],
          time: l.team,
          pontos: l.points,
        })),
        j?.data ?? null,
      );
      if (atual === "tabela") trocar();
    })
    .catch(() => aoTerTabela(null, null));

  function texto(t) {
    const cv = document.createElement("canvas");
    cv.width = 700;
    cv.height = 240;
    const g = cv.getContext("2d", { willReadFrequently: true });
    g.font = "800 220px Archivo, sans-serif";
    g.textAlign = "center";
    g.fillText(t, 350, 198);
    const d = g.getImageData(0, 0, 700, 240).data,
      on = [];
    for (let i = 3; i < d.length; i += 4) if (d[i] > 128) on.push((i - 3) / 4);
    return (p, c) => {
      for (let i = 0; i < N; i++) {
        const q = on[(Math.random() * on.length) | 0],
          x = q % 700,
          y = (q / 700) | 0;
        p[i * 3] = PALCO.x + (x - 350) * 0.0024;
        p[i * 3 + 1] = 2.02 - (y - 120) * 0.0024;
        p[i * 3 + 2] = PALCO.z + (Math.random() - 0.5) * 0.07;
        const l = 0.75 + Math.random() * 0.25;
        c.set([l, 0.83 * l, 0.37 * l], i * 3);
      }
    };
  }

  let atual = "longe",
    ano = "?";
  formas.longe(para, cPara);
  function trocar() {
    const f = atual === "ano" ? texto(ano) : formas[atual];
    if (!f) return;
    // parte de onde cada ponto está agora, mesmo no meio de outra troca
    const cs = Math.cos(u.giro.value),
      sn = Math.sin(u.giro.value);
    for (let i = 0; i < N; i++) {
      const x = suave(
          Math.max(
            0,
            Math.min(1, (u.k.value - sorte[i] * ATRASO) / (1 - ATRASO)),
          ),
        ),
        j = i * 3,
        a = para[j] - PALCO.x,
        b = para[j + 2] - PALCO.z;
      const q = [
        cs * a + sn * b + PALCO.x,
        para[j + 1],
        -sn * a + cs * b + PALCO.z,
      ];
      for (let e = 0; e < 3; e++) {
        de[j + e] += (q[e] - de[j + e]) * x;
        cDe[j + e] += (cPara[j + e] - cDe[j + e]) * x;
      }
    }
    f(para, cPara);
    for (const b of [aDe, aPara, aCDe, aCPara]) b.needsUpdate = true;
    u.k.value = 0;
    u.giro.value = atual === "estadio" ? -0.5 : 0;
    impulso = 0;
  }

  // ---------- o desafio: cartas como as do Match Moment ----------
  const cartas = new THREE.Group();
  cartas.name = "cartas";
  cartas.visible = false;
  sala.add(cartas);
  const CW = 480,
    CH = 640;
  JOGOS.forEach((j, i) => {
    const cv = document.createElement("canvas");
    cv.width = CW;
    cv.height = CH;
    const g = cv.getContext("2d"),
      t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const pinta = (estado) => {
      const verde = "#c8f135";
      g.fillStyle = estado === "erro" ? "#ff9c8a" : "#f3efe2";
      g.fillRect(0, 0, CW, CH);
      g.fillStyle = "#101510";
      g.fillRect(0, 0, CW, 116);
      g.textAlign = "center";
      g.fillStyle = verde;
      g.font = "700 46px Archivo, sans-serif";
      g.fillText(estado === "certo" ? j.data : "?? ??? ????", CW / 2, 76);
      g.fillStyle = "#101510";
      g.font = "800 150px Archivo, sans-serif";
      g.fillText(j.p, CW / 2, 370);
      g.font = "700 46px Archivo, sans-serif";
      g.fillText(j.a, CW / 2, 214);
      g.fillText(j.b, CW / 2, 462);
      g.font = "500 36px Archivo, sans-serif";
      g.fillText(`Final, ${j.onde}`, CW / 2, 568);
      g.strokeStyle = verde;
      g.lineWidth = 16;
      if (estado === "certo") g.strokeRect(8, 8, CW - 16, CH - 16);
      t.needsUpdate = true;
    };
    pinta();
    document.fonts
      ?.load("800 150px Archivo")
      .then(() => pinta(m.userData.ok && "certo"));
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.72),
      new THREE.MeshBasicMaterial({ map: t, toneMapped: false }),
    );
    m.position.set(PALCO.x + (i - 1) * 0.62, 1.2, PALCO.z + 0.25);
    m.rotation.y = -(i - 1) * 0.16;
    m.userData = { ano: j.ano, pinta, y: 1.2, sobe: 0 };
    cartas.add(m);
  });
  const ordem = JOGOS.map((j) => j.ano).sort();
  let feitos = 0,
    impulso = 0,
    visC = 0,
    sobC = null;

  return {
    // o palco pede penumbra na sala
    ativa: () => atual !== "longe",
    formar(q) {
      if (q === atual) return;
      if (q === "ano" && feitos === 3) {
        feitos = 0;
        ano = "?";
        cartas.children.forEach((m) => {
          m.userData.ok = false;
          m.userData.pinta();
        });
      }
      atual = q;
      trocar();
    },
    girar(d) {
      u.giro.value += d;
      impulso = d * 20;
    },
    alvo(raio) {
      sobC = null;
      if (atual === "ano") {
        const m = raio.intersectObjects(cartas.children, false)[0]?.object;
        if (!m || m.userData.ok) return null;
        sobC = m;
        return { que: "carta", carta: m, dica: "Este veio antes" };
      }
      if (atual === "estadio" && raio.ray.distanceToPoint(PALCO) < 0.9)
        return { que: "estadio", dica: "Arraste para girar" };
      return null;
    },
    escolher(m) {
      const d = m.userData;
      if (d.ok) return null;
      if (d.ano !== ordem[feitos]) {
        d.pinta("erro");
        setTimeout(() => d.pinta(), 700);
        return "Esse veio depois. Tente outro.";
      }
      d.ok = true;
      d.pinta("certo");
      feitos++;
      ano = String(d.ano);
      trocar();
      return feitos === 3
        ? "Acertou as três. No jogo tem mais."
        : "Certo. E depois?";
    },
    anima(dt, raio, alturaPx, fov) {
      const v = +(atual !== "longe");
      u.t.value += dt;
      u.k.value = Math.min(1, u.k.value + dt / DURA);
      u.ver.value += (v - u.ver.value) * (1 - Math.exp(-dt * 2));
      nuvem.visible = u.ver.value > 0.03;
      u.escala.value = alturaPx / (2 * Math.tan((fov * Math.PI) / 360));
      u.tam.value = (atual === "estadio" ? 0.0125 : 0.0115) * (leve ? 1.6 : 1);
      if (raio) {
        u.ro.value.copy(raio.ray.origin);
        u.rd.value.copy(raio.ray.direction);
      } else u.ro.value.set(0, 99, 0); // sem ponteiro, ninguém empurra a nuvem
      if (atual === "estadio") {
        u.giro.value += dt * 0.1 + impulso * dt;
        impulso *= Math.exp(-dt * 2.5);
      }
      visC += (+(atual === "ano") - visC) * (1 - Math.exp(-dt * 4));
      cartas.visible = visC > 0.02;
      cartas.children.forEach((m, i) => {
        const d = m.userData;
        d.sobe += (+(m === sobC) - d.sobe) * (1 - Math.exp(-dt * 10));
        m.scale.setScalar(Math.max(0.001, visC));
        m.position.y =
          d.y + Math.sin(u.t.value * 0.9 + i) * 0.012 + d.sobe * 0.04;
      });
    },
  };
}
