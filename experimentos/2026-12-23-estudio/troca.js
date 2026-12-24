// A troca de visita, em três versões: a janela dividida em três mundos, um interruptor de parede, ou os objetos da mesa.
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONE = {
  trabalho: svg(
    '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  ),
  codigo: svg(
    '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"/>',
  ),
  futebol: svg(
    '<circle cx="12" cy="12" r="9"/><path d="M12 7.6l4.2 3-1.6 4.9H9.4l-1.6-4.9zM12 3v4.6M16.2 10.6l4.5-1.4M14.6 15.5l2.6 3.8M9.4 15.5l-2.6 3.8M7.8 10.6L3.3 9.2"/>',
  ),
};
export const MUNDOS = {
  trabalho: ["Trabalho", "Projetos, carreira e contato"],
  codigo: ["Código", "Como esta sala foi feita"],
  futebol: ["Futebol", "Camp Nou, Barça e um desafio"],
};
const TODOS = Object.keys(MUNDOS);

export function montarTroca(nav, tipo) {
  document.body.dataset.troca = tipo;
  nav.innerHTML = {
    janela: `<button id="abrejanela" aria-haspopup="true">${svg('<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M9 5v14M15 5v14"/>')}<span>Trocar de visita</span></button>`,
    interruptor: TODOS.map(
      (k) =>
        `<button data-ir="${k}">${ICONE[k]}<span>${MUNDOS[k][0]}</span></button>`,
    ).join(""),
    objetos: TODOS.map(
      (k) =>
        `<button data-ir="${k}"><img src="objetos/${k}.webp" alt="" width="120" height="120"><span>${MUNDOS[k][0]}</span></button>`,
    ).join(""),
    hoje: TODOS.map(
      (k) => `<button data-ir="${k}">${MUNDOS[k][0]}</button>`,
    ).join(""),
  }[tipo];
}

// os três vidros da janela viram botões; em pé, são três faixas, porque a tela estreita não mostra a janela inteira
export function criarFaixas(el, { leve, projetar }) {
  el.innerHTML = `<p>Para onde você quer ir?</p>${TODOS.map((k, i) => `<button data-ir="${k}" data-vidro="${i}"><b>${MUNDOS[k][0]}</b><span>${MUNDOS[k][1]}</span></button>`).join("")}<button class="x" aria-label="Ficar nesta visita">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
  const vidros = [...el.querySelectorAll("[data-vidro]")];
  let sob = -1;
  vidros.forEach((b, i) => {
    for (const e of ["pointerenter", "focus"])
      b.addEventListener(e, () => (sob = i));
    for (const e of ["pointerleave", "blur"])
      b.addEventListener(e, () => (sob = -1));
  });
  return {
    sob: () => sob,
    abrir(atual) {
      el.hidden = false;
      sob = -1;
      vidros.forEach((b) =>
        b.toggleAttribute("aria-current", b.dataset.ir === atual),
      );
    },
    fechar() {
      el.hidden = true;
    },
    // cada botão cobre o vidro dele na tela
    arrumar() {
      vidros.forEach((b, i) => {
        const [x0, x1, y1, y0] = leve
            ? [-1.72, 1.72, 3.3 - i * 1.1, 2.2 - i * 1.1]
            : [-3.93 + i * 2.62, -1.31 + i * 2.62, 3.2, 0.12],
          a = projetar(x0, y1),
          c = projetar(x1, y0),
          l = Math.max(leve ? 12 : 0, a[0]),
          d = Math.min(innerWidth - (leve ? 12 : 0), c[0]);
        b.style.cssText = `left:${l}px;top:${a[1]}px;width:${d - l}px;height:${c[1] - a[1]}px`;
      });
    },
  };
}
