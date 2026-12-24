import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { Dados } from "@/components/dados";
import { Moldura } from "@/components/moldura";

import { COM_PAGINA } from "@/lib/conteudo";
import { projeto } from "@/lib/dados-estruturados";
import { NOME } from "@/lib/site";

import e from "@/components/texto.module.css";

interface Rota {
  params: Promise<{ slug: string }>;
}
export const dynamicParams = false;
export const generateStaticParams = () =>
  COM_PAGINA.map(({ slug }) => ({ slug }));

async function achar(params: Rota["params"]) {
  const { slug } = await params;
  return COM_PAGINA.find((p) => p.slug === slug);
}

export async function generateMetadata({ params }: Rota): Promise<Metadata> {
  const p = await achar(params);
  if (!p) return {};
  const url = `/projetos/${p.slug}`,
    description = `${p.frase} Projeto de ${NOME}, feito com ${p.feito.join(", ")}.`;
  return {
    title: p.nome,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      siteName: NOME,
      title: `${p.nome} | ${NOME}`,
      description,
      url,
      images: [
        {
          url: `/estudio/compartilhar/${p.slug}.jpg`,
          width: 1200,
          height: 630,
          alt: `Tela do ${p.nome}`,
        },
      ],
    },
  };
}

export default async function PaginaDoProjeto({ params }: Rota) {
  const p = await achar(params);
  if (!p) notFound();
  const outros = COM_PAGINA.filter((x) => x !== p);
  return (
    <Moldura>
      <Dados de={projeto(p)} />
      <article>
        <div className={`${e.faixa} ${e.abre}`}>
          <h1>{p.nome}</h1>
          <p className={e.sub}>{p.frase}</p>
          <div className={e.acoes}>
            <a className={`${e.botao} ${e.forte}`} href={p.link}>
              Ver no ar
            </a>
          </div>
          {p.img && (
            <Image
              alt={`Tela do ${p.nome}`}
              className={e.tela}
              height={400}
              priority
              src={`/estudio/telas/${p.img}.webp`}
              unoptimized
              width={640}
            />
          )}
        </div>
        <div className={`${e.faixa} ${e.parte} ${e.par}`}>
          <div>
            <p className={e.numero}>{p.numero}</p>
            <p>{p.legenda}</p>
          </div>
          <div>
            <h2>Problema</h2>
            <p>{p.problema}</p>
          </div>
          <div>
            <h2>Decisão</h2>
            <p>{p.decisao}</p>
          </div>
          <div>
            <h2>Tecnologias</h2>
            <p>{p.feito.join(", ")}</p>
          </div>
        </div>
      </article>
      <nav aria-label="Outros projetos" className={`${e.faixa} ${e.parte}`}>
        <h2>Outros projetos</h2>
        <div className={e.acoes}>
          {outros.map((x) => (
            <a className={e.botao} href={`/projetos/${x.slug}`} key={x.slug}>
              {x.nome}
            </a>
          ))}
        </div>
      </nav>
    </Moldura>
  );
}
