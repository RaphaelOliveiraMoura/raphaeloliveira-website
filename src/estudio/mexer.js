// O que responde ao toque na sala: bola com física, cadeira que gira, luminária, planta, poeira no ar e flashes no estádio.
import * as THREE from "three";

import { lampada, peso } from "./luz.js";

const R = 0.11;
// mesa e estante dos projetos, em coordenadas do three: [mínimo, máximo]
const CAIXAS = [
  [new THREE.Vector3(-0.9, 0.71, -1.75), new THREE.Vector3(1.8, 0.76, -0.75)],
  [new THREE.Vector3(-4, 0, -2.25), new THREE.Vector3(-3.46, 0.654, 2.05)],
];
const SALA = [
  new THREE.Vector3(-4 + R, R, -2.95 + R),
  new THREE.Vector3(4 - R, 3.3 - R, 4.6 - R),
];
const CADEIRA = 0.42;

function pontos(n, sorteia, material) {
  const g = new THREE.BufferGeometry(),
    p = new Float32Array(n * 3),
    s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    sorteia().toArray(p, i * 3);
    s[i] = Math.random();
  }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("aS", new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      ...material,
    }),
  );
  m.frustumCulled = false;
  return m;
}
const REDONDO =
  "float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., 0., d);";
const entre = (a, b) => a + Math.random() * (b - a);

export function criarMexer({ sala, obj, inicial, leve }) {
  const uT = { value: 0 },
    vel = new THREE.Vector3(),
    eixo = new THREE.Vector3(),
    perto = new THREE.Vector3(),
    dif = new THREE.Vector3(),
    giro = new THREE.Quaternion(),
    de = new THREE.Vector3(),
    deQ = new THREE.Quaternion(),
    casaQ = obj.bola.quaternion.clone();
  const b = { solta: false, t: 0, volta: -1, toques: 0, recorde: 0 };
  let voltas = 0,
    vento = 99,
    acesa = 1;

  const poeira = pontos(
    leve ? 160 : 420,
    () => new THREE.Vector3(entre(-3.6, 3.6), entre(0.2, 3), entre(-2.8, 3)),
    {
      uniforms: { uT, uPeso: peso },
      vertexShader: `attribute float aS; uniform float uT; varying float vA;
        void main(){ vec3 p = position; float f = uT * (.05 + aS * .05);
          p += vec3(sin(f * 2.1 + aS * 40.), sin(f * 1.7 + aS * 90.) * .6, cos(f * 1.9 + aS * 70.)) * .35;
          vA = .35 + .65 * sin(uT * (.3 + aS) + aS * 60.); vec4 v = modelViewMatrix * vec4(p, 1.);
          gl_PointSize = min(9., (5. + aS * 9.) / -v.z); gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform vec3 uPeso; varying float vA; void main(){ ${REDONDO}
          gl_FragColor = vec4(vec3(1., .86, .66) * a * max(vA, 0.) * (uPeso.x * .5 + uPeso.y * .16 + uPeso.z * .3), 1.); }`,
    },
  );
  const flashes = pontos(
    90,
    () => {
      const x = entre(-11, 11);
      return new THREE.Vector3(x, entre(-1.5, 0.1) + x * x * 0.002, -14.9);
    },
    {
      uniforms: { uT, uPeso: peso },
      vertexShader: `attribute float aS; uniform float uT; varying float vA;
        void main(){ float k = uT * .45 + aS * 17.; float c = fract(sin(floor(k) * 12.9 + aS * 78.2) * 43758.5);
          vA = step(.72, c) * pow(1. - fract(k), 18.); vec4 v = modelViewMatrix * vec4(position, 1.);
          gl_PointSize = 220. / -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform vec3 uPeso; varying float vA; void main(){ ${REDONDO} gl_FragColor = vec4(vec3(a * a * vA * uPeso.z * 1.6), 1.); }`,
    },
  );
  poeira.name = flashes.name = "ar";
  sala.add(poeira, flashes);

  // sombra solta da bola: a da mesa está gravada na luz
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d"),
    gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "#000");
  gr.addColorStop(1, "#0000");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.34).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
    }),
  );
  sombra.visible = false;
  sombra.name = "ar";
  sala.add(sombra);

  function bate(n, forca) {
    const v = vel.dot(n);
    if (v >= 0) return;
    vel.addScaledVector(n, -v * (1 + forca));
    if (n.y > 0.6) {
      b.toques = 0;
      vel.x *= 0.96;
      vel.z *= 0.96;
    }
  }
  function esfera(centro, raio) {
    dif.subVectors(obj.bola.position, centro);
    const d = dif.length();
    if (d >= raio + R || !d) return false;
    dif.divideScalar(d);
    obj.bola.position.addScaledVector(dif, raio + R - d);
    bate(dif, 0.55);
    return true;
  }
  const assento = new THREE.Vector3();

  return {
    bola: b,
    chutar(camera) {
      const p = obj.bola.position,
        noAr = b.solta && b.toques > 0;
      if (!b.solta) {
        b.solta = true;
        b.toques = 0;
        dif.subVectors(p, camera.position).setY(0).normalize();
        vel.set(dif.x * 1.3 + entre(-0.4, 0.4), 4, dif.z * 1.3);
      } else {
        // no ar, o toque puxa a bola de volta para o meio: dá para fazer embaixadinha
        vel.set(
          (inicial.bola.x - p.x) * 0.7 + entre(-0.35, 0.35),
          3.9,
          (-0.4 - p.z) * 0.7 + entre(-0.2, 0.2),
        );
      }
      b.toques = noAr ? b.toques + 1 : 1;
      b.recorde = Math.max(b.recorde, b.toques);
      b.t = 0;
      b.volta = -1;
    },
    girar(v = 7) {
      voltas = Math.min(14, voltas + v);
    },
    ventar() {
      vento = 0;
    },
    acender(liga = !acesa) {
      acesa = +liga;
      return !!acesa;
    },
    acesa: () => !!acesa,
    guardar() {
      if (b.solta && b.volta < 0) b.t = 99;
    },
    anima(dt) {
      uT.value += dt;
      lampada.value += (acesa - lampada.value) * (1 - Math.exp(-dt * 14));
      if (voltas > 0.01) {
        obj.cadeira.rotation.y += voltas * dt;
        voltas *= Math.exp(-dt * 0.9);
      }
      if (vento < 5) {
        vento += dt;
        const f = Math.exp(-vento * 1.3) * 0.07;
        obj.planta.rotation.z = Math.sin(vento * 7) * f;
        obj.planta.rotation.x = Math.sin(vento * 5.3) * f * 0.6;
      }
      sombra.visible = b.solta;
      if (!b.solta) return;
      const p = obj.bola.position;
      b.t += dt;
      if (b.volta >= 0) {
        b.volta = Math.min(1, b.volta + dt / 0.9);
        const k = b.volta * b.volta * (3 - 2 * b.volta);
        p.lerpVectors(de, inicial.bola, k);
        p.y += Math.sin(k * Math.PI) * 0.7;
        obj.bola.quaternion.slerpQuaternions(deQ, casaQ, k);
        if (b.volta === 1) {
          b.solta = false;
          b.toques = 0;
        }
      } else {
        for (let i = 0; i < 4; i++) {
          const h = dt / 4;
          vel.y -= 9.8 * h;
          p.addScaledVector(vel, h);
          for (const e of ["x", "y", "z"])
            for (const [lim, s] of [
              [SALA[0][e], 1],
              [SALA[1][e], -1],
            ])
              if ((p[e] - lim) * s < 0) {
                p[e] = lim;
                bate(perto.set(0, 0, 0).setComponent("xyz".indexOf(e), s), 0.7);
              }
          for (const [a, z] of CAIXAS)
            esfera(perto.copy(p).clamp(a, z).clone(), 0.0001);
          assento
            .copy(inicial.cadeira)
            .setY(Math.max(0.3, Math.min(0.75, p.y)));
          if (esfera(assento, CADEIRA)) voltas = Math.min(14, voltas + 2);
        }
        eixo.set(vel.z, 0, -vel.x);
        const w = eixo.length();
        if (w > 0.01)
          obj.bola.quaternion.premultiply(
            giro.setFromAxisAngle(eixo.divideScalar(w), (w / R) * dt),
          );
        if (b.t > 6 || (b.t > 2 && vel.length() < 0.25)) {
          b.volta = 0;
          de.copy(p);
          deQ.copy(obj.bola.quaternion);
        }
      }
      let chao = 0.016;
      for (const [a, z] of CAIXAS)
        if (p.x > a.x && p.x < z.x && p.z > a.z && p.z < z.z && p.y > z.y)
          chao = z.y;
      const alto = p.y - R - chao;
      sombra.position.set(p.x, chao + 0.004, p.z);
      sombra.scale.setScalar(1 + alto * 0.7);
      sombra.material.opacity = 0.5 / (1 + alto * 2.2);
    },
  };
}
