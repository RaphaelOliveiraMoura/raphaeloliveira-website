// O caderno da mesa: abre a capa, recebe o que a pessoa digita e, ao enviar, a folha vira avião e sai pela janela.
import * as THREE from "three";

// onde o estudio.py pôs a pasta, em coordenadas do three
export const FOLHA = new THREE.Vector3(-0.07, 0.7765, -1.15);
const GIRO = 0.12,
  W = 0.235,
  H = 0.318,
  CW = 940,
  CH = 1272,
  CEL = 24,
  LADO = W / CEL;
const suave = (a, b, x) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const LIMITE = 330;

function pagina(pinta) {
  const c = document.createElement("canvas");
  c.width = CW;
  c.height = CH;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const g = c.getContext("2d");
  return {
    t,
    pintar(...a) {
      g.fillStyle = "#f4eee1";
      g.fillRect(0, 0, CW, CH);
      pinta(g, ...a);
      t.needsUpdate = true;
    },
  };
}
// cada face da dobra pega a luz da janela conforme a inclinação; deitada, a folha fica como está
function facetar(m) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz;",
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        vec3 nF = normalize(cross(dFdx(vMundo), dFdy(vMundo))); nF *= sign(dot(nF, cameraPosition - vMundo));
        diffuseColor.rgb *= .44 + .7 * max(dot(nF, vec3(.35, .8, -.48)), 0.);`,
      );
  };
  return m;
}
function quebrar(g, texto, larg) {
  const saem = [];
  for (const par of texto.split("\n")) {
    let l = "";
    for (const p of par.split(" ")) {
      let w = p;
      if (l && g.measureText(`${l} ${w}`).width > larg) {
        saem.push(l);
        l = "";
      }
      while (g.measureText(w).width > larg) {
        let n = w.length;
        while (g.measureText(w.slice(0, n)).width > larg) n--;
        saem.push(w.slice(0, n));
        w = w.slice(n);
      }
      l = l ? `${l} ${w}` : w;
    }
    saem.push(l);
  }
  return saem;
}

export function criarCaderno({ sala, obj }) {
  let aberto = false,
    capaK = 0,
    voo = -1,
    texto = "",
    relogio = 0,
    pisca = true,
    fim = null;
  const TINTA = "#1d3a6e";
  const frente = pagina((g) => {
    g.fillStyle = "#cfc6b4";
    for (let y = 300; y < CH - 60; y += 84) g.fillRect(80, y, CW - 160, 2);
    g.fillStyle = TINTA;
    g.font = "600 92px Caveat, cursive";
    g.fillText("Oi, Raphael.", 84, 176);
    g.font = "500 68px Caveat, cursive";
    const ls = quebrar(g, texto, CW - 176);
    ls.slice(0, 12).forEach((l, i) => g.fillText(l, 88, 288 + i * 84));
    const u = Math.min(11, ls.length - 1),
      x = 92 + g.measureText(ls[u]).width;
    if (!texto) {
      g.fillStyle = "#8d8472";
      g.fillText("escreva aqui", 106, 288);
    }
    if (aberto && voo < 0 && pisca) {
      g.fillStyle = "#c4502e";
      g.fillRect(x, 288 + u * 84 - 50, 5, 62);
    }
  });
  const verso = pagina((g) => {
    g.fillStyle = TINTA;
    g.font = "600 92px Caveat, cursive";
    g.fillText("Obrigado.", 84, 176);
    g.font = "500 68px Caveat, cursive";
    quebrar(
      g,
      "Seu recado está a caminho. Respondo pelo seu e-mail.",
      CW - 176,
    ).forEach((l, i) => g.fillText(l, 88, 288 + i * 84));
  });
  const pinta = () => frente.pintar();
  pinta();
  verso.pintar();
  document.fonts?.load("500 68px Caveat").then(() => {
    pinta();
    verso.pintar();
  });

  const lugar = new THREE.Group();
  lugar.position.copy(FOLHA);
  lugar.rotation.y = GIRO;
  lugar.name = "caderno";
  lugar.visible = false;
  sala.add(lugar);
  // malha quadriculada a partir do bico, com a diagonal de cada quadrinho no sentido da dobra: o vinco sai reto
  const geo = new THREE.BufferGeometry(),
    ps = [],
    uvs = [],
    tri = [],
    linhasZ = Math.ceil(H / LADO);
  for (let a = 0; a <= linhasZ; a++)
    for (let b = 0; b <= CEL; b++) {
      const x = -W / 2 + b * LADO,
        z = Math.min(H, a * LADO);
      ps.push(x, 0, z - H / 2);
      uvs.push(b / CEL, 1 - z / H);
    }
  for (let a = 0; a < linhasZ; a++)
    for (let b = 0; b < CEL; b++) {
      const p = a * (CEL + 1) + b,
        q = p + CEL + 1;
      if (b >= CEL / 2) tri.push(p, q + 1, p + 1, p, q, q + 1);
      else tri.push(p, q, p + 1, p + 1, q, q + 1);
    }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(ps, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(tri);
  const base = Float32Array.from(ps);
  const papel = (t) =>
    new THREE.MeshBasicMaterial({
      map: t,
      color: "#efe9df",
      toneMapped: false,
    });
  const folha = new THREE.Mesh(geo, facetar(papel(frente.t)));
  folha.frustumCulled = false;
  const costas = new THREE.Mesh(
    geo,
    facetar(
      new THREE.MeshBasicMaterial({
        color: "#e6dfd2",
        side: THREE.BackSide,
        toneMapped: false,
      }),
    ),
  );
  costas.frustumCulled = false;
  folha.add(costas);
  const baixo = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2),
    papel(verso.t),
  );
  baixo.position.y = -0.0016;
  lugar.add(baixo, folha);

  // a capa é uma cópia da pasta da cena, então fechada ela é igual à original
  const etiqueta = [];
  obj.pasta.traverse((m) => {
    if (m.isMesh && /etiqueta/.test(m.material.name)) etiqueta.push(m);
  });
  const eixo = new THREE.Group();
  eixo.position.set(-0.126, -0.0018, 0);
  lugar.add(eixo);
  lugar.updateMatrixWorld(true);
  const capa = obj.pasta.clone(true);
  sala.add(capa);
  capa.updateMatrixWorld(true);
  eixo.attach(capa);
  const dentro = new THREE.Mesh(
    new THREE.PlaneGeometry(0.25, 0.33).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: "#cdbfa6", toneMapped: false }),
  );
  dentro.position.set(0.126, -0.0172, 0);
  eixo.add(dentro);

  // dobra uma folha plana até virar avião, vértice a vértice, com o bico para a janela
  function dobrar(a1, a2) {
    const p = geo.attributes.position.array,
      q = LADO * 3,
      th = a2 * 1.35,
      fi = a2 * 0.12;
    for (let i = 0; i < p.length; i += 3) {
      const s = Math.sign(base[i]) || 1;
      let x = Math.abs(base[i]),
        t = -base[i + 2],
        y = 0;
      const d = (x - (H / 2 - t)) * Math.SQRT1_2;
      if (d > 0) {
        const m = d * (1 - Math.cos(a1 * Math.PI)) * Math.SQRT1_2;
        x -= m;
        t -= m;
        y = d * Math.sin(a1 * Math.PI) + a1 * 0.0012;
      }
      if (x < q) {
        p[i] = s * x * Math.cos(th);
        p[i + 1] = y + x * Math.sin(th);
      } else {
        p[i] = s * (q * Math.cos(th) + (x - q) * Math.cos(fi));
        p[i + 1] = y + q * Math.sin(th) + (x - q) * Math.sin(fi);
      }
      p[i + 2] = -t;
    }
    geo.attributes.position.needsUpdate = true;
  }
  const rota = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.1, 0),
    new THREE.Vector3(-0.02, 0.2, -0.12),
    new THREE.Vector3(-0.12, 0.38, -0.7),
    new THREE.Vector3(0.25, 0.6, -1.5),
    new THREE.Vector3(1.1, 1.0, -4),
    new THREE.Vector3(3.4, 2.6, -12),
  ]);
  const frentePos = new THREE.Vector3(),
    mundo = new THREE.Vector3();

  return {
    aberto: () => aberto,
    voando: () => voo >= 0 && voo < 99,
    segue: () => suave(0.9, 2.1, voo),
    onde: () => folha.getWorldPosition(mundo),
    abrir() {
      aberto = true;
      voo = -1;
      dobrar(0, 0);
      folha.position.set(0, 0, 0);
      folha.rotation.set(0, 0, 0);
      folha.scale.setScalar(1);
      folha.visible = true;
      lugar.visible = true;
      for (const m of etiqueta) m.visible = false;
      pinta();
    },
    fechar() {
      aberto = false;
    },
    escrever(t) {
      texto = t.slice(0, LIMITE);
      pisca = true;
      relogio = 0;
      pinta();
    },
    // "ja" pula o voo, para quem pediu menos movimento
    enviar(depois, ja) {
      if (voo >= 0) return;
      voo = ja ? 4 : 0;
      fim = depois;
      pinta();
    },
    anima(dt) {
      if (!lugar.visible) return;
      capaK += (+aberto - capaK) * (1 - Math.exp(-dt * (aberto ? 3.2 : 6)));
      eixo.rotation.z = capaK * 3.06;
      if (!aberto && capaK < 0.004) {
        capaK = 0;
        lugar.visible = false;
        for (const m of etiqueta) m.visible = true;
      }
      if (aberto && voo < 0) {
        relogio += dt;
        if (relogio > 0.55) {
          relogio = 0;
          pisca = !pisca;
          pinta();
        }
      }
      if (voo < 0 || voo >= 99) return;
      voo += dt;
      dobrar(suave(0.25, 1.1, voo), suave(1, 1.7, voo));
      const k = Math.max(0, Math.min(1, (voo - 1.7) / 2.3)) ** 1.25;
      folha.scale.setScalar(1 + k * 2.2);
      if (voo < 1.7) folha.position.set(0, 0.1 * suave(0, 0.8, voo), 0);
      else {
        rota.getPoint(k, folha.position);
        rota.getPoint(Math.min(1, k + 0.02), frentePos);
        const d = frentePos.sub(folha.position);
        if (k < 0.97) {
          folha.rotation.x = Math.atan2(d.y, Math.hypot(d.x, d.z));
          folha.rotation.y = Math.atan2(-d.x, -d.z);
          folha.rotation.z = Math.sin(voo * 5) * 0.12;
        }
      }
      if (voo > 4) {
        voo = 99;
        folha.visible = false;
        fim?.();
      }
    },
  };
}
