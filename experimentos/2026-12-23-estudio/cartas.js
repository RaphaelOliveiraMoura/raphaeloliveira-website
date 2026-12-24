// As perguntas como cartas na mesa: a pessoa escolhe uma, ela sobe, vira e mostra a resposta.
import * as THREE from "three";

import { PERGUNTAS } from "./entrevista.js";

const W = 0.128,
  H = 0.176,
  CW = 640,
  CH = 880,
  MESA = 0.762,
  CORES = ["#b5461f", "#1f5a4c", "#23426e", "#7a4a12", "#6b2447", "#2a2018"];
const DEITA = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    -Math.PI / 2,
  ),
  SOBE = new THREE.Vector3(0, 1, 0);

function face(pinta) {
  const c = document.createElement("canvas");
  c.width = CW;
  c.height = CH;
  const g = c.getContext("2d"),
    t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const escreve = (texto, px, peso, y, max = CW - 128) => {
    g.font = `${peso} ${px}px Archivo, sans-serif`;
    let l = "";
    for (const p of texto.split(" ")) {
      if (l && g.measureText(`${l} ${p}`).width > max) {
        g.fillText(l, 64, y);
        y += px * 1.24;
        l = p;
      } else l = l ? `${l} ${p}` : p;
    }
    g.fillText(l, 64, y);
    return y + px * 1.24;
  };
  const faz = () => {
    g.clearRect(0, 0, CW, CH);
    g.beginPath();
    g.roundRect(0, 0, CW, CH, 46);
    g.clip();
    pinta(g, escreve);
    t.needsUpdate = true;
  };
  faz();
  document.fonts?.load("600 60px Archivo").then(faz);
  return t;
}

export function criarCartas({ sala, leve }) {
  const grupo = new THREE.Group(),
    geo = new THREE.PlaneGeometry(W, H),
    sombra = new THREE.MeshBasicMaterial({
      color: "#0c0704",
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
  grupo.visible = false;
  grupo.name = "cartas";
  sala.add(grupo);
  let aberta = -1,
    sob = -1;
  const cartas = PERGUNTAS.map((p, i) => {
    const eixo = new THREE.Group(),
      cor = CORES[i],
      mat = (map) =>
        new THREE.MeshBasicMaterial({
          map,
          color: "#ece4d9",
          transparent: true,
          toneMapped: false,
        });
    const frente = new THREE.Mesh(
      geo,
      mat(
        face((g, escreve) => {
          g.fillStyle = cor;
          g.fillRect(0, 0, CW, CH);
          g.fillStyle = "#fff";
          escreve(p.q, 84, 640, 150);
          g.fillRect(64, CH - 92, 96, 10);
        }),
      ),
    );
    frente.rotation.x = -Math.PI / 2;
    const verso = new THREE.Mesh(
      geo,
      mat(
        face((g, escreve) => {
          g.fillStyle = "#f8f1e5";
          g.fillRect(0, 0, CW, CH);
          g.fillStyle = cor;
          const y = escreve(p.q, 38, 640, 100);
          g.fillStyle = "#2a2018";
          escreve(p.r, 55, 560, y + 56);
        }),
      ),
    );
    verso.rotation.x = Math.PI / 2;
    verso.position.y = -0.0006;
    eixo.add(frente, verso);
    eixo.userData.carta = i;
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 1.03, H * 1.03).rotateX(-Math.PI / 2),
      sombra,
    );
    const col = leve ? i % 3 : i,
      lin = leve ? Math.floor(i / 3) : 0,
      meio = leve ? 1 : 2.5,
      x = 0.6 + (col - meio) * (W + 0.014),
      z = leve
        ? -1.04 + lin * (H + 0.014)
        : -0.895 + Math.abs(col - meio) * 0.012,
      giro = leve ? 0 : -(col - meio) * 0.035;
    const casa = new THREE.Vector3(x, MESA + 0.002, z);
    eixo.position.copy(casa).setY(MESA + 0.9);
    s.position.set(x + 0.004, MESA + 0.0008, z + 0.004);
    s.rotation.y = giro;
    grupo.add(s, eixo);
    return {
      eixo,
      casa,
      s,
      q: new THREE.Quaternion().setFromAxisAngle(SOBE, giro),
      atraso: i * 0.09,
    };
  });
  const P = new THREE.Vector3(),
    Q = new THREE.Quaternion();
  let desde = 0;
  return {
    ligar(v) {
      if (v && !grupo.visible) {
        desde = 0;
        for (const c of cartas) {
          c.eixo.position.copy(c.casa).setY(MESA + 0.7);
          c.eixo.position.z += 0.5;
        }
      }
      grupo.visible = v;
      aberta = -1;
    },
    abrir: (i) => (aberta = i),
    voltar: () => (aberta = -1),
    aberta: () => aberta,
    alvo(raio) {
      let o = raio
        ?.intersectObject(grupo, true)
        .find((x) => x.object.material !== sombra)?.object;
      while (o && o.userData.carta === undefined) o = o.parent;
      sob = o ? o.userData.carta : -1;
      return sob;
    },
    anima(dt, camera, calmo) {
      if (!grupo.visible) return;
      desde += dt;
      const e = calmo ? 1 : 1 - Math.exp(-dt * 6);
      cartas.forEach((c, i) => {
        if (i === aberta) {
          const alto = 2 * Math.tan((camera.fov * Math.PI) / 360),
            d = Math.max(H / (alto * 0.6), W / (alto * camera.aspect * 0.8));
          // na frente da câmera, com o verso virado para ela
          P.set(0, alto * d * (leve ? 0.07 : 0.04), -d)
            .applyQuaternion(camera.quaternion)
            .add(camera.position);
          Q.copy(camera.quaternion).multiply(DEITA);
        } else {
          if (desde < c.atraso && !calmo) return;
          P.copy(c.casa);
          if (i === sob && aberta < 0) P.y += 0.022;
          Q.copy(c.q);
        }
        c.eixo.position.lerp(P, e);
        c.eixo.quaternion.slerp(Q, e);
        c.eixo.renderOrder = i === aberta ? 5 : 0;
        c.s.visible = c.eixo.position.y < MESA + 0.12;
      });
    },
  };
}
