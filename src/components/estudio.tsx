"use client";

import { useEffect, useState } from "react";

import estilo from "./estudio.module.css";

// O estúdio cuida sozinho destes elementos (src/estudio/app.js). O React só os entrega prontos e não mexe mais neles.
const SETA = (d: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const CASCA = `<canvas id="c" aria-hidden="true"></canvas>
<div id="carga"><p>Raphael de Oliveira Moura</p><b class="quanto">0%</b><span class="frase">Acendendo a cidade</span><a href="/simples">Ver a versão simples</a></div>
<header><a href="#" id="nome">Raphael de Oliveira Moura</a><nav aria-label="Visitas"></nav></header>
<main id="rolo"></main><div id="ancoras"></div><div id="pontos"></div>
<div id="toques" aria-hidden="true"></div><div id="dica" aria-hidden="true"></div>
<footer id="barra" hidden><button id="volta" aria-label="Voltar">${SETA("M19 12H5M11 6l-6 6 6 6")}</button><div id="linhaf"><ol id="passos"></ol><b id="pino"></b><p id="onde"></p></div><button id="segue"><span></span>${SETA("M5 12h14M13 6l6 6-6 6")}</button></footer>
<aside id="caso" aria-live="polite" hidden></aside>
<aside id="note" aria-label="Perguntas para o Raphael" inert></aside>
<aside id="cv" aria-label="Currículo" hidden></aside><aside id="insp" hidden></aside>
<textarea id="papel" class="fantasma" aria-label="Seu recado para o Raphael"></textarea>
<aside id="carta" hidden></aside><div id="caixa" hidden><span></span></div>
<p id="arraste" aria-hidden="true">${SETA("M8 8l-4 4 4 4M16 8l4 4-4 4M4 12h16")}Arraste para olhar a sala</p>`;

function temPlaca() {
  try {
    const g = document.createElement("canvas").getContext("webgl2");
    g?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!g;
  } catch {
    return false;
  }
}

// Sem placa de vídeo, sem JavaScript ou com erro na abertura, quem aparece é a versão em texto (children).
export function Estudio({ children }: { children: React.ReactNode }) {
  const [modo, setModo] = useState<"estudio" | "simples">("estudio");
  useEffect(() => {
    async function abrir() {
      if (!temPlaca()) return setModo("simples");
      try {
        await import("@/estudio/app.js");
      } catch (e) {
        console.error("o estúdio não abriu", e);
        // os estilos do estúdio já podem estar na página: recomeça numa limpa
        location.replace("/simples");
      }
    }
    void abrir();
  }, []);
  return (
    <>
      <div
        className={estilo.casca}
        data-casca
        dangerouslySetInnerHTML={{ __html: CASCA }}
        hidden={modo === "simples"}
      />
      <noscript>
        <style>{`[data-casca]{display:none!important}[data-texto]{display:block!important}`}</style>
      </noscript>
      <div data-texto hidden={modo !== "simples"}>
        {children}
      </div>
    </>
  );
}
