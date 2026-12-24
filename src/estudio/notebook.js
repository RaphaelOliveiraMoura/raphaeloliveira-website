// A tela do notebook na parada Perguntas: um pequeno site de verdade, encaixado na tela do modelo 3D.
// A lista fica à esquerda e cada assunto tem um desenho próprio. Dá para clicar, rolar e andar com as setas do teclado.
import { LOGOS, TRACOS } from "./icones.js";
import { ASSUNTOS } from "./respostas.js";

const icone = (n, cor) =>
  LOGOS[n]
    ? `<svg class="logo" viewBox="0 0 24 24" aria-hidden="true" ${cor ? `style="color:${cor}"` : ""}><path d="${LOGOS[n]}"/></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true" ${cor ? `style="color:${cor}"` : ""}>${TRACOS[n]}</svg>`;
const cartoes = (cs) =>
  `<ul class="cartoes">${cs.map(([i, t, d], n) => `<li style="--n:${n}">${icone(i)}<b>${t}</b><span>${d}</span></li>`).join("")}</ul>`;
const abas = (nomes, qual, desenhos) =>
  `<div class="abas" role="tablist">${nomes.map((n, i) => `<button role="tab" data-aba-note="${n}" aria-selected="${n === qual}">${desenhos ? icone(desenhos[i]) : ""}${n}</button>`).join("")}</div>`;

// cada assunto usa um ou mais destes blocos
const BLOCOS = {
  cartoes,
  tec(t, { aba = Object.keys(t)[0], item = 0 }) {
    const [nome, , , onde] = t[aba][item];
    return `${abas(Object.keys(t), aba)}<div class="tecs">${t[aba].map(([n, i, cor], k) => `<button style="--n:${k}" data-item="${k}" aria-pressed="${k === item}">${icone(i, cor)}<span>${n}</span></button>`).join("")}</div><p class="onde" aria-live="polite"><b>${nome}</b>${onde}</p>`;
  },
  ia(t, { aba = Object.keys(t)[0] }) {
    const ks = Object.keys(t);
    return (
      abas(
        ks,
        aba,
        ks.map((k) => t[k][0]),
      ) + cartoes(t[aba][1])
    );
  },
  faixa: (fs) =>
    `<ul class="faixa" aria-label="Ferramentas">${fs.map(([i, n, cor]) => `<li>${icone(i, cor)}${n}</li>`).join("")}</ul>`,
  telas: (ts) =>
    `<div class="telas">${ts.map(([f, n, d, u], i) => `<a style="--n:${i}" href="${u}" target="_blank" rel="noopener"><img src="/estudio/telas/${f}.webp" alt="" decoding="sync"><b>${n}${icone("fora")}</b><span>${d}</span></a>`).join("")}</div>`,
  linha: (ps) =>
    `<ol class="linha">${ps.map(([a, t, o], i) => `<li style="--n:${i}"><time>${a}</time><b>${t}</b><span>${o}</span></li>`).join("")}</ol>`,
  lista: (ps) =>
    `<ol class="lista">${ps.map(([a, t, o], i) => `<li style="--n:${i}">${icone("formacao")}<b>${t}</b><time>${a}</time><span>${o}</span></li>`).join("")}</ol>`,
  niveis: (ns) =>
    `<dl class="niveis">${ns.map(([n, t, v]) => `<div><dt>${n}</dt><dd>${t}<span aria-hidden="true">${[1, 2, 3, 4, 5].map((k) => `<i style="--n:${k}" class="${k <= v ? "sim" : ""}"></i>`).join("")}</span></dd></div>`).join("")}</dl>`,
  // esquema, sem escala de rua: a serra, a capital e a cidade ao lado
  mapa: () =>
    `<svg class="mapa" viewBox="0 0 640 230" role="img" aria-label="Ibirité fica ao lado de Belo Horizonte, a sudoeste"><path class="serra" d="M0 214 70 172l44 20 72-62 60 44 66-34 74 50 60-30 70 36 60-22 64 30v26H0z"/><circle class="metro" cx="352" cy="104" r="96"/><path class="rota" d="M388 82C350 92 300 112 262 138"/><circle class="bh" cx="392" cy="80" r="9"/><text x="412" y="86">Belo Horizonte</text><circle class="pulso" cx="256" cy="142" r="11"/><circle class="ibi" cx="256" cy="142" r="11"/><text class="eu" x="236" y="149" text-anchor="end">Ibirité</text></svg>`,
  contato: (_, __, { correio, linkedin, github }) =>
    `<div class="vias"><button class="forte" data-mexe="pasta">${icone("caderno")}<b>Escrever no caderno</b><span>Está aqui na mesa. O recado chega no meu e-mail.</span></button><button data-copia-note>${icone("copiar")}<b>Copiar o e-mail</b><span>${correio}</span></button><a href="${linkedin}" target="_blank" rel="noopener">${icone("pessoa")}<b>LinkedIn</b><span>Carreira e mensagens</span></a><a href="${github}" target="_blank" rel="noopener">${icone("github")}<b>GitHub</b><span>Código dos meus projetos</span></a></div>`,
  nota: ([i, t]) => `<p class="nota">${icone(i)}${t}</p>`,
  acoes: (as) =>
    `<div class="acoes">${as
      .map(([t, at, i]) =>
        at.startsWith("href")
          ? `<a class="acao" ${at} target="_blank" rel="noopener">${t}${icone(i)}</a>`
          : `<button class="acao" ${at}>${t}${icone(i)}</button>`,
      )
      .join("")}</div>`,
};

export function criarNotebook(el, { leve, contatos }) {
  const W = leve ? 470 : 960,
    H = Math.round((W * 762) / 1152),
    $ = (s) => el.querySelector(s);
  el.style.width = `${W}px`;
  el.style.height = `${H}px`;
  let ligado = false,
    atual = 0,
    escolha = {},
    toques = null,
    aviso = null,
    cantos = null;
  const grupos = [...new Set(ASSUNTOS.map((a) => a.grupo))];
  el.innerHTML = `<div class="topo"><i></i><i></i><i></i><p>${icone("cadeado")}raphaeloliveira.dev/perguntas</p></div>
    <nav aria-label="Assuntos"><div class="quem"><b>RO</b><p>Raphael Oliveira<span>Tech Lead</span></p></div>${grupos.map((g) => `<h4>${g}</h4>${ASSUNTOS.map((a, i) => (a.grupo === g ? `<button data-q="${i}">${icone(a.id)}${a.nome}</button>` : "")).join("")}`).join("")}</nav>
    <div class="resp"></div>
    <div class="pe"><button data-anda="-1">${icone("volta")}<span></span></button><p><kbd>↑</kbd><kbd>↓</kbd> para navegar</p><button data-anda="1"><span></span>${icone("seta")}</button></div>`;

  const vizinho = (d) => (atual + d + ASSUNTOS.length) % ASSUNTOS.length;
  function pintar() {
    const a = ASSUNTOS[atual];
    $(".resp").innerHTML =
      `<div class="cabeca"><i>${icone(a.id)}</i><h3>${a.q}</h3></div><p class="diz">${a.r}</p>${Object.keys(
        BLOCOS,
      )
        .filter((k) => a[k])
        .map((k) => BLOCOS[k](a[k], escolha, contatos))
        .join("")}`;
  }
  function abrir(i, diz = true) {
    const desce = i > atual;
    atual = i;
    escolha = {};
    pintar();
    const r = $(".resp");
    r.scrollTop = 0;
    // o conteúdo entra pelo lado de onde vem
    r.classList.remove("sobe", "desce");
    r.getBoundingClientRect(); // recomeça a animação
    r.classList.add(desce ? "desce" : "sobe");
    for (const c of [el, toques])
      c?.querySelectorAll("[data-q]").forEach((b) =>
        b.toggleAttribute("aria-current", +b.dataset.q === i),
      );
    const [antes, depois] = el.querySelectorAll(".pe span");
    antes.textContent = ASSUNTOS[vizinho(-1)].nome;
    depois.textContent = ASSUNTOS[vizinho(1)].nome;
    if (diz && aviso) aviso.textContent = `${ASSUNTOS[i].q} ${ASSUNTOS[i].r}`;
  }
  // trocar de aba ou de tecnologia mantém o resto da página parado
  function escolher(novo, foco) {
    escolha = novo;
    const r = $(".resp"),
      topo = r.scrollTop;
    r.classList.remove("sobe", "desce");
    pintar();
    r.scrollTop = topo;
    r.querySelector(foco)?.focus({ preventScroll: true });
  }
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.q) abrir(+d.q);
    else if (d.anda) abrir(vizinho(+d.anda));
    else if (d.abaNote)
      escolher({ aba: d.abaNote }, `[data-aba-note="${d.abaNote}"]`);
    else if (d.item)
      escolher({ ...escolha, item: +d.item }, `[data-item="${d.item}"]`);
    else if ("copiaNote" in d) {
      const s = b.querySelector("b");
      const diz = (t) => () => (s.textContent = t),
        falhou = diz("Copie o endereço abaixo");
      if (navigator.clipboard)
        navigator.clipboard
          .writeText(contatos.correio)
          .then(diz("Copiado"), falhou);
      else falhou();
    }
  });
  abrir(0, false);

  return {
    // a seção é refeita a cada visita, então os botões do celular também
    comecar(caixaDeToques, regiao) {
      aviso = regiao;
      toques = leve ? caixaDeToques : null;
      if (toques) {
        toques.innerHTML = ASSUNTOS.map(
          (a, i) => `<button data-q="${i}">${icone(a.id)}${a.nome}</button>`,
        ).join("");
        toques.onclick = (e) => {
          const b = e.target.closest("[data-q]");
          if (b) abrir(+b.dataset.q);
        };
      }
      abrir(0, false);
    },
    ligar(v) {
      if (v === ligado) return;
      ligado = v;
      el.classList.toggle("on", v);
      el.inert = !v;
    },
    // devolve true quando a tecla era para o notebook
    teclou(e) {
      if (!ligado || e.ctrlKey || e.metaKey || e.altKey) return false;
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!d) return false;
      abrir(vizinho(d));
      e.preventDefault();
      return true;
    },
    // os quatro cantos da tela do modelo, em pixels: a página é deformada para caber neles
    encaixar(novos) {
      // parada de verdade quando nada mudou: redesenhar à toa deixa as fotos em branco
      if (
        cantos?.every(
          (c, i) =>
            Math.abs(c[0] - novos[i][0]) + Math.abs(c[1] - novos[i][1]) < 0.06,
        )
      )
        return;
      cantos = novos;
      const [a, b, c, d] = novos,
        dx1 = b[0] - c[0],
        dx2 = d[0] - c[0],
        dx3 = a[0] - b[0] + c[0] - d[0],
        dy1 = b[1] - c[1],
        dy2 = d[1] - c[1],
        dy3 = a[1] - b[1] + c[1] - d[1],
        det = dx1 * dy2 - dx2 * dy1,
        g = (dx3 * dy2 - dx2 * dy3) / det,
        h = (dx1 * dy3 - dx3 * dy1) / det,
        m = [
          [
            (b[0] - a[0] + g * b[0]) / W,
            (b[1] - a[1] + g * b[1]) / W,
            0,
            g / W,
          ],
          [
            (d[0] - a[0] + h * d[0]) / H,
            (d[1] - a[1] + h * d[1]) / H,
            0,
            h / H,
          ],
          [0, 0, 1, 0],
          [a[0], a[1], 0, 1],
        ];
      el.style.transform = `matrix3d(${m
        .flat()
        .map((x) => +x.toFixed(7))
        .join()})`;
    },
  };
}

// de longe, a tela mostra só o convite
export function telaDeLonge(canvas, textura) {
  const g = canvas.getContext("2d"),
    { width: w, height: h } = canvas;
  g.fillStyle = "#fbf6ed";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#e9ddca";
  g.fillRect(0, 0, w, 48);
  g.textAlign = "center";
  g.fillStyle = "#2a2018";
  g.font = "640 104px Archivo, sans-serif";
  g.fillText("Pode perguntar", w / 2, h / 2 + 50);
  textura.needsUpdate = true;
}
