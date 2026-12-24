import { GITHUB, LINKEDIN, NOME } from "@/lib/site";

import e from "./texto.module.css";

// Os links para "/" são <a> de propósito: o estúdio precisa começar numa página limpa.
export function Moldura({ children }: { children: React.ReactNode }) {
  return (
    <div className={e.pagina}>
      <header className={`${e.faixa} ${e.topo}`}>
        <a href="/simples">{NOME}</a>
        <nav aria-label="Principal" className={e.menu}>
          <a href="/simples#projetos">Projetos</a>
          <a href="/simples#carreira">Carreira</a>
          <a href="/simples#contato">Contato</a>
          <a href="/">Ver em 3D</a>
        </nav>
      </header>
      <main>{children}</main>
      <footer className={`${e.faixa} ${e.pe}`}>
        <p>
          Site feito pela <a href="https://hashord.com">Hashord</a>
        </p>
        <a href={LINKEDIN} rel="me">
          LinkedIn
        </a>
        <a href={GITHUB} rel="me">
          GitHub
        </a>
        <a href="/privacidade">Privacidade</a>
      </footer>
    </div>
  );
}
