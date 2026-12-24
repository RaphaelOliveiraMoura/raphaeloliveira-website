// A sala responde: cada pergunta leva o olhar até o objeto que prova a resposta.
import { PERGUNTAS } from "./entrevista.js";

// onde a câmera vai em cada pergunta: um crachá na parede, a tela do notebook, uma maquete da estante ou o caderno
export const LUGAR = [
  "cracha:boticario",
  "cracha:nata",
  "tela",
  "maquete:nexus",
  "maquete:terminal",
  "caderno",
];
const TECS = [
  "TypeScript",
  "Node.js",
  "NestJS",
  "React",
  "Next.js",
  "React Native",
  "Electron",
  "AWS",
  "PostgreSQL",
  "Docker",
];

export const lista = (menos = -1) =>
  PERGUNTAS.map((p, i) =>
    i === menos ? "" : `<button data-perg="${i}">${p.q}</button>`,
  ).join("");

export const resposta = (i, fechar) =>
  `${fechar}<h3>${PERGUNTAS[i].q}</h3><p class="fala">${PERGUNTAS[i].r}</p>${PERGUNTAS[i].ir && PERGUNTAS[i].ir[1] !== "caderno" ? `<div class="bts"><button class="bt" data-ir="${PERGUNTAS[i].ir[1]}">${PERGUNTAS[i].ir[0]}</button></div>` : ""}<div class="outras"><p>Outra pergunta</p>${lista(i)}</div>`;

// na pergunta das tecnologias, a tela mostra os nomes grandes
export function telaNomes(canvas, textura, nomes = TECS, colunas = 2) {
  const g = canvas.getContext("2d"),
    { width: w, height: h } = canvas;
  g.fillStyle = "#0b0f17";
  g.fillRect(0, 0, w, h);
  g.textAlign = "left";
  g.font = "640 92px Archivo, sans-serif";
  nomes.forEach((t, i) => {
    g.fillStyle = i % 3 ? "#e8eefb" : "#8fbcff";
    g.fillText(
      t,
      60 + (i % colunas) * 560,
      150 + Math.floor(i / colunas) * 128,
      500,
    );
  });
  textura.needsUpdate = true;
}
