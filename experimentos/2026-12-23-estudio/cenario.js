// A parede escura com a linha de luz, e a estante com os projetos, em cinco versões para escolher. As coordenadas são as da
// parede (parede.js): x corre para a direita, y sobe e z sai dela. As peças recebem a luz gravada na própria parede,
// e por isso o sol que entra pela janela passa por cima delas.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { iluminar } from "./luz.js";
import * as PECAS from "./pecas.js";

export const MOVEIS = ["nichos", "baixa", "escada", "metal", "suspensa"];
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

  // ---------- as estantes: cada uma diz onde fica cada projeto e de onde a câmera olha ----------
  const MADEIRA = { map: veio, color: "#b39c88", roughness: 0.5 },
    ESCURO = { color: "#1c120b", roughness: 0.8 },
    FERRO = { color: "#17181a", roughness: 0.45, metalness: 0.4 },
    E = 0.034,
    D = 0.52;
  let papel = null;
  // o fundo iluminado de um nicho; x é o meio, y é o chão dele
  function nicho(g, x, y, w, h) {
    papel ??= tela(512, 200, (c, W, H) => {
      c.fillStyle = "#4a3a2d";
      c.fillRect(0, 0, W, H);
      const luz = c.createLinearGradient(0, 0, 0, H);
      luz.addColorStop(0, "#ffdca8");
      luz.addColorStop(0.35, "#d7a467b0");
      luz.addColorStop(1, "#2a1b1080");
      c.fillStyle = luz;
      c.fillRect(0, 0, W, H);
    });
    const f = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: papel, toneMapped: false }),
    );
    f.position.set(x, y + h / 2, 0.012);
    g.add(
      f,
      new THREE.Mesh(
        bloco(w - 0.04, 0.007, 0.014, x, y + h - 0.004, 0.05),
        aceso,
      ),
    );
  }
  // colunas de nichos lado a lado; cada coluna diz quantos andares tem
  function caixote(g, W, A, H, andares) {
    const n = andares.length,
      p = (W - E) / n,
      madeira = [],
      col = (i) => CENTRO - W / 2 + E / 2 + p * (i + 0.5),
      piso = (k) => A + k * H;
    andares.forEach((q, i) => {
      for (let k = 0; k <= q; k++) {
        // a tábua que passa por baixo da coluna vizinha já conta para as duas
        madeira.push(
          comVeio(bloco(p + E, E, D, col(i), piso(k) + E / 2, D / 2)),
        );
        if (k < q) nicho(g, col(i), piso(k) + E, p - E, H - E);
      }
      sombraNaParede(g, p, q * H, col(i), A + (q * H) / 2 - 0.05);
    });
    for (let i = 0; i <= n; i++) {
      const q = Math.max(andares[i - 1] ?? 0, andares[i] ?? 0);
      madeira.push(
        comVeio(
          bloco(
            E,
            q * H - 0.002,
            D - 0.004,
            CENTRO - W / 2 + E / 2 + p * i,
            A + (q * H) / 2 + E / 2,
            D / 2,
          ),
          true,
        ),
      );
    }
    naLuz(g, mergeGeometries(madeira), MADEIRA);
    naLuz(
      g,
      mergeGeometries(
        [-1, 1].map((s) =>
          bloco(0.05, A, D - 0.14, CENTRO + s * (W / 2 - 0.3), A / 2, D / 2),
        ),
      ),
      ESCURO,
    );
    contato(g, W, D * 1.1, CENTRO, 0, D / 2, 0.7);
    // o lugar de um projeto: coluna, andar, e se tem tábua em cima
    return (i, k) => [col(i), piso(k) + E, D / 2 + 0.01, k < andares[i]];
  }
  // tábua solta na parede, com luz por baixo
  function tabua(g, x, y, w, d = 0.42) {
    naLuz(g, comVeio(bloco(w, 0.05, d, x, y - 0.025, d / 2)), MADEIRA);
    g.add(
      new THREE.Mesh(bloco(w - 0.16, 0.007, 0.014, x, y - 0.054, 0.05), aceso),
    );
    brilho(g, clarao(), w + 0.3, 0.6, x, y - 0.2, -0.007, 0.55, "#ffffff");
  }
  let luzDaTabua = null;
  const clarao = () =>
    (luzDaTabua ??= tela(1024, 256, (c, W, H) => {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);
      c.filter = "blur(34px)";
      c.fillStyle = "#ffc480";
      c.fillRect(90, 60, W - 180, H - 160);
    }));

  const MONTAR = {
    // a que ele escolheu primeiro: seis nichos, com o tampo livre
    nichos(g) {
      const em = caixote(g, 3.6, 0.2, 0.443, [2, 2, 2]);
      return {
        itens: {
          estadio: em(0, 1),
          ito: em(1, 1),
          terminal: em(2, 1),
          tatica: em(0, 0),
          torcida: em(1, 0),
          radar: em(2, 0),
        },
        olho: { d: 3.5, alto: 0.5, cel: 2.4 },
      };
    },
    // um andar só, comprida: quatro dentro e quatro em cima
    baixa(g) {
      const em = caixote(g, 4.3, 0.16, 0.46, [1, 1, 1, 1]);
      return {
        itens: {
          estadio: em(0, 1),
          ito: em(1, 1),
          torcida: em(2, 1),
          radar: em(3, 1),
          tatica: em(0, 0),
          nexus: em(1, 0),
          terminal: em(2, 0),
          momento: em(3, 0),
        },
        olho: { d: 3.5, alto: 0.5, cel: 3.4 },
      };
    },
    // sobe um andar por coluna, no mesmo passo da linha de luz
    escada(g) {
      const em = caixote(g, 3.75, 0.16, 0.41, [1, 2, 3]);
      return {
        itens: {
          radar: em(0, 1),
          tatica: em(0, 0),
          torcida: em(1, 2),
          momento: em(1, 1),
          ito: em(1, 0),
          estadio: em(2, 3),
          nexus: em(2, 2),
          terminal: em(2, 1),
        },
        livros: em(2, 0),
        olho: { d: 3.65, alto: 0.56, cel: 2.7 },
      };
    },
    // estrutura fina de ferro, sem fundo: a parede aparece atrás
    metal(g) {
      const W = 3.9,
        P = W / 3,
        ANDAR = [0.24, 0.66, 1.08],
        ferro = [],
        x = (i) => CENTRO + (i - 1) * P,
        F = 0.022;
      for (let i = 0; i <= 3; i++) {
        const alto = i === 0 ? ANDAR[1] : ANDAR[2],
          px = CENTRO - W / 2 + i * P;
        for (const z of [0.03, D - 0.02])
          ferro.push(bloco(F, alto, F, px, alto / 2, z));
        for (const y of ANDAR.filter((a) => a <= alto))
          ferro.push(bloco(F, F, D - 0.05, px, y - 0.045, D / 2));
      }
      ANDAR.forEach((y, k) => {
        const w = k === 2 ? P * 2 : W,
          px = k === 2 ? CENTRO + P / 2 : CENTRO;
        naLuz(
          g,
          comVeio(bloco(w + 0.05, 0.034, D, px, y - 0.017, D / 2)),
          MADEIRA,
        );
        for (const z of [0.03, D - 0.02])
          ferro.push(bloco(w, F, F, px, y - 0.045, z));
        g.add(
          new THREE.Mesh(
            bloco(w - 0.1, 0.007, 0.012, px, y - 0.06, 0.06),
            aceso,
          ),
        );
        brilho(
          g,
          clarao(),
          w + 0.2,
          0.52,
          px,
          y - 0.19,
          -0.007,
          0.5,
          "#ffffff",
        );
      });
      naLuz(g, mergeGeometries(ferro), FERRO);
      contato(g, W, D, CENTRO, 0, D / 2, 0.5);
      const em = (i, k) => [x(i), ANDAR[k], D / 2, k < (i ? 2 : 1)];
      return {
        itens: {
          estadio: em(1, 2),
          radar: em(2, 2),
          torcida: em(0, 1),
          nexus: em(1, 1),
          terminal: em(2, 1),
          tatica: em(0, 0),
          momento: em(1, 0),
          ito: em(2, 0),
        },
        olho: { d: 3.6, alto: 0.5, cel: 2.8 },
      };
    },
    // duas tábuas soltas na parede, desencontradas; o chão fica livre
    suspensa(g) {
      const BAIXO = 0.44,
        CIMA = 0.94,
        W = 3.6,
        a = CENTRO - 0.3,
        b = CENTRO + 0.35;
      tabua(g, a, BAIXO, W);
      tabua(g, b, CIMA, W);
      contato(g, W, 0.5, a, 0, 0.25, 0.35);
      const em = (x, y, i, coberto) => [x + (i - 1.5) * 0.92, y, 0.22, coberto];
      return {
        itens: {
          estadio: em(b, CIMA, 0),
          nexus: em(b, CIMA, 1),
          tatica: em(b, CIMA, 2),
          ito: em(b, CIMA, 3),
          momento: em(a, BAIXO, 3, true),
          torcida: em(a, BAIXO, 2, true),
          radar: em(a, BAIXO, 1, true),
          terminal: em(a, BAIXO, 0, true),
        },
        olho: { d: 3.6, alto: 0.5, cel: 3.2 },
      };
    },
  };
  // o nicho que sobra na escada leva livros, como a estante do outro lado da sala
  function livros(g, [x, y, z]) {
    const cores = [
        "#3a0f0b",
        "#0c1522",
        "#6f6450",
        "#112216",
        "#4d3012",
        "#4b4741",
      ],
      pilhas = cores.map(() => []);
    let px = x - 0.42;
    for (let i = 0; i < 17; i++) {
      const w = 0.022 + ((i * 7) % 5) * 0.006,
        h = 0.2 + ((i * 11) % 6) * 0.018;
      pilhas[(i * 5) % 6].push(
        bloco(w - 0.002, h, 0.17, px + w / 2, y + h / 2, z),
      );
      px += w;
    }
    pilhas.forEach((p, i) =>
      naLuz(g, mergeGeometries(p), { color: cores[i], roughness: 0.7 }),
    );
  }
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
        if (feitos[nome].livros) livros(grupo, feitos[nome].livros);
        raiz.add(grupo);
      }
      if (atual) atual.grupo.visible = false;
      atual = feitos[nome];
      atual.grupo.visible = true;
      for (const [n, g] of Object.entries(maquetes)) {
        const l = atual.itens[n];
        // debaixo de uma tábua a luz é a da estante, e não a do sol na parede
        if (l) clarear(g, l[3] ? -2.2 : l[0], l[3] ? 1.2 : l[1] + 0.1);
      }
      return atual;
    },
  };
}
