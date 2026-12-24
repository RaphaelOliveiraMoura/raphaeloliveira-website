// A carreira na parede, agrupada por empresa: dois crachás no mesmo cordão, com a promoção à vista. As marcas vêm de
// marcas.mjs, e o lugar onde os crachás ficam pendurados vem de murais.js.
// Tudo é desenhado num plano de frente para a sala: x corre para a direita, y sobe e z sai da parede.
import * as THREE from "three";

import { EMPRESAS } from "./carreira.js";
import { criarMurais } from "./murais.js";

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

export function criarParede({ sala, base, leve, casca }) {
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
  veio.wrapS = veio.wrapT = THREE.RepeatWrapping;
  // tinta de marca: não passa pela luz da sala, para a cor sair igual à do logo
  const tinta = (map, claro = "#e6e3df") =>
    new THREE.MeshBasicMaterial({
      map,
      color: claro,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
  const latao = mat("#b48c4c", 0.32, 1);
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
  const arteFita = (k, cor) =>
    tela(64, 256, (g, W, H) => {
      const m = MARCA[k];
      g.fillStyle = cor ?? (k === "boticario" ? "#001e3a" : m.cor);
      g.fillRect(0, 0, W, H);
      if (k !== "boticario") return;
      ["#ff4d00", "#d2da00", "#7bc121", "#009cda"].forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(i * 16, 0, 16, 26);
      });
    });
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
    return m;
  };

  // ---------- crachás ----------
  const crachas = [];
  const CW = 0.42,
    CH = 0.588,
    CORDA = 0.13;
  const crachasProntos = new THREE.Group();
  raiz.add(crachasProntos);
  function montarCrachas() {
    for (const k of Object.keys(MARCA)) {
      const pivo = new THREE.Group();
      pivo.userData = { k, cargo: 0 };
      crachasProntos.add(pivo);
      const c = {
        k,
        x: 0,
        pivo,
        ang: 0,
        vel: 0,
        puxa: 0,
        fase: crachas.length * 3,
      };
      crachas.push(c);
      c.fita = cordao(pivo, k, CORDA);
      c.s = sombra(crachasProntos, CW, CH, 0, 0);
      c.cartas = [0, 1].map((cargo) => {
        // cada cartão gira em volta do prendedor
        const eixo = new THREE.Group();
        // já nasce aberto: de outras paradas ele aparece antes de a animação rodar
        eixo.position.set(0, -CORDA, cargo ? 0 : 0.02);
        eixo.rotation.z = cargo ? -0.2 : 0.04;
        pivo.add(eixo);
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
    }
  }
  const pegar = criarMurais({ raiz, casca, veio, latao, tela, sombra });
  let mural = null,
    pedido = "",
    aberto = null,
    sob = null,
    T = 0,
    ultimoX = null,
    marcas = null;

  function acha(raio) {
    if (!mural) return null;
    let o = raio
      .intersectObject(crachasProntos, true)
      .find((h) => h.object.material.depthWrite)?.object;
    while (o && !o.userData.k) o = o.parent;
    if (!o) return null;
    const { k, cargo } = o.userData;
    return { k, cargo };
  }
  return {
    async trocar(nome) {
      pedido = nome;
      marcas ??= carregarMarcas().then(montarCrachas);
      const [novo] = await Promise.all([pegar(nome), marcas]);
      if (pedido !== nome) return void (novo.grupo.visible = false);
      if (mural) mural.grupo.visible = false;
      mural = novo;
      mural.grupo.visible = true;
      for (const c of crachas) {
        const [x, y] = mural.lugares[c.k];
        c.x = x;
        c.pivo.position.set(x, y - 0.002, mural.recuo + 0.07);
        c.s.position.set(x, y - CORDA - CH / 2 - 0.04, mural.recuo + 0.006);
        c.fita.map.dispose();
        c.fita.map = arteFita(c.k, mural.fita?.[c.k]);
      }
    },
    alvo: acha,
    // onde fica o nome da empresa
    legenda: (k) => mural?.legenda[k],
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
      const c = crachas.find((x) => x.k === aberto?.k);
      if (c) c.puxa += dx;
    },
    // posição e mira da câmera para a peça aberta, já deixando o lugar do painel
    camera(k, aspecto, v, P, M) {
      if (!mural) return false;
      const [x0, y0] = mural.lugares[k],
        p = { x: x0, y: y0 - 0.42, z: 0.1, w: 1.04, h: 0.82 };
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
      if (!mural || !visivel) return;
      sob = raio ? acha(raio) : null;
      const vx = ultimoX === null ? 0 : (ptr.x - ultimoX) / Math.max(dt, 0.008);
      ultimoX = ptr.x;
      for (const c of crachas) {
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
          (mural.recuo + (meu ? 0.2 : 0.07) - c.pivo.position.z) * suave(dt, 5);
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
      }
    },
  };
}
