// O museu: as obras são os projetos de futebol. O estádio é o modelo verdadeiro do campnou-3d.
import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Reflector } from "three/addons/objects/Reflector.js";

const FORA =
  /^(chao|predios|telhados|arvores|cidade|serra|postes|gente|gruas|luz_obra|obra_|plataforma_tv_gente)/;
const JOGOS = [
  { ano: 2006, a: "Barcelona 2 x 1 Arsenal", b: "Paris" },
  { ano: 1992, a: "Barcelona 1 x 0 Sampdoria", b: "Wembley" },
  { ano: 2015, a: "Barcelona 3 x 1 Juventus", b: "Berlim" },
];
export const OBRA = {
  estadio: new THREE.Vector3(3.3, 1.25, -7),
  placar: new THREE.Vector3(-6.2, 2.6, -17),
  jogos: new THREE.Vector3(5.2, 1.9, -26),
};

function quadro(w, h, pinta) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const g = c.getContext("2d");
  t.userData.pinta = (...a) => {
    g.clearRect(0, 0, w, h);
    pinta(g, w, h, ...a);
    t.needsUpdate = true;
  };
  return t;
}
function facho(pos, alvo, raio, cor, forca) {
  const alt = pos.distanceTo(alvo),
    g = new THREE.ConeGeometry(raio, alt, 48, 1, true);
  g.translate(0, -alt / 2, 0);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color(cor) }, f: { value: forca } },
      vertexShader:
        "varying vec2 vUv; varying float vB; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(position,1.); vB = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }",
      fragmentShader:
        "varying vec2 vUv; varying float vB; uniform vec3 c; uniform float f; void main(){ gl_FragColor = vec4(c * f * pow(vUv.y, 2.) * pow(vB, 2.2), 1.); }",
    }),
  );
  m.position.copy(pos);
  return m;
}

export function criarMuseu({ leve, base }) {
  const cena = new THREE.Scene();
  cena.background = new THREE.Color("#050506");
  cena.fog = new THREE.Fog("#07080a", 16, 62);
  const pedra = new THREE.MeshStandardMaterial({
    color: "#2b2d33",
    roughness: 0.6,
  });
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 60),
    new THREE.MeshStandardMaterial({
      color: "#101114",
      roughness: 0.5,
      transparent: true,
      opacity: leve ? 1 : 0.86,
    }),
  );
  chao.rotation.x = -Math.PI / 2;
  chao.position.set(0, 0, -20);
  cena.add(chao);
  if (!leve) {
    const r = new Reflector(new THREE.PlaneGeometry(26, 60), {
      textureWidth: 1024,
      textureHeight: 1024,
      color: 0x9a9a9a,
    });
    r.rotation.x = -Math.PI / 2;
    r.position.set(0, -0.01, -20);
    cena.add(r);
  }
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, 60), pedra);
    p.position.set(s * 12, 4.5, -20);
    cena.add(p);
    for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9, 1.1), pedra);
      c.position.set(s * 11.2, 4.5, 2 - i * 8.6);
      cena.add(c);
    }
  }
  const fim = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), pedra);
  fim.position.set(0, 4.5, -46);
  cena.add(fim);
  // a porta para o campo
  const porta = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 5),
    new THREE.MeshBasicMaterial({ color: "#bfe8c6", fog: false }),
  );
  porta.position.set(0, 2.5, -45.9);
  cena.add(porta);
  new THREE.TextureLoader().load(base + "vista-jogo.webp", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.repeat.set(0.5, 0.6);
    t.offset.set(0.25, 0.21);
    porta.material.map = t;
    porta.material.color.set("#fff");
    porta.material.needsUpdate = true;
  });
  cena.add(new THREE.HemisphereLight("#8fa3c8", "#1a140e", 1.1));
  const foco = (pos, alvo, cor, i, ang) => {
    const l = new THREE.SpotLight(cor, i, 0, ang, 0.7, 2);
    l.position.copy(pos);
    l.target.position.copy(alvo);
    cena.add(l, l.target);
  };
  const cima = (v, y, dz = 0) => new THREE.Vector3(v.x, y, v.z + dz);
  foco(cima(OBRA.estadio, 9, 2.5), OBRA.estadio, "#ffe9cc", 950, 0.62);
  foco(new THREE.Vector3(-3, 6, -2), OBRA.estadio, "#b9d0ff", 260, 0.7);
  foco(cima(OBRA.placar, 8.5, 4), OBRA.placar, "#ffd9a0", 500, 0.5);
  foco(cima(OBRA.jogos, 8.5, 4), OBRA.jogos, "#ffe2b8", 800, 0.7);
  cena.add(
    facho(cima(OBRA.estadio, 9), cima(OBRA.estadio, 0), 4.4, "#ffdca8", 0.1),
    facho(cima(OBRA.jogos, 9), cima(OBRA.jogos, 0), 3.6, "#ffdca8", 0.08),
  );

  // lavagem de luz nas paredes, de coluna em coluna, para o salão ter tamanho
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const z = -2.3 - i * 8.6;
      foco(
        new THREE.Vector3(s * 9.6, 0.3, z),
        new THREE.Vector3(s * 12, 6, z),
        "#ffb878",
        60,
        0.9,
      );
    }

  // obra 1: o Camp Nou
  const estadio = new THREE.Group();
  estadio.position.copy(OBRA.estadio);
  estadio.scale.setScalar(0.021);
  estadio.rotation.set(0.16, 0.5, 0);
  cena.add(estadio);
  const pronto = new Promise((ok) => {
    new GLTFLoader()
      .setDRACOLoader(new DRACOLoader().setDecoderPath(base + "draco/"))
      .load(
        base + "campnou/campnou.glb",
        (g) => {
          const tira = [];
          g.scene.traverse((o) => {
            if (!o.isMesh) return;
            const n =
              o.parent && o.parent !== g.scene && o.parent.name
                ? o.parent.name
                : o.name;
            if (FORA.test(n) || FORA.test(o.name)) {
              tira.push(o);
              return;
            }
            if (!o.geometry.attributes.normal)
              o.geometry.computeVertexNormals();
            const v = o.material,
              cor = !!o.geometry.attributes.color;
            o.material = /^vidro/.test(v.name)
              ? new THREE.MeshStandardMaterial({
                  color: "#9fc4d0",
                  transparent: true,
                  opacity: 0.2,
                  depthWrite: false,
                })
              : /^luz|lampada/.test(v.name)
                ? new THREE.MeshBasicMaterial({ color: "#ffe9c4" })
                : new THREE.MeshStandardMaterial({
                    map: v.map,
                    color: v.map ? new THREE.Color(1.35, 1.35, 1.35) : v.color,
                    vertexColors:
                      cor && o.geometry.attributes.color.itemSize >= 3,
                    roughness: 0.7,
                    side: THREE.DoubleSide,
                  });
          });
          tira.forEach((o) => o.removeFromParent());
          estadio.add(g.scene);
          const campo = new THREE.Mesh(
            new THREE.PlaneGeometry(105, 68),
            new THREE.MeshStandardMaterial({
              map: quadroCampo(),
              roughness: 0.9,
            }),
          );
          campo.rotation.x = -Math.PI / 2;
          campo.position.y = 0.3;
          estadio.add(campo);
          ok();
        },
        undefined,
        () => ok(),
      );
    fetch(base + "campnou/assentos.bin")
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        const n = Math.floor(buf.byteLength / 28),
          f = new Float32Array(buf, 0, n * 4),
          q = new Uint16Array(buf, n * 16, n * 6),
          passo = leve ? 3 : 1,
          k = Math.floor(n / passo);
        const im = new THREE.InstancedMesh(
            new THREE.PlaneGeometry(0.5 * (leve ? 2.6 : 1.05), 0.8),
            new THREE.MeshStandardMaterial({
              side: THREE.DoubleSide,
              roughness: 0.6,
            }),
            k,
          ),
          M = new THREE.Matrix4(),
          c = new THREE.Color();
        for (let j = 0; j < k; j++) {
          const i = j * passo,
            co = Math.cos(f[i * 4 + 3]),
            se = Math.sin(f[i * 4 + 3]);
          M.set(
            co,
            0,
            se,
            f[i * 4],
            0,
            1,
            0,
            f[i * 4 + 2] + 0.55,
            -se,
            0,
            co,
            -f[i * 4 + 1],
            0,
            0,
            0,
            1,
          );
          im.setMatrixAt(j, M);
          im.setColorAt(
            j,
            c.setRGB(
              q[i * 6] / 65535,
              q[i * 6 + 1] / 65535,
              q[i * 6 + 2] / 65535,
            ),
          );
        }
        estadio.add(im);
      })
      .catch(() => {});
  });

  // obra 2: o placar, com o dado da API
  const led = quadro(1024, 512, (g, w, h, d) => {
    g.fillStyle = "#0a0805";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffb648";
    g.textAlign = "center";
    g.font = "700 40px Archivo";
    g.fillText(d.topo, w / 2, 74);
    if (d.tabela) {
      d.tabela.forEach((l, i) => {
        const y = 158 + i * 68;
        g.fillStyle = l.team === "Barcelona" ? "#fff1d2" : "#ffb648";
        g.font = "700 50px Archivo";
        g.textAlign = "left";
        g.fillText(`${l.position}  ${l.team}`, 90, y);
        g.textAlign = "right";
        g.fillText(String(l.points), w - 90, y);
      });
      grade(g, w, h);
      return;
    }
    g.font = "700 74px Archivo";
    g.fillText(d.a, w / 2, 190);
    g.font = "600 40px Archivo";
    g.fillText("x", w / 2, 246);
    g.font = "700 74px Archivo";
    g.fillText(d.b, w / 2, 326);
    g.fillStyle = "#fff1d2";
    g.font = "600 38px Archivo";
    g.fillText(d.rodape, w / 2, 440);
    grade(g, w, h);
  });
  const faces = [];
  let face = 0;
  led.userData.pinta({
    topo: "PRÓXIMO JOGO",
    a: "Barcelona",
    b: "carregando",
    rodape: "",
  });
  const dado = (r) =>
    fetch(base + "barca/" + r).then((x) => {
      if (!x.ok) throw 0;
      return x.json();
    });
  Promise.all([dado("next-match"), dado("standings")])
    .then(([p, t]) => {
      const j = p.data,
        l = t.data.find((x) => x.team === "Barcelona");
      const quando = new Date(j.matchDate).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo",
      });
      faces[1] = {
        topo: "LA LIGA, PONTOS",
        tabela: [...t.data].sort((x, y) => x.position - y.position).slice(0, 5),
      };
      faces[0] = {
        topo: `PRÓXIMO JOGO, ${quando}`,
        a: j.homeTeam,
        b: j.awayTeam,
        rodape: l
          ? `${l.position}º na La Liga, ${l.points} pontos em ${l.played} jogos`
          : j.competition,
      };
      led.userData.pinta(faces[0]);
    })
    .catch(() =>
      led.userData.pinta({
        topo: "PRÓXIMO JOGO",
        a: "Barcelona",
        b: "sem sinal da API",
        rodape: "",
      }),
    );
  const placar = new THREE.Group();
  placar.position.copy(OBRA.placar);
  placar.rotation.y = 0.5;
  const cx = new THREE.Mesh(
    new THREE.BoxGeometry(6.3, 3.3, 0.35),
    new THREE.MeshStandardMaterial({
      color: "#15161a",
      roughness: 0.4,
      metalness: 0.6,
    }),
  );
  const tl = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 3),
    new THREE.MeshBasicMaterial({
      map: led,
      color: new THREE.Color(1.9, 1.9, 1.9),
      toneMapped: false,
      fog: false,
    }),
  );
  tl.position.z = 0.18;
  placar.add(cx, tl);
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 2.4, 0.16),
      cx.material,
    );
    p.position.set(s * 2.4, -1.9, 0);
    placar.add(p);
  }
  const brilho = new THREE.PointLight("#ffb648", 26, 14);
  brilho.position.set(0, 0, 2);
  placar.add(brilho);
  cena.add(placar);

  // obra 3: qual jogo veio antes?
  const placas = JOGOS.map((j, i) => {
    const t = quadro(640, 860, (g, w, h, estado) => {
      g.fillStyle =
        estado === "certo"
          ? "#16331f"
          : estado === "erro"
            ? "#3d1512"
            : "#14161b";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#ffdca8";
      g.lineWidth = 6;
      g.strokeRect(14, 14, w - 28, h - 28);
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.font = "650 62px Archivo";
      const m = j.a.match(/^(.*? \d) x (\d) (.*)$/);
      g.fillText(m[1], w / 2, 330);
      g.font = "650 41px Archivo";
      g.fillText("x", w / 2, 396);
      g.font = "650 62px Archivo";
      g.fillText(`${m[2]} ${m[3]}`, w / 2, 470);
      g.font = "500 36px Archivo";
      g.fillStyle = "#d9cdb8";
      g.fillText(j.b, w / 2, 560);
      g.fillStyle = "#ffc27a";
      g.font = "700 92px Archivo";
      g.fillText(estado === "certo" ? String(j.ano) : "?", w / 2, 750);
    });
    t.userData.pinta("novo");
    document.fonts
      ?.load("650 62px Archivo")
      .then(() => t.userData.pinta("novo"));
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.02, 0.05),
      [0, 1, 2, 3, 4, 5].map((f) =>
        f === 4
          ? new THREE.MeshBasicMaterial({ map: t })
          : new THREE.MeshStandardMaterial({
              color: "#ffdca8",
              roughness: 0.4,
            }),
      ),
    );
    m.position.set(
      OBRA.jogos.x + (i - 1) * 1.75,
      OBRA.jogos.y,
      OBRA.jogos.z + Math.abs(i - 1) * 0.25,
    );
    m.rotation.y = -(i - 1) * 0.16 - 0.12;
    m.userData = { i, t, ano: j.ano, x0: m.position.y };
    for (const s of [-0.6, 0.6]) {
      const f = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 6),
        pedra,
      );
      f.position.set(s, 4, 0);
      m.add(f);
    }
    cena.add(m);
    return m;
  });
  const ordem = [...JOGOS].sort((a, b) => a.ano - b.ano).map((j) => j.ano);
  let feitos = 0;
  function escolher(m) {
    if (m.userData.ok) return null;
    if (m.userData.ano === ordem[feitos]) {
      m.userData.ok = true;
      feitos++;
      m.userData.t.userData.pinta("certo");
      return feitos === 3
        ? "Perfeito. Você acertou as três."
        : "Certo. E depois?";
    }
    m.userData.t.userData.pinta("erro");
    setTimeout(() => m.userData.t.userData.pinta("novo"), 700);
    return "Esse veio depois. Tente outro.";
  }
  // lanterna: a luz acompanha o olhar do visitante
  const lanterna = new THREE.SpotLight("#fff0d6", 90, 0, 0.3, 1, 2);
  cena.add(lanterna, lanterna.target);
  let giro = 0,
    impulso = 0;
  const bolha = new THREE.Sphere(OBRA.estadio, 1.75);
  return {
    girar(d) {
      giro += d;
      impulso = d * 20;
    },
    alvo(raio) {
      const h = raio.intersectObjects([tl, ...placas], false)[0]?.object;
      if (h === tl)
        return faces.length
          ? { que: "placar", dica: face ? "Ver próximo jogo" : "Ver tabela" }
          : null;
      if (h)
        return h.userData.ok
          ? null
          : { que: "placa", placa: h, dica: "Veio antes" };
      return raio.ray.intersectsSphere(bolha)
        ? { que: "estadio", dica: "Arraste para girar" }
        : null;
    },
    virar() {
      face = 1 - face;
      led.userData.pinta(faces[face]);
    },
    iluminar(raio) {
      lanterna.position.copy(raio.ray.origin);
      lanterna.target.position
        .copy(raio.ray.origin)
        .addScaledVector(raio.ray.direction, 8);
    },
    cena,
    placas,
    escolher,
    pronto,
    anima(t, dt) {
      giro += impulso * dt;
      impulso *= Math.exp(-dt * 2.5);
      estadio.rotation.y = 0.5 + t * 0.09 + giro;
      placas.forEach((p, i) => {
        p.position.y = p.userData.x0 + Math.sin(t * 0.8 + i) * 0.025;
      });
    },
  };
}
function grade(g, w, h) {
  g.fillStyle = "#0a0805";
  for (let x = 0; x < w; x += 5) g.fillRect(x, 0, 1.3, h);
  for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1.3);
}
function quadroCampo() {
  return (() => {
    const t = quadro(1050, 680, (g, w, h) => {
      for (let i = 0; i < 14; i++) {
        g.fillStyle = i % 2 ? "#2f7a2e" : "#3b8c38";
        g.fillRect((i * w) / 14, 0, w / 14 + 1, h);
      }
      g.strokeStyle = "#fff";
      g.lineWidth = 4;
      g.strokeRect(20, 20, w - 40, h - 40);
      g.beginPath();
      g.moveTo(w / 2, 20);
      g.lineTo(w / 2, h - 20);
      g.stroke();
      g.beginPath();
      g.arc(w / 2, h / 2, 91, 0, 7);
      g.stroke();
      for (const s of [0, 1]) {
        g.strokeRect(s ? w - 185 : 20, h / 2 - 201, 165, 402);
        g.strokeRect(s ? w - 75 : 20, h / 2 - 91, 55, 183);
      }
    });
    t.userData.pinta();
    return t;
  })();
}
