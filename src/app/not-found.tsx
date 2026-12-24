import type { Metadata } from "next";

import { Moldura } from "@/components/moldura";

import e from "@/components/texto.module.css";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false },
};

export default function NaoAchei() {
  return (
    <Moldura>
      <div className={`${e.faixa} ${e.abre}`}>
        <h1>Esta página não existe</h1>
        <p className={e.sub}>O endereço mudou ou foi digitado errado.</p>
        <div className={e.acoes}>
          <a className={`${e.botao} ${e.forte}`} href="/">
            Ir para o início
          </a>
        </div>
      </div>
    </Moldura>
  );
}
