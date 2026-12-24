// As maquetes dos projetos que não vieram do Blender. Cada uma nasce em volta do próprio pé, de frente para a sala.
import * as THREE from "three";

const caixa = (w, h, d, x = 0, y = 0, z = 0) =>
  new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const bola = (r, x, y, z) =>
  new THREE.SphereGeometry(r, 20, 14).translate(x, y, z);
const tubo = (r1, r2, h, x, y, z) =>
  new THREE.CylinderGeometry(r1, r2, h, 24).translate(x, y, z);

// quatro cartas presas num fio, em ordem: é a regra do jogo e a marca dele
export function ito({ peca, tela }) {
  const L = 0.23,
    ALTO = 0.31,
    fio = (x) => ALTO - 0.012 - 0.035 * (1 - (x / L) ** 2);
  peca([caixa(0.54, 0.024, 0.2, 0, 0.012, 0)], { color: "#241f4a" });
  peca(
    [-1, 1].map((s) => tubo(0.007, 0.007, ALTO, s * L, ALTO / 2, 0)),
    { color: "#6b4526" },
  );
  const curva = new THREE.CatmullRomCurve3(
    [-1, -0.5, 0, 0.5, 1].map((t) => new THREE.Vector3(t * L, fio(t * L), 0)),
  );
  peca([new THREE.TubeGeometry(curva, 40, 0.0032, 8)], { color: "#e8513a" });
  [7, 31, 58, 94].forEach((n, i) => {
    const x = -0.156 + i * 0.104,
      y = fio(x),
      cor = ["#4b7bec", "#f08a3c", "#3fb27f", "#e667a8"][i],
      t = tela(180, 250, (g, w, h) => {
        g.fillStyle = "#f7f1e3";
        g.fillRect(0, 0, w, h);
        g.fillStyle = cor;
        g.beginPath();
        g.arc(30, 32, 12, 0, 7);
        g.fill();
        g.fillStyle = "#16132e";
        g.font = "800 104px Archivo, sans-serif";
        g.textAlign = "center";
        g.fillText(n, w / 2, h * 0.68);
      }),
      torto = (g) =>
        g.rotateZ([0.05, -0.04, 0.03, -0.05][i]).translate(x, y, 0.006);
    peca(
      [torto(new THREE.PlaneGeometry(0.09, 0.125).translate(0, -0.058, 0.003))],
      {
        map: t,
      },
    );
    peca([torto(caixa(0.09, 0.125, 0.005, 0, -0.058, 0))], {
      color: "#e6dcc6",
    });
    peca([caixa(0.009, 0.028, 0.012, x, y + 0.002, 0.008)], {
      color: "#c59a63",
    });
  });
}

// um pedaço de arquibancada, e cada boneco é um torcedor na cadeira dele
export function torcida({ peca }) {
  const N = 9,
    degraus = [],
    cores = ["#f08a24", "#f5e9d0", "#1f6b46", "#2a2a2a"],
    gente = cores.map(() => []),
    peles = [[], []];
  for (let l = 0; l < 4; l++) {
    const h = 0.045 + l * 0.045,
      z = 0.105 - l * 0.07;
    degraus.push(caixa(0.5, h, 0.07, 0, h / 2, z));
    for (let i = 0; i < N; i++) {
      const s = (i * 7 + l * 5) % 11;
      if (s === 3) continue; // cadeira ainda vaga
      const x = (i - (N - 1) / 2) * 0.052,
        pulo = s % 4 === 0 ? 0.014 : 0;
      gente[(i + l * 2 + (s % 2)) % 4].push(
        tubo(0.012, 0.016, 0.042, x, h + 0.021 + pulo, z),
      );
      peles[s % 2].push(bola(0.0125, x, h + 0.053 + pulo, z));
    }
  }
  peca([caixa(0.54, 0.02, 0.32, 0, 0.01, 0)], { color: "#1b1512" });
  peca(degraus, { color: "#e8e1d4" });
  gente.forEach((g, i) => peca(g, { color: cores[i] }));
  peles.forEach((g, i) => peca(g, { color: ["#8a5534", "#d9a878"][i] }));
  const haste = tubo(0.003, 0.003, 0.2, 0.17, 0.27, -0.09);
  peca([haste], { color: "#c9b48a" });
  peca([caixa(0.11, 0.066, 0.003, 0.115, 0.335, -0.09)], { color: "#f08a24" });
}

// campo em quadrados e dois times: futebol por turnos
export function tatica({ peca, tela }) {
  const W = 0.5,
    D = 0.34;
  peca([caixa(W + 0.03, 0.03, D + 0.03, 0, 0.015, 0)], { color: "#3a2415" });
  const campo = tela(600, 408, (g, w, h) => {
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 6; j++) {
        g.fillStyle = (i + j) % 2 ? "#2f7a45" : "#38894f";
        g.fillRect((i * w) / 9, (j * h) / 6, w / 9 + 1, h / 6 + 1);
      }
    g.strokeStyle = "#eef5ea";
    g.lineWidth = 5;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.beginPath();
    g.moveTo(w / 2, 6);
    g.lineTo(w / 2, h - 6);
    g.stroke();
    g.beginPath();
    g.arc(w / 2, h / 2, 62, 0, 7);
    g.stroke();
    for (const x of [6, w - 86]) g.strokeRect(x, h / 2 - 90, 80, 180);
  });
  peca(
    [
      new THREE.PlaneGeometry(W, D)
        .rotateX(-Math.PI / 2)
        .translate(0, 0.031, 0),
    ],
    { map: campo },
  );
  const perfil = [
      [0.001, 0],
      [0.02, 0],
      [0.021, 0.008],
      [0.014, 0.016],
      [0.009, 0.05],
      [0.015, 0.056],
      [0.009, 0.062],
      [0.0165, 0.076],
      [0.013, 0.092],
      [0.001, 0.099],
    ].map(([r, y]) => new THREE.Vector2(r * 1.15, y * 1.15)),
    casa = (i, j) => [(i - 4) * (W / 9), (j - 2.5) * (D / 6)],
    time = (l) =>
      l.map(([i, j]) => {
        const [x, z] = casa(i, j);
        return new THREE.LatheGeometry(perfil, 24).translate(x, 0.031, z);
      });
  peca(
    time([
      [0, 3],
      [2, 1],
      [2, 4],
      [3, 2],
      [4, 4],
    ]),
    { color: "#e9b03a" },
  );
  peca(
    time([
      [8, 2],
      [6, 1],
      [6, 4],
      [5, 3],
    ]),
    { color: "#7c2438" },
  );
  const [bx, bz] = casa(4, 3);
  peca([bola(0.013, bx, 0.044, bz)], { color: "#ffffff" });
}

// a placa do limite e o carro que passou por ela
export function radar({ peca, tela }) {
  peca([caixa(0.5, 0.016, 0.22, 0, 0.008, 0)], { color: "#2b2b2d" });
  peca(
    [-2, -1, 0, 1, 2].map((i) =>
      caixa(0.05, 0.002, 0.007, i * 0.095, 0.017, 0.03),
    ),
    { color: "#f4d35e" },
  );
  peca([tubo(0.006, 0.006, 0.3, -0.14, 0.15, -0.07)], { color: "#a9a9ad" });
  const placa = tela(256, 256, (g, w) => {
    g.fillStyle = "#c81f2b";
    g.fillRect(0, 0, w, w);
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(w / 2, w / 2, 96, 0, 7);
    g.fill();
    g.fillStyle = "#111";
    g.font = "800 112px Archivo, sans-serif";
    g.textAlign = "center";
    g.fillText("60", w / 2, w / 2 + 40);
  });
  peca([new THREE.CircleGeometry(0.066, 48).translate(-0.14, 0.27, -0.058)], {
    map: placa,
  });
  peca(
    [
      new THREE.CylinderGeometry(0.066, 0.066, 0.008, 48)
        .rotateX(Math.PI / 2)
        .translate(-0.14, 0.27, -0.063),
    ],
    { color: "#8c8c90" },
  );
  peca(
    [
      caixa(0.17, 0.036, 0.074, 0.08, 0.046, 0.03),
      caixa(0.09, 0.032, 0.066, 0.072, 0.079, 0.03),
    ],
    { color: "#d8462f" },
  );
  peca([caixa(0.078, 0.02, 0.068, 0.072, 0.079, 0.03)], { color: "#1c2733" });
  peca(
    [0.028, 0.132].map((x) =>
      new THREE.CylinderGeometry(0.018, 0.018, 0.08, 20)
        .rotateX(Math.PI / 2)
        .translate(x, 0.033, 0.03),
    ),
    { color: "#111111" },
  );
}

// o cronômetro da partida: o jogo é pôr os lances na ordem do tempo
export function momento({ peca, tela }) {
  const R = 0.1,
    Y = 0.135;
  peca([caixa(0.26, 0.024, 0.15, 0, 0.012, 0)], { color: "#3a2415" });
  peca([caixa(0.07, 0.03, 0.06, 0, 0.034, 0)], { color: "#3a2415" });
  const disco = (r, h, z) =>
    new THREE.CylinderGeometry(r, r, h, 56)
      .rotateX(Math.PI / 2)
      .translate(0, Y, z);
  peca(
    [
      disco(R, 0.04, 0),
      tubo(0.012, 0.012, 0.03, 0, Y + R + 0.012, 0),
      tubo(0.02, 0.02, 0.018, 0, Y + R + 0.034, 0),
      tubo(0.009, 0.009, 0.026, 0, 0, 0)
        .rotateZ(-0.7)
        .translate(0.072, Y + 0.085, 0),
    ],
    { color: "#d9a441" },
  );
  const face = tela(512, 512, (g, w) => {
    const c = w / 2;
    g.fillStyle = "#f8f3e7";
    g.fillRect(0, 0, w, w);
    g.translate(c, c);
    g.strokeStyle = "#1b1b1f";
    for (let i = 0; i < 60; i++) {
      g.lineWidth = i % 5 ? 4 : 11;
      g.beginPath();
      g.moveTo(0, -236);
      g.lineTo(0, i % 5 ? -216 : -200);
      g.stroke();
      g.rotate(Math.PI / 30);
    }
    g.fillStyle = "#1b1b1f";
    g.font = "800 92px Archivo, sans-serif";
    g.textAlign = "center";
    g.fillText("90", 0, 130);
    g.rotate(0.75);
    g.strokeStyle = "#d8462f";
    g.lineWidth = 14;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0, 44);
    g.lineTo(0, -178);
    g.stroke();
    g.fillStyle = "#d8462f";
    g.beginPath();
    g.arc(0, 0, 22, 0, 7);
    g.fill();
  });
  peca([new THREE.CircleGeometry(R * 0.88, 56).translate(0, Y, 0.0215)], {
    map: face,
  });
}

// um centro e tudo que se liga a ele
export function nexus({ peca }) {
  const C = new THREE.Vector3(0, 0.185, 0),
    cores = ["#ffb27a", "#7fb2ff", "#7fd1a3"],
    pontas = cores.map(() => []),
    hastes = [];
  peca([tubo(0.09, 0.1, 0.022, 0, 0.011, 0)], { color: "#191c24" });
  hastes.push(tubo(0.006, 0.006, 0.13, 0, 0.085, 0));
  const N = 11;
  for (let i = 0; i < N; i++) {
    // espalha os pontos por igual numa esfera
    const y = 1 - (2 * (i + 0.5)) / N,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996,
      d = new THREE.Vector3(Math.cos(a) * r, y * 0.85, Math.sin(a) * r),
      l = 0.1 + (i % 3) * 0.012,
      p = C.clone().addScaledVector(d, l);
    if (p.y < 0.07) continue;
    pontas[i % 3].push(bola(0.013 + (i % 2) * 0.005, p.x, p.y, p.z));
    hastes.push(
      new THREE.CylinderGeometry(0.0022, 0.0022, l, 8)
        .applyQuaternion(
          new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            d.clone().normalize(),
          ),
        )
        .translate(...C.clone().lerp(p, 0.5).toArray()),
    );
  }
  peca([bola(0.04, C.x, C.y, C.z)], { color: "#fff1dc" });
  peca(hastes, { color: "#c9a56a" });
  pontas.forEach((g, i) => g.length && peca(g, { color: cores[i] }));
}
