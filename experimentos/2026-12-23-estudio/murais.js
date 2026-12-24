// Onde os crachás da carreira ficam pendurados, em cinco versões para escolher. As coordenadas são as da parede
// (parede.js): x corre para a direita, y sobe e z sai dela. As peças recebem a luz gravada na própria parede,
// e por isso o sol que entra pela janela passa por cima delas.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { iluminar } from "./luz.js";

export const MURAIS = ["ripado", "vitrines", "arcos", "escura", "painel"];
const PAREDE = -0.015; // a face da parede
const LADO = { x0: -4.6, x1: 3, alto: 3.3 };

export function criarMurais({ raiz, casca, veio, latao, tela, sombra }) {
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
  function banhar(geo) {
    const p = geo.attributes.position,
      n = geo.attributes.normal,
      uv = new Float32Array(p.count * 2),
      cor = new Float32Array(p.count * 3),
      { o, dx, dy } = base;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 1,
        y = p.getY(i) - 1.5,
        // só a frente recebe a luz inteira; o topo pega um pouco menos, e os lados ficam na sombra
        c = n.getZ(i) > 0.5 ? 1 : n.getY(i) > 0.5 ? 0.85 : 0.42;
      uv[i * 2] = o.x + dx.x * x + dy.x * y;
      uv[i * 2 + 1] = o.y + dx.y * x + dy.y * y;
      cor.fill(c, i * 3, i * 3 + 3);
    }
    geo.setAttribute("uv1", new THREE.BufferAttribute(uv, 2));
    geo.setAttribute("color", new THREE.BufferAttribute(cor, 3));
    return geo;
  }
  const naLuz = (g, geo, mais) => {
    const m = new THREE.Mesh(
      banhar(geo),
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
  const DEGRAUS = {
    kukac: [-2.35, 1.42],
    nata: [-1.0, 1.6],
    boticario: [0.74, 1.96],
  };
  const acima = (l, d) =>
    Object.fromEntries(Object.entries(l).map(([k, [x, y]]) => [k, [x, y + d]]));

  const MONTAR = {
    // painel de nogueira do chão até a altura de cada empresa, no mesmo ripado do aparador
    ripado(g) {
      const FAIXAS = [
          [-3.05, -1.69, 1.42 + 0.14],
          [-1.69, -0.16, 1.6 + 0.14],
          [-0.16, 1.62, 1.96 + 0.14],
        ],
        ripas = [],
        fundo = [];
      // o brilho some para cima e para os lados
      const subida = tela(256, 128, (c, w, h) => {
        c.fillStyle = "#000";
        c.fillRect(0, 0, w, h);
        c.filter = "blur(22px)";
        c.fillStyle = "#fff";
        c.fillRect(38, h - 26, w - 76, 60);
      });
      for (const [a, b, topo] of FAIXAS) {
        const n = Math.round((b - a) / 0.056),
          p = (b - a) / n;
        for (let i = 0; i < n; i++)
          ripas.push(
            comVeio(
              bloco(p * 0.66, topo, 0.032, a + p * (i + 0.5), topo / 2, 0.012),
              true,
            ),
          );
        fundo.push(
          bloco(
            b - a,
            topo - 0.012,
            0.012,
            (a + b) / 2,
            topo / 2,
            PAREDE + 0.006,
          ),
        );
        const led = new THREE.Mesh(
          bloco(b - a, 0.007, 0.012, (a + b) / 2, topo - 0.004, 0),
          aceso,
        );
        g.add(led);
        brilho(g, subida, b - a, 0.34, (a + b) / 2, topo + 0.17, -0.01, 0.22);
      }
      naLuz(g, mergeGeometries(fundo), { color: "#22150d" });
      naLuz(g, mergeGeometries(ripas), {
        map: veio,
        color: "#e8d2bd",
        roughness: 0.55,
      });
      return { lugares: DEGRAUS, legenda: acima(DEGRAUS, 0.17), recuo: 0.028 };
    },
    // uma caixa de madeira com luz própria para cada empresa, como peça de museu
    vitrines(g) {
      const L = {
          kukac: [-2.42, 1.56],
          nata: [-1.02, 1.74],
          boticario: [0.62, 2.0],
        },
        W = 1.0,
        H = 1.0,
        D = 0.15,
        E = 0.03,
        madeira = [];
      const linho = tela(512, 512, (c, w, h) => {
        c.fillStyle = "#5d4a39";
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 5000; i++) {
          c.fillStyle = `rgba(${Math.random() < 0.5 ? "30,20,12" : "190,160,128"},.07)`;
          const deitado = Math.random() < 0.5;
          c.fillRect(
            Math.random() * w,
            Math.random() * h,
            deitado ? 26 : 1,
            deitado ? 1 : 26,
          );
        }
        const luz = c.createRadialGradient(w / 2, -40, 20, w / 2, 0, h * 1.05);
        luz.addColorStop(0, "#ffe2b4f0");
        luz.addColorStop(0.45, "#f0bd7e80");
        luz.addColorStop(1, "#1a0f0890");
        c.fillStyle = luz;
        c.fillRect(0, 0, w, h);
      });
      for (const [x, y0] of Object.values(L)) {
        const y = y0 + 0.13 - H / 2,
          z = PAREDE + D / 2;
        sombra(g, W * 1.02, H * 1.02, x + 0.07, y - 0.1, -0.011, 0.6);
        madeira.push(
          comVeio(bloco(W, E, D, x, y + H / 2 - E / 2, z)),
          comVeio(bloco(W, E, D, x, y - H / 2 + E / 2, z)),
          comVeio(bloco(E, H - E * 2, D, x - W / 2 + E / 2, y, z), true),
          comVeio(bloco(E, H - E * 2, D, x + W / 2 - E / 2, y, z), true),
        );
        const f = new THREE.Mesh(
          new THREE.PlaneGeometry(W - E * 2, H - E * 2),
          new THREE.MeshBasicMaterial({ map: linho, toneMapped: false }),
        );
        f.position.set(x, y, -0.004);
        const led = new THREE.Mesh(
          bloco(W - E * 2.4, 0.008, 0.02, x, y + H / 2 - E - 0.004, 0.09),
          aceso,
        );
        g.add(f, led);
      }
      naLuz(g, mergeGeometries(madeira), {
        map: veio,
        color: "#ffe9d6",
        roughness: 0.5,
      });
      return { lugares: L, legenda: acima(L, 0.15), recuo: 0.002 };
    },
    // tinta na parede: um arco por empresa, cada um mais alto que o anterior
    arcos(g) {
      const COR = { kukac: "#e9ad10", nata: "#0d7f7b", boticario: "#173a63" },
        R = 0.47;
      for (const [k, [x, y]] of Object.entries(DEGRAUS)) {
        const s = new THREE.Shape(),
          ombro = y + 0.17 - R;
        s.moveTo(x - R, 0);
        s.lineTo(x + R, 0);
        s.lineTo(x + R, ombro);
        s.absarc(x, ombro, R, 0, Math.PI);
        s.lineTo(x - R, 0);
        naLuz(
          g,
          new THREE.ShapeGeometry(s, 48).translate(0, 0, PAREDE + 0.003),
          { color: COR[k], roughness: 0.9 },
        );
      }
      return {
        lugares: DEGRAUS,
        legenda: acima(DEGRAUS, 0.2),
        recuo: PAREDE + 0.003,
        fita: { kukac: "#0b0b0b", nata: "#08eddc", boticario: "#ffffff" },
      };
    },
    // a parede inteira escura, e a linha de luz sobe de uma empresa para a outra
    escura(g) {
      naLuz(
        g,
        new THREE.PlaneGeometry(LADO.x1 - LADO.x0, LADO.alto).translate(
          (LADO.x0 + LADO.x1) / 2,
          LADO.alto / 2,
          PAREDE + 0.003,
        ),
        { color: "#4a5f57", roughness: 0.92 },
      );
      const { kukac: a, nata: b, boticario: c } = DEGRAUS,
        m1 = -1.68,
        m2 = -0.13,
        pts = [
          [-3.05, a[1]],
          [m1, a[1]],
          [m1, b[1]],
          [m2, b[1]],
          [m2, c[1]],
          [1.6, c[1]],
        ],
        X0 = -3.7,
        Y1 = 2.6,
        LW = 5.9,
        LH = 1.9,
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
      brilho(
        g,
        halo,
        LW,
        LH,
        X0 + LW / 2,
        Y1 - LH / 2,
        -0.006,
        0.85,
        "#ffffff",
      );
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
      return { lugares: DEGRAUS, legenda: acima(DEGRAUS, 0.04), recuo: 0 };
    },
    // painel de madeira clara todo furado: os pinos mudam de lugar conforme a carreira anda
    painel(g) {
      const L = {
          kukac: [-2.3, 1.56],
          nata: [-0.95, 1.66],
          boticario: [0.6, 1.76],
        },
        x0 = -3.0,
        x1 = 1.3,
        y0 = 0.8,
        y1 = 1.9,
        w = x1 - x0,
        h = y1 - y0,
        // os nomes ficam todos na mesma linha, na parede, para não cair em cima dos furos
        emCima = Object.fromEntries(
          Object.entries(L).map(([k, [x]]) => [k, [x, y1 + 0.03]]),
        ),
        P = 0.05,
        E = 440;
      const furos = tela(w * E, h * E, (c, W, H) => {
        c.fillStyle = "#c9a67c";
        c.fillRect(0, 0, W, H);
        for (let i = 0; i < 420; i++) {
          const y = Math.random() * H;
          c.strokeStyle = `rgba(${Math.random() < 0.6 ? "120,80,42" : "235,205,165"},${0.04 + Math.random() * 0.12})`;
          c.lineWidth = 0.6 + Math.random() * 2.4;
          c.beginPath();
          c.moveTo(0, y);
          c.bezierCurveTo(W * 0.3, y + 16, W * 0.7, y - 16, W, y + 6);
          c.stroke();
        }
        for (let y = P; y < h - P / 2; y += P)
          for (let x = P; x < w - P / 2; x += P) {
            c.fillStyle = "#3a2513";
            c.beginPath();
            c.arc(x * E, y * E, 0.0072 * E, 0, 7);
            c.fill();
            c.strokeStyle = "#f2dcbc66";
            c.lineWidth = 1.2;
            c.beginPath();
            c.arc(x * E, y * E + 0.8, 0.0076 * E, 0.2, Math.PI - 0.2);
            c.stroke();
          }
      });
      furos.anisotropy = 16;
      const x = (x0 + x1) / 2,
        y = (y0 + y1) / 2;
      // a sombra é esticada demais para um borrão só: vai em faixa, embaixo e à direita
      const s = new THREE.Mesh(
        new THREE.PlaneGeometry(w + 0.16, h + 0.16),
        new THREE.MeshBasicMaterial({
          map: tela(1024, 340, (c, W, H) => {
            c.filter = "blur(11px)";
            c.fillStyle = "#fff";
            c.fillRect(20, 20, W - 40, H - 40);
          }),
          color: "#1a120b",
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
        }),
      );
      s.position.set(x + 0.05, y - 0.07, -0.012);
      g.add(s);
      naLuz(g, bloco(w, h, 0.018, x, y, 0.016), { map: furos, roughness: 0.6 });
      return { lugares: L, legenda: emCima, recuo: 0.026 };
    },
  };

  const prontos = {};
  return async (nome) => {
    if (!base) await acharLuz();
    if (prontos[nome]) return prontos[nome];
    const grupo = new THREE.Group(),
      m = MONTAR[nome](grupo);
    for (const [x, y] of Object.values(m.lugares)) pino(grupo, x, y, m.recuo);
    raiz.add(grupo);
    return (prontos[nome] = { ...m, grupo });
  };
}
