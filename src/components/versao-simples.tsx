import Image from "next/image";

import { assunto, EMPRESAS, PROJETOS } from "@/lib/conteudo";
import { CORREIO, LINKEDIN, NOME } from "@/lib/site";

import e from "./texto.module.css";

import { Moldura } from "./moldura";
import { Recado } from "./recado";

// Tudo o que o estúdio conta, em texto: para quem não roda 3D, para leitor de tela e para a busca.
export function VersaoSimples() {
  const ia = assunto("ia"),
    tec = assunto("tecnologias"),
    casa = assunto("casa"),
    hashord = assunto("hashord"),
    formacao = assunto("formacao");
  return (
    <Moldura>
      <section className={`${e.faixa} ${e.abre}`}>
        <h1>{NOME}</h1>
        <p className={e.sub}>
          Tech Lead no Grupo Boticário. Trabalho com arquitetura de software,
          desenvolvimento full stack e engenharia com IA. Programo há mais de 10
          anos.
        </p>
        <div className={e.acoes}>
          <a className={`${e.botao} ${e.forte}`} href="#projetos">
            Ver projetos
          </a>
          <a className={e.botao} href="#carreira">
            Ver a carreira
          </a>
          <a className={e.botao} href="#contato">
            Falar comigo
          </a>
        </div>
      </section>

      <section className={`${e.faixa} ${e.parte}`} id="projetos">
        <h2>Projetos</h2>
        <ul className={e.projetos}>
          {PROJETOS.map((p) => (
            <li key={p.id}>
              {p.img && (
                <Image
                  alt={`Tela do ${p.nome}`}
                  height={400}
                  src={`/estudio/telas/${p.img}.webp`}
                  unoptimized
                  width={640}
                />
              )}
              <h3>
                {p.link ? <a href={`/projetos/${p.slug}`}>{p.nome}</a> : p.nome}
              </h3>
              <p>{p.frase}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${e.faixa} ${e.parte}`} id="carreira">
        <h2>Carreira</h2>
        {EMPRESAS.map((x) => (
          <div className={e.empresa} key={x.nome}>
            <div>
              <h3>{x.nome}</h3>
              <p className={e.fraca}>{x.quando}</p>
            </div>
            <div>
              {x.cargos.map((c) => (
                <div className={e.cargo} key={c.nome}>
                  <h3>{c.nome}</h3>
                  <p className={e.fraca}>{c.quando}</p>
                  <dl>
                    {c.itens.map(([t, d]) => (
                      <div key={t}>
                        <dt>{t}</dt>
                        <dd>{d}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
              {x.tec && (
                <p className={`${e.sub} ${e.perto} ${e.fraca}`}>{x.tec}</p>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className={`${e.faixa} ${e.parte}`} id="ia">
        <h2>IA no trabalho</h2>
        <p className={`${e.sub} ${e.perto}`}>{ia.r}</p>
        <div className={e.colunas}>
          {Object.entries(ia.ia ?? {}).map(([nome, [, itens]]) => (
            <div key={nome}>
              <h3>{nome}</h3>
              <ul>
                {itens.map(([, t, d]) => (
                  <li key={t}>
                    <b>{t}</b>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className={`${e.faixa} ${e.parte}`} id="tecnologias">
        <h2>Tecnologias</h2>
        <div className={e.colunas}>
          {Object.entries(tec.tec ?? {}).map(([nome, itens]) => (
            <div key={nome}>
              <h3>{nome}</h3>
              <ul>
                {itens.map(([t, , , d]) => (
                  <li key={t}>
                    <b>{t}</b>
                    <span className={e.fraca}>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className={`${e.faixa} ${e.parte}`} id="formacao">
        <h2>Formação e idiomas</h2>
        <p className={`${e.sub} ${e.perto}`}>{formacao.r}</p>
        <ol className={e.lista}>
          {formacao.lista?.map(([quando, t, d]) => (
            <li key={t}>
              <span className={e.fraca}>{quando}</span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${e.faixa} ${e.parte}`} id="sobre">
        <div className={e.par}>
          <div>
            <h2>Onde moro</h2>
            <p>{casa.r}</p>
            <p>{casa.nota?.[1]}</p>
          </div>
          <div>
            <h2>Hashord</h2>
            <p>{hashord.r}</p>
            <p>
              <a href="https://hashord.com">Abrir o site da Hashord</a>
            </p>
          </div>
        </div>
      </section>

      <section className={`${e.faixa} ${e.parte}`} id="contato">
        <h2>Vamos conversar?</h2>
        <p className={`${e.sub} ${e.perto}`}>
          Deixe um recado aqui, escreva para{" "}
          <a href={`mailto:${CORREIO}`}>{CORREIO}</a> ou me chame no{" "}
          <a href={LINKEDIN} rel="me">
            LinkedIn
          </a>
          .
        </p>
        <Recado />
      </section>
    </Moldura>
  );
}
