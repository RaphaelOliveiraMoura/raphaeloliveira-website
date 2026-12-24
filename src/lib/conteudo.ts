// O estúdio em 3D e as páginas de texto leem o mesmo conteúdo (src/estudio). Aqui ele só ganha tipos.
import { EMPRESAS as empresas } from "@/estudio/carreira";
import { CASOS } from "@/estudio/projetos";
import { ASSUNTOS as assuntos } from "@/estudio/respostas";

export interface Projeto {
  id: string;
  slug: string;
  nome: string;
  frase: string;
  img?: string;
  numero: string;
  legenda: string;
  problema: string;
  decisao: string;
  feito: string[];
  categoria: string;
  link?: string;
}
export const PROJETOS = Object.entries(CASOS).map(([id, c]) => ({
  id,
  ...c,
})) as Projeto[];
// sem endereço público não há o que visitar: aparece na lista, mas não ganha página
export const COM_PAGINA = PROJETOS.filter((p) => p.link);

interface Cargo {
  nome: string;
  quando: string;
  itens: [string, string][];
}
interface Empresa {
  nome: string;
  quando: string;
  cargos: Cargo[];
  tec?: string;
}
export const EMPRESAS = (
  Object.values(empresas) as unknown as Empresa[]
).reverse();

type Cartao = [icone: string, titulo: string, texto: string];
interface Assunto {
  id: string;
  q: string;
  r: string;
  nota?: [string, string];
  cartoes?: Cartao[];
  tec?: Record<string, [string, string, string, string][]>;
  ia?: Record<string, [string, Cartao[]]>;
  lista?: [string, string, string][];
}
export function assunto(id: string): Assunto {
  const a = (assuntos as unknown as Assunto[]).find((x) => x.id === id);
  if (!a) throw new Error(`assunto sem texto: ${id}`);
  return a;
}
