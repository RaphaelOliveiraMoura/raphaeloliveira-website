// A parede escura com a linha de luz, e o móvel com os projetos, em quatro versões para escolher. As coordenadas são as da
// parede (parede.js): x corre para a direita, y sobe e z sai dela. As peças recebem a luz gravada na própria parede,
// e por isso o sol que entra pela janela passa por cima delas.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { iluminar } from "./luz.js";
import * as PECAS from "./pecas.js";

export const MOVEIS = ["aparador", "bancada", "pedestais", "estante"];
const PAREDE = -0.015; // a face da parede
const LADO = { x0: -4.6, x1: 3, alto: 3.3 };

export function criarCenario({ raiz, casca, veio, latao, tela, borrao, leve }) {
  let base = null;
  // a luz gravada mora num mapa: três pontos da parede bastam para achar o lugar de qualquer outro
  async function acharLuz() {
    const { malha, mapas } = await casca,
      ponto = (x, y) => {
        const de = raiz.localToWorld(new THREE.Vector3(x, y, 1)),
          r = new THREE.Raycaster(de, new THREE.Vector3(-1, 0, 0), 0, 1.5);
        return r.intersectObject(malha, true)[0].uv1;
      };
    const o = ponto(-1, 1.5),
      dx = ponto(0, 1.5).clone().sub(o),
      dy = ponto(-1, 2.5).clone().sub(o);
    base = { o, dx, dy, mapas };
  }
  const SOL = new THREE.Vector3(0.45, 0.65, 0.6).normalize();
  // peça grande lê a luz ponto a ponto; maquete lê a de um lugar só, e o volume vem da direção de cada face
  function banhar(geo, maquete) {
    const p = geo.attributes.position,
      n = geo.attributes.normal,
      uv = new Float32Array(p.count * 2),
      cor = new Float32Array(p.count * 3),
      { o, dx, dy } = base;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 1,
        y = p.getY(i) - 1.5,
        // só a frente recebe a luz inteira; o topo pega um pouco menos, e os lados ficam na sombra
        c = maquete
          ? 0.42 +
            0.68 *
              Math.max(
                0,
                n.getX(i) * SOL.x + n.getY(i) * SOL.y + n.getZ(i) * SOL.z,
              )
          : n.getZ(i) > 0.5
            ? 1
            : n.getY(i) > 0.5
              ? 0.9
              : 0.42;
      uv[i * 2] = o.x + dx.x * x + dy.x * y;
      uv[i * 2 + 1] = o.y + dx.y * x + dy.y * y;
      cor.fill(c, i * 3, i * 3 + 3);
    }
    geo.setAttribute("uv1", new THREE.BufferAttribute(uv, 2));
    geo.setAttribute("color", new THREE.BufferAttribute(cor, 3));
    return geo;
  }
  const naLuz = (g, geo, mais, maquete) => {
    const m = new THREE.Mesh(
      banhar(geo, maquete),
      iluminar(
        new THREE.MeshStandardMaterial({
          roughness: 0.7,
          vertexColors: true,
          ...mais,
        }),
        base.mapas,
      ),
    );
    g.add(m);
    return m;
  };
  const bloco = (w, h, d, x, y, z) =>
    new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  // o veio acompanha o lado comprido da peça
  function comVeio(geo, empe) {
    const p = geo.attributes.position,
      u = geo.attributes.uv,
      a = Math.random(),
      b = Math.random();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      if (empe) u.setXY(i, y * 0.6 + a, (x + z) * 2.2 + b);
      else u.setXY(i, x * 0.6 + a, (y + z) * 2.2 + b);
    }
    return geo;
  }
  const brilho = (g, map, w, h, x, y, z, forca, cor = "#ffd9a0") => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map,
        color: cor,
        transparent: true,
        opacity: forca,
        depthWrite: false,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const aceso = new THREE.MeshBasicMaterial({
    color: "#ffe9c6",
    toneMapped: false,
  });
  const pino = (g, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.1, 18).rotateX(Math.PI / 2),
      latao,
    );
    m.position.set(x, y, z + 0.05);
    const d = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.008, 28).rotateX(Math.PI / 2),
      latao,
    );
    d.position.set(x, y, z + 0.004);
    g.add(m, d);
  };
  // mancha de contato, deitada no chão ou no tampo
  const contato = (g, w, d, x, y, z, forca = 0.55) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 1.5, d * 1.5).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        map: borrao,
        color: "#0d0805",
        transparent: true,
        opacity: forca,
        depthWrite: false,
      }),
    );
    m.position.set(x, y + 0.002, z);
    g.add(m);
  };

  // no celular a parede cabe mais estreita, e o título desce até perto dela
  const CENTRO = leve ? -0.45 : 0.1,
    lugares = leve
      ? { kukac: [-1.9, 1.74], nata: [-0.5, 1.9], boticario: [0.95, 2.06] }
      : { kukac: [-1.5, 1.98], nata: [0.05, 2.17], boticario: [1.7, 2.36] },
    legenda = Object.fromEntries(
      Object.entries(lugares).map(([k, [x, y]]) => [k, [x, y + 0.04]]),
    );
  function montarParede(g) {
    naLuz(
      g,
      new THREE.PlaneGeometry(LADO.x1 - LADO.x0, LADO.alto).translate(
        (LADO.x0 + LADO.x1) / 2,
        LADO.alto / 2,
        PAREDE + 0.003,
      ),
      { color: "#4a5f57", roughness: 0.92 },
    );
    const { kukac: a, nata: b, boticario: c } = lugares,
      m1 = (a[0] + b[0]) / 2,
      m2 = (b[0] + c[0]) / 2,
      pts = [
        [a[0] - 0.75, a[1]],
        [m1, a[1]],
        [m1, b[1]],
        [m2, b[1]],
        [m2, c[1]],
        [c[0] + 0.8, c[1]],
      ],
      X0 = a[0] - 1.4,
      Y1 = c[1] + 0.65,
      LW = c[0] - a[0] + 2.85,
      LH = 1.7,
      E = 170;
    const halo = tela(LW * E, LH * E, (q) => {
      q.fillStyle = "#000";
      q.fillRect(0, 0, LW * E, LH * E);
      q.lineJoin = "round";
      q.globalCompositeOperation = "lighter";
      for (const [raio, larg, forca] of [
        [46, 40, 0.75],
        [16, 12, 0.7],
        [5, 5, 0.6],
      ]) {
        q.filter = `blur(${raio}px)`;
        q.strokeStyle = `rgba(255,196,128,${forca})`;
        q.lineWidth = larg;
        q.beginPath();
        pts.forEach(([x, y]) => q.lineTo((x - X0) * E, (Y1 - y) * E));
        q.stroke();
      }
    });
    brilho(g, halo, LW, LH, X0 + LW / 2, Y1 - LH / 2, -0.006, 0.85, "#ffffff");
    for (let i = 1; i < pts.length; i++) {
      const [xa, ya] = pts[i - 1],
        [xb, yb] = pts[i],
        t = 0.014;
      g.add(
        new THREE.Mesh(
          bloco(
            Math.abs(xb - xa) + t,
            Math.abs(yb - ya) + t,
            t,
            (xa + xb) / 2,
            (ya + yb) / 2,
            0.004,
          ),
          aceso,
        ),
      );
    }
    for (const [x, y] of Object.values(lugares)) pino(g, x, y, 0);
  }

  // ---------- os móveis: cada um diz onde fica cada projeto e de onde a câmera olha ----------
  const MADEIRA = { map: veio, color: "#b39c88", roughness: 0.5 },
    ESCURO = { color: "#1c120b", roughness: 0.8 };
  const fileira = (nomes, passo, y, z = 0.27) =>
    Object.fromEntries(
      nomes.map((n, i) => [
        n,
        [CENTRO + (i - (nomes.length - 1) / 2) * passo, y, z],
      ]),
    );
  const CINCO = ["estadio", "ito", "terminal", "tatica", "torcida"];
  const MONTAR = {
    // o aparador veio do Blender: aqui ele só anda para o centro dos crachás
    aparador(g) {
      contato(g, 2.5, 0.62, CENTRO, 0, 0.3, 0.75);
      sombraNaParede(g, 2.5, 0.72, CENTRO, 0.34);
      return {
        itens: fileira(["estadio", "terminal", "ito"], 0.74, 0.68, 0.29),
        olho: { d: 2.75, alto: 0.34, cel: 1.7 },
      };
    },
    // uma peça só, suspensa, com a mesma luz da parede por baixo
    bancada(g) {
      const W = 4.3,
        D = 0.52,
        A = 0.24,
        B = 0.66;
      const madeira = [
          comVeio(bloco(W, 0.036, D, CENTRO, B - 0.018, D / 2)),
          comVeio(bloco(W, 0.03, D, CENTRO, A + 0.015, D / 2)),
          comVeio(
            bloco(
              0.034,
              B - A - 0.066,
              D,
              CENTRO - W / 2 + 0.017,
              (A + B) / 2,
              D / 2,
            ),
            true,
          ),
          comVeio(
            bloco(
              0.034,
              B - A - 0.066,
              D,
              CENTRO + W / 2 - 0.017,
              (A + B) / 2,
              D / 2,
            ),
            true,
          ),
        ],
        n = 76,
        p = (W - 0.09) / n;
      for (let i = 0; i < n; i++)
        madeira.push(
          comVeio(
            bloco(
              p * 0.6,
              B - A - 0.072,
              0.022,
              CENTRO - W / 2 + 0.045 + p * (i + 0.5),
              (A + B) / 2,
              D - 0.03,
            ),
            true,
          ),
        );
      naLuz(g, mergeGeometries(madeira), MADEIRA);
      naLuz(
        g,
        bloco(
          W - 0.07,
          B - A - 0.06,
          D - 0.06,
          CENTRO,
          (A + B) / 2,
          D / 2 - 0.02,
        ),
        ESCURO,
      );
      luzPorBaixo(g, W, A, D);
      sombraNaParede(g, W, 0.5, CENTRO, 0.42);
      return {
        itens: fileira(CINCO, 0.86, B),
        olho: { d: 3.5, alto: 0.6, cel: 3.5 },
      };
    },
    // um pedestal por projeto, subindo no mesmo passo da linha de luz
    pedestais(g) {
      const itens = {},
        corpos = [],
        frisos = [];
      CINCO.forEach((n, i) => {
        const x = CENTRO + (i - 2) * 0.93,
          h = 0.56 + i * 0.09,
          w = n === "estadio" ? 0.68 : 0.6,
          d = 0.54;
        corpos.push(
          bloco(w, h - 0.05, d, x, 0.05 + (h - 0.05) / 2, d / 2 + 0.03),
        );
        frisos.push(bloco(w - 0.06, 0.05, d - 0.06, x, 0.025, d / 2 + 0.03));
        contato(g, w * 1.15, d * 1.15, x, 0, d / 2 + 0.05, 0.8);
        sombraNaParede(g, w, h, x - 0.05, h / 2 - 0.03);
        itens[n] = [x, h, d / 2 + 0.03];
      });
      naLuz(g, mergeGeometries(corpos), { color: "#d9d0c1", roughness: 0.85 });
      naLuz(g, mergeGeometries(frisos), ESCURO);
      return { itens, olho: { d: 3.65, alto: 0.44, cel: 3.4 } };
    },
    // seis nichos com luz própria: cabe mais projeto sem alongar o móvel
    estante(g) {
      const W = 3.6,
        D = 0.52,
        A = 0.2,
        B = 1.12,
        E = 0.034,
        meio = (A + B) / 2,
        madeira = [],
        itens = {},
        NOMES = ["estadio", "ito", "terminal", "tatica", "torcida", "radar"];
      for (const y of [A + E / 2, meio, B - E / 2])
        madeira.push(comVeio(bloco(W, E, D, CENTRO, y, D / 2)));
      for (let i = 0; i < 4; i++)
        madeira.push(
          comVeio(
            bloco(
              E,
              B - A - E,
              D - 0.004,
              CENTRO - W / 2 + E / 2 + (i * (W - E)) / 3,
              meio,
              D / 2,
            ),
            true,
          ),
        );
      const pes = [-1, 1].map((s) =>
        bloco(0.05, A, D - 0.14, CENTRO + s * (W / 2 - 0.3), A / 2, D / 2),
      );
      naLuz(g, mergeGeometries(madeira), MADEIRA);
      naLuz(g, mergeGeometries(pes), ESCURO);
      const fundo = tela(512, 200, (c, w, h) => {
        c.fillStyle = "#4a3a2d";
        c.fillRect(0, 0, w, h);
        const luz = c.createLinearGradient(0, 0, 0, h);
        luz.addColorStop(0, "#ffdca8");
        luz.addColorStop(0.35, "#d7a467b0");
        luz.addColorStop(1, "#2a1b1080");
        c.fillStyle = luz;
        c.fillRect(0, 0, w, h);
      });
      const nw = (W - E) / 3,
        nh = (B - A) / 2 - E;
      NOMES.forEach((n, i) => {
        const x = CENTRO + ((i % 3) - 1) * nw,
          chao = i < 3 ? meio + E / 2 : A + E,
          f = new THREE.Mesh(
            new THREE.PlaneGeometry(nw - E, nh),
            new THREE.MeshBasicMaterial({ map: fundo, toneMapped: false }),
          );
        f.position.set(x, chao + nh / 2, 0.012);
        const led = new THREE.Mesh(
          bloco(nw - E - 0.04, 0.007, 0.014, x, chao + nh - 0.004, 0.05),
          aceso,
        );
        g.add(f, led);
        itens[n] = [x, chao, D / 2 + 0.01];
      });
      contato(g, W, D * 1.1, CENTRO, 0, D / 2, 0.7);
      sombraNaParede(g, W, B - A, CENTRO, meio - 0.05);
      return {
        itens,
        nicho: true,
        olho: { d: 3.5, alto: 0.5, cel: 2.4 },
      };
    },
  };
  function sombraNaParede(g, w, h, x, y) {
    // esticada, a mancha comum viraria um borrão largo: esta tem a borda sempre do mesmo tamanho
    const F = 0.16,
      E = 100,
      m = new THREE.Mesh(
        new THREE.PlaneGeometry(w + F * 2, h + F * 2),
        new THREE.MeshBasicMaterial({
          map: tela((w + F * 2) * E, (h + F * 2) * E, (c, W, H) => {
            c.filter = "blur(7px)";
            c.fillStyle = "#fff";
            c.fillRect(F * E, F * E, W - F * 2 * E, H - F * 2 * E);
          }),
          color: "#070504",
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
        }),
      );
    m.position.set(x, y, -0.008);
    g.add(m);
  }
  function luzPorBaixo(g, w, y, d) {
    g.add(
      new THREE.Mesh(
        bloco(w - 0.2, 0.008, 0.016, CENTRO, y - 0.004, 0.1),
        aceso,
      ),
    );
    const halo = tela(1024, 256, (c, W, H) => {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);
      c.filter = "blur(34px)";
      c.fillStyle = "#ffc480";
      c.fillRect(90, 80, W - 180, H - 160);
    });
    contato(g, w * 0.98, d, CENTRO, 0, d / 2, 0.5);
    const chao = brilho(
      g,
      halo,
      w + 0.5,
      d + 0.9,
      CENTRO,
      0.006,
      d / 2,
      0.5,
      "#ffffff",
    );
    chao.rotation.x = -Math.PI / 2;
    brilho(g, halo, w + 0.4, 0.62, CENTRO, y - 0.12, -0.007, 0.5, "#ffffff");
  }

  // as maquetes novas ficam soltas na sala, como as que vieram do Blender, para a câmera e o toque as acharem igual
  function criarMaquetes() {
    const r = {};
    for (const [nome, monta] of Object.entries(PECAS)) {
      const g = new THREE.Group(),
        porTras = new THREE.Group();
      porTras.rotation.y = Math.PI / 2;
      g.add(porTras);
      contato(porTras, 0.6, 0.34, 0, 0, 0, 0.35);
      monta({
        tela,
        peca: (geos, mais) =>
          naLuz(
            porTras,
            geos.length > 1 ? mergeGeometries(geos) : geos[0],
            { roughness: 0.6, ...mais },
            true,
          ),
      });
      let tri = 0,
        mats = 0;
      g.traverse((m) => {
        if (!m.isMesh) return;
        m.userData.dono = nome;
        tri += (m.geometry.index ?? m.geometry.attributes.position).count / 3;
        mats++;
      });
      g.userData = { tri: Math.round(tri), mats };
      r[nome] = g;
    }
    return r;
  }
  // leva para a maquete a luz do lugar em que ela está
  function clarear(g, x, y) {
    const { o, dx, dy } = base,
      u = o.x + dx.x * (x + 1) + dy.x * (y - 1.5),
      v = o.y + dx.y * (x + 1) + dy.y * (y - 1.5);
    g.traverse((m) => {
      const a = m.geometry?.attributes.uv1;
      if (!a) return;
      for (let i = 0; i < a.count; i++) a.setXY(i, u, v);
      a.needsUpdate = true;
    });
  }

  const pronto = (async () => {
      await acharLuz();
      const g = new THREE.Group();
      montarParede(g);
      raiz.add(g);
      return criarMaquetes();
    })(),
    feitos = {};
  let atual = null;
  return {
    lugares,
    legenda,
    centro: CENTRO,
    maquetes: pronto,
    async movel(nome) {
      const maquetes = await pronto;
      if (!feitos[nome]) {
        const grupo = new THREE.Group();
        feitos[nome] = { nome, grupo, ...MONTAR[nome](grupo) };
        raiz.add(grupo);
      }
      if (atual) atual.grupo.visible = false;
      atual = feitos[nome];
      atual.grupo.visible = true;
      for (const [n, g] of Object.entries(maquetes)) {
        const l = atual.itens[n];
        // dentro do nicho a luz é a do nicho, e não a do sol na parede
        if (l)
          clarear(g, atual.nicho ? -2.2 : l[0], atual.nicho ? 1.2 : l[1] + 0.1);
      }
      return atual;
    },
  };
}
