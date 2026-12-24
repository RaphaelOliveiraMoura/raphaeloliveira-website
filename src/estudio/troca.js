// A troca de visita: os três objetos da mesa ficam no topo, e a câmera mergulha no escolhido.
export const MUNDOS = {
  trabalho: "Trabalho",
  codigo: "Código",
  futebol: "Futebol",
};

export function montarTroca(nav) {
  nav.innerHTML = Object.entries(MUNDOS)
    .map(
      ([k, nome]) =>
        `<button data-ir="${k}"><img src="/estudio/objetos/${k}.webp" alt="" width="120" height="120"><span>${nome}</span></button>`,
    )
    .join("");
}
