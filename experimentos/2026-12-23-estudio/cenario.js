// A linha de luz da parede escura, as fitas acesas da estante e as maquetes dos projetos. A parede, a estante e a luz delas
// vêm do Blender (estudio.py), com as medidas do parede.json. Coordenadas da parede (parede.js): x corre para a direita, y sobe e
// z sai dela.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { iluminar, lampada, penumbra, peso } from "./luz.js";
import MEDIDAS from "./parede.json";
import * as PECAS from "./pecas.js";

export function criarCenario({ raiz, sala, casca, latao, tela, borrao, leve }) {
  const SOL = new THREE.Vector3(0.45, 0.65, 0.6).normalize();
  // a maquete lê a luz de um ponto só da estante, e o volume vem da direção de cada face
  function banhar(geo) {
    const n = geo.attributes.normal,
      cor = new Float32Array(n.count * 3);
    for (let i = 0; i < n.count; i++) {
      const c =
        0.42 +
        0.68 *
          Math.max(
            0,
            n.getX(i) * SOL.x + n.getY(i) * SOL.y + n.getZ(i) * SOL.z,
          );
      cor.fill(c, i * 3, i * 3 + 3);
    }
    geo.setAttribute(
      "uv1",
      new THREE.BufferAttribute(new Float32Array(n.count * 2), 2),
    );
    geo.setAttribute("color", new THREE.BufferAttribute(cor, 3));
    return geo;
  }
  const naLuz = (g, geo, mais, mapas) => {
    const m = new THREE.Mesh(
      banhar(geo),
      iluminar(
        new THREE.MeshStandardMaterial({
          roughness: 0.6,
          vertexColors: true,
          ...mais,
        }),
        mapas,
      ),
    );
    g.add(m);
  };
  const bloco = (w, h, d, x, y, z) =>
    new THREE.BoxGeometry(w, h, d).translate(x, y, z);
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
  const CLARO = new THREE.Color("#ffe9c6");
  const aceso = new THREE.MeshBasicMaterial({
    color: CLARO,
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
  const { centro: CENTRO, lugares } = MEDIDAS[leve ? "cel" : "pc"],
    legenda = Object.fromEntries(
      Object.entries(lugares).map(([k, [x, y]]) => [k, [x, y + 0.04]]),
    );
  function montarParede(g) {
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
        // o clarão largo está gravado na parede; aqui fica só o miolo, fino demais para o mapa de luz
        [16, 10, 0.5],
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
    brilho(g, halo, LW, LH, X0 + LW / 2, Y1 - LH / 2, -0.006, 0.3, "#ffffff");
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

  // ---------- a estante: quatro projetos nos nichos e quatro em cima ----------
  const { W, A, H, D, E } = MEDIDAS.estante,
    PASSO = (W - E) / 4,
    // coluna, andar, e se tem tábua em cima
    em = (i, k) => [
      CENTRO - W / 2 + E / 2 + PASSO * (i + 0.5),
      A + k * H + E,
      D / 2 + 0.01,
      k === 0,
    ],
    itens = {
      estadio: em(0, 1),
      ito: em(1, 1),
      torcida: em(2, 1),
      radar: em(3, 1),
      tatica: em(0, 0),
      nexus: em(1, 0),
      terminal: em(2, 0),
      momento: em(3, 0),
    };
  const fitas = new THREE.Mesh(
    mergeGeometries(
      [0, 1, 2, 3].map((i) =>
        bloco(PASSO - E - 0.04, 0.007, 0.014, em(i, 0)[0], A + H - 0.004, 0.05),
      ),
    ),
    aceso,
  );

  // as maquetes novas ficam soltas na sala, como as que vieram do Blender, para a câmera e o toque as acharem igual
  function criarMaquetes({ mapas }) {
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
            mais,
            mapas,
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
  // cada maquete pega a luz gravada na madeira em que ela pisa
  function clarear(g, [x, y, z], malha) {
    const de = raiz.localToWorld(new THREE.Vector3(x, y + 0.05, z)),
      r = new THREE.Raycaster(de, new THREE.Vector3(0, -1, 0), 0, 0.2),
      { x: u, y: v } = r.intersectObject(malha, true)[0].uv1;
    g.traverse((m) => {
      const a = m.geometry?.attributes.uv1;
      if (!a) return;
      for (let i = 0; i < a.count; i++) a.setXY(i, u, v);
      a.needsUpdate = true;
    });
  }

  return {
    lugares,
    legenda,
    centro: CENTRO,
    itens,
    // quanto a estante anda em relação ao lugar em que saiu do Blender
    desvio: CENTRO - MEDIDAS.pc.centro,
    maquetes: (async () => {
      const armario = await casca,
        g = new THREE.Group();
      montarParede(g);
      raiz.add(g, fitas);
      sala.updateMatrixWorld(true);
      armario.malha.attach(fitas); // na visita Código a estante se mexe, e as fitas vão junto
      const r = criarMaquetes(armario);
      for (const [n, m] of Object.entries(r))
        clarear(m, itens[n], armario.malha);
      return r;
    })(),
    // as fitas baixam com a sala: a luz delas está gravada junto com a do resto
    anima() {
      const noite = peso.value.y * (1 - lampada.value);
      aceso.color
        .copy(CLARO)
        .multiplyScalar(Math.max(0.12, penumbra.value * (1 - 0.9 * noite)));
    },
  };
}
