// O que o Google lê para saber quem é a pessoa e o que é cada projeto (schema.org).
import { assunto, type Projeto } from "./conteudo";
import {
  CORREIO,
  DESCRICAO,
  GITHUB,
  LINKEDIN,
  NOME,
  SITE,
  TITULO,
} from "./site";

const PESSOA = `${SITE}/#pessoa`;

export function pessoa() {
  const tec = Object.values(assunto("tecnologias").tec ?? {})
    .flat()
    .map(([nome]) => nome);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE}/#site`,
        url: SITE,
        name: NOME,
        inLanguage: "pt-BR",
        publisher: { "@id": PESSOA },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE}/#pagina`,
        url: SITE,
        name: TITULO,
        description: DESCRICAO,
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${SITE}/#site` },
        mainEntity: { "@id": PESSOA },
      },
      {
        "@type": "Person",
        "@id": PESSOA,
        name: NOME,
        alternateName: ["Raphael Oliveira", "Raphael Moura"],
        url: SITE,
        email: `mailto:${CORREIO}`,
        jobTitle: "Tech Lead",
        description: DESCRICAO,
        worksFor: { "@type": "Organization", name: "Grupo Boticário" },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Ibirité",
          addressRegion: "MG",
          addressCountry: "BR",
        },
        alumniOf: ["XP Educação", "Centro Universitário Una", "CEFET-MG"].map(
          (name) => ({ "@type": "CollegeOrUniversity", name }),
        ),
        knowsAbout: [
          "Arquitetura de software",
          "Liderança técnica",
          "Engenharia com IA",
          ...tec,
        ],
        knowsLanguage: ["pt-BR", "en"],
        sameAs: [LINKEDIN, GITHUB],
      },
    ],
  };
}

export function projeto(p: Projeto) {
  const url = `${SITE}/projetos/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: p.nome,
        url: p.link,
        description: p.frase,
        applicationCategory: p.categoria,
        operatingSystem: "Web",
        inLanguage: "pt-BR",
        author: { "@type": "Person", "@id": PESSOA, name: NOME, url: SITE },
        mainEntityOfPage: url,
        ...(p.img && { image: `${SITE}/estudio/telas/${p.img}.webp` }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: NOME, item: SITE },
          { "@type": "ListItem", position: 2, name: p.nome, item: url },
        ],
      },
    ],
  };
}
