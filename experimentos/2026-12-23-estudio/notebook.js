// A tela do notebook na parada Perguntas: uma página de verdade, encaixada na tela do modelo 3D. Dá para digitar, clicar,
// rolar e usar o teclado. Três versões em avaliação: painel (lista ao lado), busca e conversa.
import { achar, BASE, limpo } from "./respostas.js";

const SETA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  LUPA = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>`,
  SOBE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`;
const escapa = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
// o texto chega palavra por palavra
const falar = (t) =>
  t
    .split(" ")
    .map((p, i) => `<i style="--n:${i}">${p}</i>`)
    .join(" ");

function visual(x) {
  if (x.passos)
    return `<ol class="passos">${x.passos.map(([q, a, b], i) => `<li style="--n:${i}"><time>${q}</time><b>${a}</b><span>${b}</span></li>`).join("")}</ol>`;
  if (x.grupos)
    return `<dl class="grupos">${x.grupos.map(([n, ts], i) => `<div style="--n:${i}"><dt>${n}</dt><dd>${ts.map((t) => `<b>${t}</b>`).join("")}</dd></div>`).join("")}</dl>`;
  if (x.telas)
    return `<div class="telas">${x.telas.map(([f, n, u], i) => `<a style="--n:${i}" href="${u}" target="_blank" rel="noopener"><img src="telas/${f}.webp" alt=""><b>${n}</b></a>`).join("")}</div>`;
  if (x.foto) return `<img class="foto" src="${x.foto}" alt="">`;
  return "";
}
const acao = (x) =>
  x.ir
    ? `<button class="acao" ${x.ir[1] === "caderno" ? 'data-mexe="pasta"' : `data-ir="${x.ir[1]}"`}>${x.ir[0]} ${SETA}</button>`
    : "";
const resposta = (x) =>
  `<p class="diz">${falar(x.r)}</p>${visual(x)}${acao(x)}`;
const botao = (i, cls = "") =>
  `<button data-q="${i}" class="${cls}">${BASE[i].q}</button>`;

// as perguntas que combinam com o que já foi escrito, da melhor para a pior
function filtrar(texto) {
  const t = limpo(texto).trim();
  if (!t) return [0, 1, 2, 3, 4];
  const ps = t.split(/\s+/).filter((p) => p.length > 1);
  return BASE.map((x, i) => {
    const q = limpo(x.q);
    return [
      i,
      (q.includes(t) ? 5 : 0) +
        (x.tem.test(t) ? 4 : 0) +
        ps.filter((p) => p.length > 2 && q.includes(p)).length,
    ];
  })
    .filter((x) => x[1])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map((x) => x[0]);
}

export function criarNotebook(el, { leve, calmo, tecla }) {
  const W = leve ? 470 : 920,
    H = Math.round((W * 762) / 1152),
    $ = (s) => el.querySelector(s);
  el.style.width = `${W}px`;
  el.style.height = `${H}px`;
  let tipo = "",
    ligado = false,
    atual = 0,
    marcada = 0,
    achadas = [],
    espera = 0,
    toques = null,
    ultima = "",
    aviso = null;
  const campo = (dica, icone) =>
    `<form class="campo">${icone === LUPA ? LUPA : ""}<input aria-label="Sua pergunta" placeholder="${dica}" maxlength="120" autocomplete="off" spellcheck="false" enterkeyhint="send"><button aria-label="Perguntar">${icone === LUPA ? SETA : SOBE}</button></form>`;
  // no celular, as perguntas ficam fora da tela do notebook, em tamanho de dedo
  const chips = (is) => {
    if (toques) {
      toques.innerHTML = is.map((i) => botao(i)).join("");
      toques.scrollLeft = 0;
    }
  };
  const anunciar = (x) => {
    if (aviso) aviso.textContent = x.r;
  };

  function painel(i) {
    atual = i;
    el.querySelectorAll("nav [data-q]").forEach((b) => {
      const eu = +b.dataset.q === i;
      b.toggleAttribute("aria-current", eu);
      if (eu) b.scrollIntoView({ block: "nearest" });
    });
    toques
      ?.querySelectorAll("[data-q]")
      .forEach((b) => b.toggleAttribute("aria-current", +b.dataset.q === i));
    $(".resp").innerHTML =
      `<h3>${BASE[i].q}</h3>${resposta(BASE[i])}${i === 5 ? "" : `<button class="prox" data-q="${(i + 1) % BASE.length}">Próxima: ${BASE[(i + 1) % BASE.length].q}</button>`}`;
    $(".resp").scrollTop = 0;
  }
  function listar() {
    const v = $("input").value;
    achadas = filtrar(v);
    marcada = 0;
    el.dataset.aberta = "";
    $(".achadas").innerHTML = achadas.length
      ? achadas.map((i, n) => botao(i, n ? "" : "marcada")).join("")
      : `<p>Não tenho essa pronta. Tecle Enter para me mandar por escrito.</p>`;
  }
  function marcar(d) {
    marcada = (marcada + d + achadas.length) % achadas.length;
    el.querySelectorAll(".achadas button").forEach((b, n) =>
      b.classList.toggle("marcada", n === marcada),
    );
  }
  function abrirBusca(x) {
    el.dataset.aberta = "sim";
    $("input").value = x.q ?? $("input").value;
    if (!leve) $("input").select();
    $(".achadas").innerHTML =
      `<div class="resp">${resposta(x)}</div><div class="mais">${x.segue.map((i) => botao(i)).join("")}</div>`;
    chips(x.segue);
  }
  function conversar(t, x) {
    clearTimeout(espera);
    $(".pensa")?.remove();
    $(".mais").innerHTML = "";
    const c = $(".papo");
    c.insertAdjacentHTML(
      "beforeend",
      `<p class="eu">${escapa(t)}</p><div class="ele pensa"><u></u><u></u><u></u></div>`,
    );
    const descer = () =>
      c.scrollTo({ top: c.scrollHeight, behavior: calmo ? "auto" : "smooth" });
    descer();
    espera = setTimeout(
      () => {
        $(".pensa")?.remove();
        c.insertAdjacentHTML(
          "beforeend",
          `<div class="ele">${resposta(x)}</div>`,
        );
        $(".mais").innerHTML = x.segue.map((i) => botao(i)).join("");
        chips(x.segue);
        // a resposta comprida começa a ser lida pelo começo
        const eu = [...c.querySelectorAll(".eu")].at(-1);
        c.scrollTo({
          top: eu.offsetTop - 14,
          behavior: calmo ? "auto" : "smooth",
        });
      },
      calmo ? 0 : 650,
    );
  }
  function perguntar(i, texto) {
    const x = BASE[i] ?? achar(texto);
    anunciar(x);
    if (tipo === "painel") painel(BASE.indexOf(x));
    else if (tipo === "busca") abrirBusca(x);
    else conversar(texto ?? x.q, x);
  }

  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (b) perguntar(+b.dataset.q);
  });
  el.addEventListener("submit", (e) => {
    e.preventDefault();
    const c = $("input"),
      t = c.value.trim();
    if (tipo === "busca") {
      if (el.dataset.aberta) return listar();
      return perguntar(achadas[marcada] ?? -1, t);
    }
    if (!t) return;
    c.value = "";
    perguntar(-1, t);
  });
  el.addEventListener("input", (e) => {
    if (e.data) tecla(e.data.at(-1));
    if (tipo === "busca") listar();
  });

  function montar() {
    clearTimeout(espera);
    el.dataset.tipo = tipo;
    el.dataset.aberta = "";
    if (tipo === "painel") {
      const temas = [...new Set(BASE.map((x) => x.tema))];
      el.innerHTML = `<nav class="rola" aria-label="Perguntas">${temas.map((t) => `<h4>${t}</h4>${BASE.map((x, i) => (x.tema === t ? botao(i) : "")).join("")}`).join("")}</nav><div class="resp rola"></div>`;
      chips(BASE.map((_, i) => i));
      painel(0);
    } else if (tipo === "busca") {
      el.innerHTML = `<h3>O que você quer saber?</h3>${campo("Escreva uma palavra: time, stack, inglês", LUPA)}<div class="achadas rola"></div>`;
      chips(BASE.map((_, i) => i));
      listar();
    } else {
      el.innerHTML = `<div class="papo rola"><div class="ele"><p class="diz">${falar("Oi, eu sou o Raphael. Deixei algumas respostas prontas aqui. O que você quer saber?")}</p></div></div><div class="mais">${[0, 4, 3].map((i) => botao(i)).join("")}</div>${campo("Escreva a sua pergunta")}`;
      chips([0, 4, 3, 2, 1, 6]);
    }
  }
  return {
    // cada visita à parada começa do zero
    comecar(t, caixaDeToques, regiao) {
      tipo = t;
      toques = leve ? caixaDeToques : null;
      aviso = regiao;
      if (toques)
        toques.onclick = (e) => {
          const b = e.target.closest("[data-q]");
          if (b) perguntar(+b.dataset.q);
        };
      montar();
    },
    ligar(v) {
      if (v === ligado) return;
      ligado = v;
      el.classList.toggle("on", v);
      el.inert = !v;
      if (v && !leve) $("input")?.focus({ preventScroll: true });
      if (!v && el.contains(document.activeElement))
        document.activeElement.blur();
    },
    // devolve true quando a tecla era para o notebook
    teclou(e) {
      if (!ligado || e.ctrlKey || e.metaKey || e.altKey) return false;
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (tipo === "painel") {
        if (!d) return false;
        painel((atual + d + BASE.length) % BASE.length);
      } else if (d && tipo === "busca") {
        if (el.dataset.aberta || !achadas.length) return false;
        marcar(d);
      } else {
        if (e.key.length === 1 && !e.target.matches("input,textarea"))
          $("input").focus({ preventScroll: true });
        return e.key.length === 1;
      }
      e.preventDefault();
      return true;
    },
    // os quatro cantos da tela do modelo, em pixels: a página é deformada para caber neles
    encaixar([a, b, c, d]) {
      const dx1 = b[0] - c[0],
        dx2 = d[0] - c[0],
        dx3 = a[0] - b[0] + c[0] - d[0],
        dy1 = b[1] - c[1],
        dy2 = d[1] - c[1],
        dy3 = a[1] - b[1] + c[1] - d[1],
        det = dx1 * dy2 - dx2 * dy1,
        g = (dx3 * dy2 - dx2 * dy3) / det,
        h = (dx1 * dy3 - dx3 * dy1) / det;
      const m = [
        (b[0] - a[0] + g * b[0]) / W,
        (b[1] - a[1] + g * b[1]) / W,
        0,
        g / W,
        (d[0] - a[0] + h * d[0]) / H,
        (d[1] - a[1] + h * d[1]) / H,
        0,
        h / H,
        0,
        0,
        1,
        0,
        a[0],
        a[1],
        0,
        1,
      ];
      const t = `matrix3d(${m.map((x) => +x.toFixed(7)).join()})`;
      if (t !== ultima) el.style.transform = ultima = t;
    },
  };
}

// de longe, a tela mostra só o convite
export function telaDeLonge(canvas, textura) {
  const g = canvas.getContext("2d"),
    { width: w, height: h } = canvas,
    pinta = () => {
      g.fillStyle = "#f6efe4";
      g.fillRect(0, 0, w, h);
      g.textAlign = "center";
      g.fillStyle = "#2a2018";
      g.font = "640 104px Archivo, sans-serif";
      g.fillText("Pode perguntar", w / 2, h / 2 + 36);
      textura.needsUpdate = true;
    };
  pinta();
}
