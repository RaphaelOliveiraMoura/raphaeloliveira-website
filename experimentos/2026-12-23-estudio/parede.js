// A carreira na parede, agrupada por empresa e com a promoção à vista, em cinco versões para escolher:
// crachás (leque, vira, corrente) e quadros (letreiro, cartaz). As marcas vêm de marcas.mjs.
// Tudo é desenhado num plano de frente para a sala: x corre para a direita, y sobe e z sai da parede.
import * as THREE from "three";

import { EMPRESAS } from "./carreira.js";

export const VERSOES = ["leque", "vira", "corrente", "letreiro", "cartaz"];
// cargo 0 é o atual (o da promoção), 1 é o inicial
export const CARTAZES = {
  kukac: ["kukac-dev", "kukac-estagio"],
  nata: ["nata-lead", "nata-dev"],
  boticario: ["gb-lead", "gb-dev"],
};
const MARCA = {
  kukac: {
    logo: "kukac",
    simbolo: "kukac-simbolo",
    fundo: "#0b0b0b",
    antigo: "#26241d",
    tinta: "#ffffff",
    cor: "#f9be00",
    sobre: "#0b0b0b",
  },
  nata: {
    logo: "nata",
    simbolo: "nata-simbolo",
    fundo: "#070813",
    antigo: "#1d2b35",
    tinta: "#ffffff",
    cor: "#08eddc",
    sobre: "#070813",
  },
  boticario: {
    logo: "gb",
    simbolo: "gb-simbolo",
    fundo: "#ffffff",
    antigo: "#e3e8ee",
    tinta: "#001e3a",
    cor: "#ff4d00",
    sobre: "#ffffff",
  },
};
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

export function criarParede({ sala, base, leve }) {
  const raiz = new THREE.Group();
  raiz.position.set(-3.985, 0, 0);
  raiz.rotation.y = Math.PI / 2;
  sala.add(raiz);

  // ---------- materiais e peças comuns ----------
  const veio = tela(512, 128, (g, w, h) => {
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
  const impresso = (map, forca = 0.45, mais = {}) =>
    mat("#ffffff", 0.45, 0, {
      map,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: forca,
      ...mais,
    });
  // tinta de marca: não passa pela luz da sala, para a cor sair igual à do logo
  const tinta = (map, claro = "#e6e3df") =>
    new THREE.MeshBasicMaterial({
      map,
      color: claro,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
  const latao = mat("#b48c4c", 0.32, 1),
    nogueira = impresso(veio, 0.16),
    gesso = mat("#f1e9dc", 0.85, 0, {
      emissive: "#f1e9dc",
      emissiveIntensity: 0.38,
    });
  const borrao = tela(256, 256, (g) => {
    g.filter = "blur(18px)";
    g.fillStyle = "#fff";
    g.fillRect(46, 46, 164, 164);
  });
  const malha = (pai, geo, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    pai.add(o);
    return o;
  };
  const caixa = (pai, w, h, d, m, x = 0, y = 0, z = 0) =>
    malha(pai, new THREE.BoxGeometry(w, h, d), m, x, y, z);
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
  const sombra = (pai, w, h, x, y, z = 0.012, forca = 0.5) =>
    malha(
      pai,
      new THREE.PlaneGeometry(w * 1.56, h * 1.56),
      new THREE.MeshBasicMaterial({
        map: borrao,
        color: "#1a120b",
        transparent: true,
        opacity: forca,
        depthWrite: false,
      }),
      x,
      y,
      z,
    );
  function arredondado(w, h, r) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
    s.lineTo(w / 2, h / 2 - r);
    s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-w / 2, -h / 2 + r);
    s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
    return s;
  }
  function face(w, h, r) {
    const g = new THREE.ShapeGeometry(arredondado(w, h, r), 10),
      p = g.attributes.position,
      u = g.attributes.uv;
    for (let i = 0; i < p.count; i++)
      u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return g;
  }
  // um cartão com cantos redondos, impresso dos dois lados
  function cartao(pai, w, h, cor, frente, verso) {
    const g = new THREE.Group(),
      e = 0.009;
    pai.add(g);
    const corpo = new THREE.ExtrudeGeometry(arredondado(w, h, 0.02), {
      depth: e,
      bevelEnabled: false,
      curveSegments: 10,
    });
    corpo.translate(0, 0, -e / 2);
    malha(
      g,
      corpo,
      mat(cor, 0.5, 0, { emissive: cor, emissiveIntensity: 0.3 }),
    );
    malha(g, face(w, h, 0.02), tinta(frente), 0, 0, e / 2 + 0.0006);
    malha(
      g,
      face(w, h, 0.02),
      tinta(verso ?? frente),
      0,
      0,
      -e / 2 - 0.0006,
    ).rotation.y = Math.PI;
    return g;
  }

  // ---------- as marcas ----------
  const imagens = {};
  async function carregarMarcas() {
    const nomes = Object.values(MARCA).flatMap((m) => [m.logo, m.simbolo]);
    nomes.push("gb-branco");
    await Promise.all([
      ...nomes.map(async (n) => {
        const i = new Image();
        i.src = `${base}marcas/${n}.webp`;
        await i.decode();
        imagens[n] = i;
      }),
      ...[500, 600, 700].map((p) =>
        document.fonts?.load(`${p} 40px Archivo`).catch(() => {}),
      ),
    ]);
  }
  const poe = (g, nome, x, y, w) => {
    const i = imagens[nome],
      h = (w * i.height) / i.width;
    g.drawImage(i, x, y, w, h);
    return h;
  };
  const letra = (g, t, x, y, tam, peso = 600, max = 1e4) => {
    do g.font = `${peso} ${tam--}px Archivo, sans-serif`;
    while (g.measureText(t).width > max && tam > 14);
    g.fillText(t, x, y);
  };
  const SETA_CIMA = (g, x, y, t) => {
    g.beginPath();
    g.moveTo(x, y + t / 2);
    g.lineTo(x, y - t / 2);
    g.moveTo(x - t * 0.36, y - t * 0.14);
    g.lineTo(x, y - t / 2);
    g.lineTo(x + t * 0.36, y - t * 0.14);
    g.stroke();
  };
  const partes = (k, cargo) => {
    const e = EMPRESAS[k],
      c = e.cargos[cargo];
    return { m: MARCA[k], c, e };
  };
  // em pé: logo em cima, símbolo grande sangrando na direita, cargo embaixo
  function arteEmPe(k, cargo) {
    const { m, c } = partes(k, cargo);
    return tela(720, 1008, (g, W, H) => {
      g.fillStyle = cargo ? m.antigo : m.fundo;
      g.fillRect(0, 0, W, H);
      g.globalAlpha = cargo ? 0.28 : 1;
      const i = imagens[m.simbolo],
        lado = k === "kukac" ? 560 : 480;
      g.drawImage(
        i,
        W - lado * (k === "kukac" ? 0.8 : 0.72),
        250,
        lado,
        (lado * i.height) / i.width,
      );
      g.globalAlpha = 1;
      // o rasgo do cordão
      g.fillStyle = "#0005";
      g.beginPath();
      g.roundRect(W / 2 - 70, 34, 140, 26, 13);
      g.fill();
      poe(g, m.logo, 56, 108, k === "kukac" ? 300 : 390);
      const faixa = g.createLinearGradient(0, 560, 0, 720);
      faixa.addColorStop(0, `${cargo ? m.antigo : m.fundo}00`);
      faixa.addColorStop(1, cargo ? m.antigo : m.fundo);
      g.fillStyle = faixa;
      g.fillRect(0, 560, W, H - 560);
      g.fillStyle = m.tinta;
      letra(g, c.nome, 56, 800, 98, 700, W - 112);
      if (c.promo) {
        g.fillStyle = m.cor;
        g.beginPath();
        g.roundRect(56, 846, W - 112, 92, 46);
        g.fill();
        g.strokeStyle = g.fillStyle = m.sobre;
        g.lineWidth = 7;
        g.lineCap = g.lineJoin = "round";
        SETA_CIMA(g, 104, 892, 40);
        letra(g, c.promo, 142, 906, 40, 650, W - 230);
      } else {
        g.globalAlpha = 0.75;
        letra(g, c.breve, 56, 890, 46, 500);
      }
    });
  }
  // deitado, para a corrente
  function arteDeitada(k, cargo) {
    const { m, c } = partes(k, cargo);
    return tela(900, 520, (g, W, H) => {
      g.fillStyle = cargo ? m.antigo : m.fundo;
      g.fillRect(0, 0, W, H);
      const i = imagens[m.simbolo],
        h = 560;
      g.globalAlpha = cargo ? 0.25 : 1;
      g.drawImage(
        i,
        W - ((h * i.width) / i.height) * 0.72,
        -10,
        (h * i.width) / i.height,
        h,
      );
      g.globalAlpha = 1;
      const f = g.createLinearGradient(W * 0.42, 0, W * 0.8, 0);
      f.addColorStop(0, cargo ? m.antigo : m.fundo);
      f.addColorStop(1, `${cargo ? m.antigo : m.fundo}00`);
      g.fillStyle = f;
      g.fillRect(0, 0, W, H);
      poe(g, m.logo, 48, 62, k === "kukac" ? 230 : 310);
      g.fillStyle = m.tinta;
      letra(g, c.nome, 48, 390, 88, 700, 610);
      g.globalAlpha = 0.8;
      letra(g, c.breve, 48, 452, 40, 500);
    });
  }
  const arteFita = (k) =>
    tela(64, 256, (g, W, H) => {
      const m = MARCA[k];
      g.fillStyle = k === "boticario" ? "#001e3a" : m.cor;
      g.fillRect(0, 0, W, H);
      if (k !== "boticario") return;
      ["#ff4d00", "#d2da00", "#7bc121", "#009cda"].forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(i * 16, 0, 16, 26);
      });
    });
  const plaquinha = (texto, w = 768, h = 128, aceso = false) =>
    tela(w, h, (g) => {
      const f = g.createLinearGradient(0, 0, w, h);
      f.addColorStop(0, aceso ? "#f3cf8c" : "#c79f5e");
      f.addColorStop(0.5, aceso ? "#ffe3ac" : "#dcb877");
      f.addColorStop(1, aceso ? "#e9bf78" : "#b98f4d");
      g.fillStyle = f;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#2a1b0c";
      g.textAlign = "center";
      const [a, b] = texto;
      if (b) {
        letra(g, a, w / 2, h * 0.47, h * 0.34, 700, w - 50);
        letra(g, b, w / 2, h * 0.8, h * 0.24, 550, w - 50);
      } else letra(g, a, w / 2, h * 0.64, h * 0.4, 700, w - 60);
    });

  const grupos = {},
    pecas = {},
    LEGENDA = {},
    LUGARES = [
      ["kukac", -2.35, 1.42],
      ["nata", -1.0, 1.6],
      ["boticario", 0.74, 1.96],
    ];
  for (const v of VERSOES) {
    grupos[v] = new THREE.Group();
    grupos[v].visible = false;
    raiz.add(grupos[v]);
    LEGENDA[v] = {};
  }
  const cordao = (pai, k, comp) => {
    const m = tinta(arteFita(k), "#cfcac4");
    for (const s of [-1, 1]) {
      const f = malha(
        pai,
        new THREE.PlaneGeometry(0.022, comp * 1.03),
        m,
        s * 0.022,
        -comp / 2,
        s * 0.002,
      );
      f.rotation.z = -s * 0.15 * (0.15 / comp);
    }
    caixa(pai, 0.05, 0.034, 0.014, latao, 0, -comp - 0.004, 0);
  };

  // ---------- crachás ----------
  const crachas = [];
  const CW = 0.42,
    CH = 0.588,
    CORDA = 0.13;
  function novoCracha(v, k, x, y) {
    const pivo = new THREE.Group();
    pivo.position.set(x, y - 0.012, 0.075);
    grupos[v].add(pivo);
    pivo.userData = { k, cargo: 0 };
    const c = { v, k, x, pivo, ang: 0, vel: 0, giro: 0, puxa: 0, fase: x * 3 };
    crachas.push(c);
    return c;
  }
  function montarLeque() {
    for (const [k, x, y] of LUGARES) {
      const c = novoCracha("leque", k, x, y);
      cordao(c.pivo, k, CORDA);
      c.s = sombra(grupos.leque, CW, CH, x, y - CORDA - CH / 2 - 0.04);
      c.cartas = [0, 1].map((cargo) => {
        // cada cartão gira em volta do prendedor
        const eixo = new THREE.Group();
        eixo.position.y = -CORDA;
        c.pivo.add(eixo);
        eixo.userData = { k, cargo };
        const g = cartao(
          eixo,
          CW,
          CH,
          cargo ? MARCA[k].antigo : MARCA[k].fundo,
          arteEmPe(k, cargo),
        );
        g.position.y = -CH / 2 - 0.006;
        return eixo;
      });
      pecas[`leque/${k}`] = { x, y: y - 0.42, z: 0.1, w: 1.04, h: 0.82 };
      LEGENDA.leque[k] = [x, y + (k === "boticario" ? 0.16 : 0.05)];
    }
  }
  function montarVira() {
    for (const [k, x, y] of LUGARES) {
      const c = novoCracha("vira", k, x, y);
      cordao(c.pivo, k, CORDA);
      c.s = sombra(grupos.vira, CW, CH, x + 0.03, y - CORDA - CH / 2 - 0.04);
      c.carta = cartao(
        c.pivo,
        CW,
        CH,
        MARCA[k].fundo,
        arteEmPe(k, 0),
        arteEmPe(k, 1),
      );
      c.carta.position.y = -CORDA - CH / 2 - 0.006;
      pecas[`vira/${k}`] = { x, y: y - 0.42, z: 0.1, w: 0.56, h: 0.8 };
      LEGENDA.vira[k] = [x, y + (k === "boticario" ? 0.16 : 0.05)];
    }
  }
  function montarCorrente() {
    const W = 0.5,
      H = 0.289,
      VAO = 0.105;
    for (const [k, x, y] of LUGARES) {
      const c = novoCracha("corrente", k, x, y),
        { c: atual } = partes(k, 0);
      cordao(c.pivo, k, 0.08);
      const g = cartao(c.pivo, W, H, MARCA[k].fundo, arteDeitada(k, 0));
      g.position.y = -0.08 - H / 2 - 0.006;
      g.userData = { k, cargo: 0 };
      // o cargo inicial pende do atual, com a plaquinha da promoção no meio
      const elo = new THREE.Group();
      elo.position.y = -0.08 - H - 0.006;
      c.pivo.add(elo);
      c.elo = elo;
      for (const s of [-1, 1])
        cano(
          elo,
          [s * W * 0.36, 0.012, 0],
          [s * W * 0.36, -VAO - 0.012, 0],
          0.0035,
          latao,
        );
      const p = malha(
        elo,
        face(0.4, 0.06, 0.03),
        impresso(plaquinha([atual.promo], 800, 120), 0.4),
        0,
        -VAO / 2,
        0.006,
      );
      p.userData = { k, cargo: 0 };
      const b = cartao(elo, W, H, MARCA[k].antigo, arteDeitada(k, 1));
      b.position.y = -VAO - H / 2;
      b.userData = { k, cargo: 1 };
      c.s = sombra(
        grupos.corrente,
        W,
        H * 2 + VAO,
        x + 0.03,
        y - 0.08 - H - VAO / 2 - 0.04,
      );
      pecas[`corrente/${k}`] = { x, y: y - 0.41, z: 0.1, w: 0.62, h: 0.84 };
      LEGENDA.corrente[k] = [x, y + (k === "boticario" ? 0.16 : 0.05)];
    }
  }

  // ---------- quadros ----------
  const quadros = [];
  function moldura(v, x, y, w, h, z = 0.13, b = 0.028) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    grupos[v].add(g);
    sombra(grupos[v], w, h, x + 0.04, y - 0.06, 0.012, 0.6);
    caixa(g, w + b, b, 0.06, nogueira, 0, h / 2, 0);
    caixa(g, w + b, b, 0.06, nogueira, 0, -h / 2, 0);
    caixa(g, b, h - b, 0.06, nogueira, -w / 2, 0, 0);
    caixa(g, b, h - b, 0.06, nogueira, w / 2, 0, 0);
    return g;
  }
  const luminaria = (g, w, h) => {
    cano(g, [0, h / 2, 0], [0, h / 2 + 0.06, 0.1], 0.005, latao);
    cano(
      g,
      [-w * 0.17, h / 2 + 0.06, 0.105],
      [w * 0.17, h / 2 + 0.06, 0.105],
      0.012,
      latao,
    );
  };
  function montarLetreiro() {
    const TAM = {
        kukac: [1.0, 0.56],
        nata: [1.12, 0.62],
        boticario: [1.44, 0.74],
      },
      ALTO = { kukac: 1.44, nata: 1.72, boticario: 2.13 };
    for (const [k, x] of LUGARES) {
      const [w, h] = TAM[k],
        y = ALTO[k],
        m = MARCA[k],
        g = moldura("letreiro", x, y, w, h);
      g.userData = { k, cargo: 0 };
      luminaria(g, w, h);
      malha(
        g,
        new THREE.PlaneGeometry(w, h),
        tinta(
          tela(640, 360, (q, W, H) => {
            const f = q.createRadialGradient(
              W / 2,
              H * 0.3,
              20,
              W / 2,
              H / 2,
              W * 0.62,
            );
            f.addColorStop(
              0,
              { kukac: "#3a2d02", nata: "#0d4247", boticario: "#ffffff" }[k],
            );
            f.addColorStop(1, k === "boticario" ? "#e4eaf0" : m.fundo);
            q.fillStyle = f;
            q.fillRect(0, 0, W, H);
          }),
          "#d6d2cc",
        ),
        0,
        0,
        -0.02,
      );
      // o logo ganha corpo com fatias empilhadas, e só a da frente leva a cor cheia
      const i = imagens[m.logo],
        t = new THREE.Texture(i);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
      const lw = w * (k === "kukac" ? 0.66 : 0.76),
        geo = new THREE.PlaneGeometry(lw, (lw * i.height) / i.width),
        lado = new THREE.MeshBasicMaterial({
          map: t,
          alphaTest: 0.5,
          toneMapped: false,
          color: "#8f8f8f",
        }),
        frente = new THREE.MeshBasicMaterial({
          map: t,
          transparent: true,
          alphaTest: 0.08,
          toneMapped: false,
        }),
        rastro = new THREE.MeshBasicMaterial({
          map: t,
          transparent: true,
          opacity: 0.22,
          color: "#000000",
          depthWrite: false,
        });
      malha(g, geo, rastro, 0.012, -0.018, -0.017);
      for (let n = 0; n < 12; n++)
        malha(g, geo, lado, 0, 0, -0.012 + n * 0.0022);
      malha(g, geo, frente, 0, 0, 0.0145);
      // uma plaqueta de latão por cargo; a da promoção fica um degrau acima
      const placas = [1, 0].map((cargo, n) => {
        const { c } = partes(k, cargo),
          pw = w * 0.47,
          px = (n ? 1 : -1) * w * 0.262,
          py = -h / 2 - (n ? 0.095 : 0.135),
          [apagada, acesa] = [false, true].map((a) =>
            impresso(plaquinha([c.nome, c.breve], 640, 190, a), a ? 0.75 : 0.3),
          ),
          p = malha(g, face(pw, 0.12, 0.008), apagada, px, py, -0.09);
        caixa(g, pw, 0.12, 0.012, latao, px, py, -0.0975);
        p.userData = { k, cargo };
        return { p, cargo, apagada, acesa };
      });
      quadros.push({ v: "letreiro", k, g, placas });
      pecas[`letreiro/${k}`] = { x, y: y - 0.09, z: 0.13, w, h: h + 0.26 };
      LEGENDA.letreiro[k] = null;
    }
  }
  function montarCartaz() {
    const tl = new THREE.TextureLoader();
    for (const [k, x0] of [
      ["kukac", leve ? -2.2 : -2.42],
      ["nata", leve ? -0.98 : -1.03],
      ["boticario", leve ? 0.35 : 0.44],
    ]) {
      const f =
          { kukac: 0.92, nata: 1, boticario: 1.12 }[k] * (leve ? 0.88 : 1),
        chao = { kukac: 1.1, nata: 1.3, boticario: 1.58 }[k],
        P = [0.46 * f, 0.345 * f],
        G = [0.76 * f, 0.57 * f],
        vao = 0.075,
        total = P[0] + G[0] + vao;
      // o cargo inicial é o quadro menor; o da promoção é maior e sobe
      const itens = [
        [1, P, x0 - total / 2 + P[0] / 2, chao + P[1] / 2],
        [0, G, x0 + total / 2 - G[0] / 2, chao + 0.1 + G[1] / 2],
      ];
      for (const [cargo, [w, h], x, y] of itens) {
        const g = moldura("cartaz", x, y, w, h, 0.12, 0.022);
        g.userData = { k, cargo };
        if (!cargo) luminaria(g, w, h);
        malha(g, new THREE.PlaneGeometry(w, h), gesso, 0, 0, -0.014);
        const iw = w - 0.075 * f,
          ih = h - 0.075 * f,
          t = tl.load(`${base}marcas/cartaz-${CARTAZES[k][cargo]}.webp`);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        const m = new THREE.ShaderMaterial({
          uniforms: {
            a: { value: t },
            desvio: { value: new THREE.Vector2() },
            corte: { value: iw / ih / (16 / 9) },
          },
          vertexShader:
            "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
          fragmentShader: `varying vec2 vUv; uniform sampler2D a; uniform float corte; uniform vec2 desvio;
            void main(){ vec2 u = vec2(1. - corte * .97 + (vUv.x - .02) * corte * .94, .03 + vUv.y * .94) + desvio;
            gl_FragColor = vec4(texture2D(a, clamp(u, 0., 1.)).rgb, 1.);
            #include <colorspace_fragment>
            }`,
          toneMapped: false,
        });
        malha(g, new THREE.PlaneGeometry(iw, ih), m, 0, 0, -0.01);
        const { c } = partes(k, cargo),
          pw = cargo ? w * 0.9 : w * 0.74;
        malha(
          g,
          face(pw, 0.075, 0.006),
          impresso(plaquinha([c.nome, c.promo ?? c.breve], 768, 170), 0.45),
          0,
          -h / 2 - 0.075,
          -0.095,
        );
        quadros.push({ v: "cartaz", k, cargo, g, m });
        pecas[`cartaz/${k}/${cargo}`] = { x, y, z: 0.12, w, h };
      }
      LEGENDA.cartaz[k] = [x0, chao - 0.13];
    }
  }

  const MONTAR = {
    leque: montarLeque,
    vira: montarVira,
    corrente: montarCorrente,
    letreiro: montarLetreiro,
    cartaz: montarCartaz,
  };
  const prontos = new Set();
  let atual = "",
    aberto = null,
    sob = null,
    T = 0,
    ultimoX = null,
    marcas = null;

  function acha(raio) {
    const g = grupos[atual];
    if (!g) return null;
    let o = raio
      .intersectObject(g, true)
      .find((h) => h.object.material.depthWrite)?.object;
    while (o && !o.userData.k) o = o.parent;
    if (!o) return null;
    const { k, cargo } = o.userData;
    // no crachá que vira, o cargo é o do lado que está de frente
    if (atual === "vira" && aberto?.k === k) return { k, cargo: aberto.cargo };
    return { k, cargo };
  }
  return {
    async trocar(v) {
      atual = v;
      marcas ??= carregarMarcas();
      await marcas;
      if (!prontos.has(v)) {
        prontos.add(v);
        MONTAR[v]();
      }
      for (const x of VERSOES) grupos[x].visible = x === atual;
    },
    alvo: acha,
    // onde fica o nome da empresa; nulo quando o logo já diz tudo
    legenda: (k) => LEGENDA[atual]?.[k],
    abrir(k, cargo) {
      const novo = aberto?.k !== k || aberto.cargo !== cargo;
      aberto = { k, cargo };
      for (const c of crachas) {
        c.puxa = 0;
        if (novo && c.k === k) c.vel += cargo ? -0.9 : 0.9;
      }
    },
    fechar() {
      aberto = null;
      for (const c of crachas) c.puxa = 0;
    },
    girar(dx) {
      const c = crachas.find((x) => x.v === atual && x.k === aberto?.k);
      if (c) c.puxa += dx;
    },
    // posição e mira da câmera para a peça aberta, já deixando o lugar do painel
    camera(k, cargo, aspecto, v, P, M) {
      const p = pecas[`${atual}/${k}/${cargo}`] ?? pecas[`${atual}/${k}`];
      if (!p) return false;
      const alto = 2 * Math.tan(((v / 2) * Math.PI) / 180),
        largo = alto * aspecto,
        d = Math.max(
          p.w / (largo * (leve ? 0.84 : 0.5)),
          p.h / (alto * (leve ? 0.29 : 0.66)),
        ),
        lado = leve ? 0 : largo * d * 0.17,
        sobe = alto * d * (leve ? 0.245 : 0.02),
        x = -3.985 + p.z;
      P.set(x + d, p.y + (leve ? 0 : 0.03), -(p.x + lado * 0.6));
      M.set(x, p.y - sobe, -(p.x + lado));
      return true;
    },
    anima(dt, raio, ptr, visivel) {
      T += dt;
      if (!grupos[atual]?.visible || !visivel) return;
      sob = raio ? acha(raio) : null;
      const vx = ultimoX === null ? 0 : (ptr.x - ultimoX) / Math.max(dt, 0.008);
      ultimoX = ptr.x;
      for (const c of crachas) {
        if (c.v !== atual) continue;
        const meu = aberto?.k === c.k,
          cargo = meu ? aberto.cargo : 0,
          aponta = !aberto && sob?.k === c.k;
        // pêndulo: o ponteiro empurra na direção em que passa
        if (sob?.k === c.k) c.vel += Math.max(-3, Math.min(3, vx)) * dt * 8;
        c.vel += Math.sin(T * 0.9 + c.fase) * dt * 0.1;
        c.vel += (-c.ang * 22 - c.vel * 1.5) * dt;
        c.ang = Math.max(-0.45, Math.min(0.45, c.ang + c.vel * dt));
        c.pivo.rotation.z = c.ang;
        c.s.position.x = c.x + 0.03 + c.ang * 0.35;
        c.pivo.position.z +=
          ((meu ? 0.2 : 0.075) - c.pivo.position.z) * suave(dt, 5);
        if (c.cartas)
          c.cartas.forEach((eixo, i) => {
            // o cargo aberto vem para a frente, e o outro abre para o lado dele
            const frente = i === cargo,
              ang = frente
                ? (i ? -1 : 1) * (meu ? 0.05 : 0.04)
                : (i ? -1 : 1) * (meu ? 0.3 : aponta ? 0.32 : 0.2),
              q = suave(dt, 6);
            eixo.rotation.z += (ang - eixo.rotation.z) * q;
            eixo.position.x +=
              ((frente || !meu ? 0 : i ? -0.2 : 0.2) - eixo.position.x) * q;
            eixo.position.z += ((frente ? 0.02 : 0) - eixo.position.z) * q;
            eixo.rotation.y +=
              ((frente ? Math.max(-0.7, Math.min(0.7, c.puxa)) : 0) -
                eixo.rotation.y) *
              q;
          });
        if (c.carta) {
          // apontar já espia o outro lado
          const alvo = (cargo ? Math.PI : 0) + c.puxa + (aponta ? 0.5 : 0);
          c.giro += (alvo - c.giro) * suave(dt, 5);
          c.carta.rotation.y = c.giro + c.vel * 0.05;
        }
        if (c.elo) {
          c.elo.rotation.z = -c.ang * 0.55 - c.vel * 0.07;
          c.pivo.rotation.y +=
            (Math.max(-0.7, Math.min(0.7, c.puxa)) - c.pivo.rotation.y) *
            suave(dt, 6);
        }
      }
      for (const q of quadros) {
        if (q.v !== atual) continue;
        const aponta =
          !aberto &&
          sob?.k === q.k &&
          (q.cargo === undefined || sob.cargo === q.cargo);
        q.g.position.z +=
          ((aponta ? 0.17 : 0.125) - q.g.position.z) * suave(dt, 8);
        q.g.rotation.set(-ptr.y * 0.02, ptr.x * 0.03, 0);
        q.m?.uniforms.desvio.value.set(ptr.x * 0.014, ptr.y * 0.014);
        q.placas?.forEach((p) => {
          const acesa =
            aberto?.k === q.k
              ? aberto.cargo === p.cargo
              : aponta && sob.cargo === p.cargo;
          p.p.material = acesa ? p.acesa : p.apagada;
        });
      }
    },
  };
}
