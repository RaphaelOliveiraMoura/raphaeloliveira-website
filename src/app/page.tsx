import type { Metadata } from "next";

import { Dados } from "@/components/dados";
import { Estudio } from "@/components/estudio";
import { VersaoSimples } from "@/components/versao-simples";

import { pessoa } from "@/lib/dados-estruturados";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Inicio() {
  return (
    <>
      <link
        as="font"
        crossOrigin="anonymous"
        href="/estudio/fontes/archivo.woff2"
        rel="preload"
        type="font/woff2"
      />
      <Dados de={pessoa()} />
      <Estudio>
        <VersaoSimples />
      </Estudio>
    </>
  );
}
