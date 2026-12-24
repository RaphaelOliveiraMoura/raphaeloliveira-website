// Confere o recado do caderno antes de mandar. Serve ao servidor e aos testes, sem depender de rede.
export const LIMITE_RECADO = 2000;
const CORREIO_VALIDO = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
// o assunto sai desta lista, nunca do texto livre de quem escreve
export const ASSUNTOS_RECADO = [
  "Vim pelo seu site",
  "Uma vaga",
  "Um projeto",
  "Um oi",
];

export interface Recado {
  texto: string;
  de: string;
  assunto: string;
}
export function lerRecado(
  corpo: unknown,
): { recado: Recado } | { erro: string } | { robo: true } {
  if (typeof corpo !== "object" || corpo === null)
    return { erro: "Não entendi o recado." };
  const c = corpo as Record<string, unknown>,
    campo = (k: string) =>
      typeof c[k] === "string" ? (c[k] as string).trim() : "";
  if (campo("site")) return { robo: true }; // campo escondido: gente não preenche
  const texto = campo("texto"),
    de = campo("de"),
    assunto = campo("assunto");
  if (!texto) return { erro: "Escreva o recado antes de enviar." };
  if (texto.length > LIMITE_RECADO)
    return { erro: "O recado ficou longo demais." };
  if (de.length > 200 || !CORREIO_VALIDO.test(de))
    return { erro: "Confira o seu e-mail." };
  return {
    recado: {
      texto,
      de,
      assunto: ASSUNTOS_RECADO.includes(assunto)
        ? assunto
        : ASSUNTOS_RECADO[0]!,
    },
  };
}

// poucos recados por endereço, na memória desta instância: segura o abuso simples sem depender de banco
export function criarFreio(maximo: number, janela: number) {
  const vistos = new Map<string, number[]>();
  return (quem: string, agora = Date.now()) => {
    if (vistos.size > 5000) vistos.clear();
    const h = (vistos.get(quem) ?? []).filter((t) => agora - t < janela);
    if (h.length >= maximo) return false;
    vistos.set(quem, [...h, agora]);
    return true;
  };
}
