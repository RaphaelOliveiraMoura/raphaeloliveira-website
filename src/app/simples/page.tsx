import type { Metadata } from "next";

import { VersaoSimples } from "@/components/versao-simples";

// o mesmo conteúdo da página inicial: para a busca, a principal é ela
export const metadata: Metadata = {
  title: "Versão simples",
  alternates: { canonical: "/" },
};

export default function Simples() {
  return <VersaoSimples />;
}
