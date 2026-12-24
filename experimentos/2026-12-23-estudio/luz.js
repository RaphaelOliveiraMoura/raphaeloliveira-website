// A luz do estúdio: três gravações do Blender (dia, noite, jogo) misturadas no material, mais o reflexo da sala.
import * as THREE from "three";

export const peso = { value: new THREE.Vector3(0, 1, 0) };
// só a luz da sala obedece à luminária; a cidade na janela segue acesa
export const lampada = { value: 1 };
// a visita de futebol baixa a sala para os pontos de luz aparecerem
export const penumbra = { value: 1 };
export const ALCANCE = 6; // a gravação foi guardada dividida por isto (montar.mjs)
const CAIXA_MIN = "vec3(-4.0, 0.0, -3.0)",
  CAIXA_MAX = "vec3(4.0, 3.3, 4.6)",
  CENTRO = "vec3(0.0, 1.5, 0.6)";

export function iluminar(m, mapas) {
  m.lightMap = mapas[0];
  m.onBeforeCompile = (s) => {
    s.uniforms.uPeso = peso;
    s.uniforms.uLampada = lampada;
    s.uniforms.uPenumbra = penumbra;
    s.uniforms.luzB = { value: mapas[1] };
    s.uniforms.luzC = { value: mapas[2] };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vMundo; uniform vec3 uPeso; uniform float uLampada, uPenumbra; uniform sampler2D luzB, luzC;",
      )
      // o reflexo sai da foto de 360 graus, corrigida pela caixa da sala para a janela cair no lugar
      .replace(
        "#include <envmap_physical_pars_fragment>",
        THREE.ShaderChunk.envmap_physical_pars_fragment.replace(
          "reflectVec = inverseTransformDirection( reflectVec, viewMatrix );",
          `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
        { vec3 a = (${CAIXA_MAX} - vMundo) / reflectVec, b = (${CAIXA_MIN} - vMundo) / reflectVec, f = max(a, b);
          float d = max(min(min(f.x, f.y), f.z), 0.0); reflectVec = normalize(vMundo + reflectVec * d - ${CENTRO}); }`,
        ),
      )
      .replace(
        "#include <lights_fragment_maps>",
        `
        vec3 luzSala = uPeso.x * texture2D(lightMap, vLightMapUv).rgb + uPeso.y * mix(vec3(.05, .075, .13), vec3(1.), uLampada) * texture2D(luzB, vLightMapUv).rgb + uPeso.z * texture2D(luzC, vLightMapUv).rgb;
        luzSala *= ${ALCANCE.toFixed(1)} * uPenumbra;
        irradiance += luzSala * PI;
        #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
          radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * smoothstep(0.0, 0.22, dot(luzSala, vec3(0.333)));
        #endif`,
      );
  };
  return m;
}

// a janela pode mostrar os três lugares de uma vez, um em cada vidro (em pé, um em cada faixa)
export const janela = {
  abre: { value: 0 },
  faixas: { value: 0 },
  brilho: { value: new THREE.Vector3(1, 1, 1) },
};
export function criarVista(tex) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uPeso: peso,
      uPenumbra: penumbra,
      uAbre: janela.abre,
      uFaixas: janela.faixas,
      uBrilho: janela.brilho,
      a: { value: tex[0] },
      b: { value: tex[1] },
      c: { value: tex[2] },
    },
    toneMapped: false,
    vertexShader:
      "varying vec2 vUv; varying vec3 vM; void main(){ vUv = uv; vM = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 vUv; varying vec3 vM; uniform vec3 uPeso, uBrilho; uniform float uPenumbra, uAbre, uFaixas; uniform sampler2D a, b, c;
      vec3 cor(vec2 u, vec3 p){ return p.x * texture2D(a, u).rgb * 1.08 + p.y * texture2D(b, u).rgb * .85 + p.z * texture2D(c, u).rgb; }
      void main(){ vec3 f = cor(vUv, uPeso) * mix(.3, 1., uPenumbra);
      if (uAbre > .001) {
        vec3 d = vM - cameraPosition; vec2 q = cameraPosition.xy + d.xy * ((-3.04 - cameraPosition.z) / d.z);
        float s = uFaixas > .5 ? floor(clamp((3.3 - q.y) / 1.1, 0., 2.99)) : floor(clamp((q.x + 3.99) / 2.66, 0., 2.99));
        vec3 p = vec3(s < .5, s > .5 && s < 1.5, s > 1.5);
        vec2 u = uFaixas > .5 ? vec2(vUv.x, vUv.y - (1. - s) * .2) : vec2(vUv.x - (s - 1.) * .27, vUv.y);
        float risco = uFaixas > .5 ? smoothstep(.012, .02, abs(fract((3.3 - q.y) / 1.1 + .5) - .5)) : 1.;
        f = mix(f, cor(u, p) * dot(uBrilho, p) * risco, uAbre);
      }
      gl_FragColor = vec4(f, 1.0);
      #include <colorspace_fragment>
      }`,
  });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(34, (34 * 9) / 16), m);
  v.position.set(0, 1.9, -15);
  v.name = "vista";
  return v;
}
