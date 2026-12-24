// Provisório: o painel em que o Raphael troca de versão e compara. A escolha mora no endereço (?carga=cidade&troca=janela...).
export const TEMAS = {
  carga: {
    nome: "Carregamento",
    op: { cidade: "Cidade", tracos: "Traços", cracha: "Crachá", hoje: "Hoje" },
  },
  troca: {
    nome: "Troca de visita",
    op: {
      janela: "Janela",
      interruptor: "Interruptor",
      objetos: "Objetos",
      hoje: "Hoje",
    },
  },
  perguntas: {
    nome: "Perguntas",
    op: {
      sala: "A sala responde",
      conversa: "Conversa",
      cartas: "Cartas",
      hoje: "Hoje",
    },
  },
  curriculo: {
    nome: "Currículo",
    op: { foco: "Por foco", vaga: "Por vaga", anos: "Por ano" },
  },
};
const url = new URLSearchParams(location.search);
export const VAR = Object.fromEntries(
  Object.entries(TEMAS).map(([t, { op }]) => [
    t,
    op[url.get(t)] ? url.get(t) : Object.keys(op)[0],
  ]),
);
const guardar = () =>
  history.replaceState({}, "", `?${new URLSearchParams(VAR)}${location.hash}`);

export function criarPainel(aoTrocar) {
  const p = document.createElement("details");
  p.id = "variacoes";
  const pintar = () => {
    p.innerHTML = `<summary>Variações</summary><div>${Object.entries(TEMAS)
      .map(
        ([t, { nome, op }]) =>
          `<fieldset><legend>${nome}</legend>${Object.entries(op)
            .map(
              ([k, n]) =>
                `<button data-tema="${t}" data-op="${k}" aria-pressed="${VAR[t] === k}">${n}</button>`,
            )
            .join("")}</fieldset>`,
      )
      .join("")}</div>`;
  };
  pintar();
  p.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tema]");
    if (!b) return;
    e.stopPropagation();
    VAR[b.dataset.tema] = b.dataset.op;
    guardar();
    pintar();
    if (innerWidth < 900) p.open = false;
    aoTrocar(b.dataset.tema);
  });
  document.body.append(p);
}
