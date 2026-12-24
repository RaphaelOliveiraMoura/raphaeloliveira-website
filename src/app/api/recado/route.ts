import { createTransport } from "nodemailer";

import { criarFreio, lerRecado } from "@/lib/recado";
import { CORREIO } from "@/lib/site";

export const runtime = "nodejs";

const passa = criarFreio(5, 10 * 60 * 1000);
const responde = (status: number, corpo: object) =>
  Response.json(corpo, { status, headers: { "cache-control": "no-store" } });

// Manda pelo Gmail do Raphael, com senha de app (RECADO_SMTP_USER e RECADO_SMTP_SENHA na Vercel).
// Sem elas responde 503, e a página oferece o caminho pelo programa de e-mail.
export async function POST(pedido: Request) {
  const origem = pedido.headers.get("origin");
  if (origem && new URL(origem).host !== pedido.headers.get("host"))
    return responde(403, { erro: "Envie pelo site." });
  const lido = lerRecado(await pedido.json().catch(() => null));
  if ("robo" in lido) return responde(200, { ok: true });
  if ("erro" in lido) return responde(400, { erro: lido.erro });
  const quem =
    pedido.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  if (!passa(quem))
    return responde(429, {
      erro: "Muitos recados seguidos. Tente daqui a pouco.",
    });
  const user = process.env.RECADO_SMTP_USER,
    pass = process.env.RECADO_SMTP_SENHA;
  if (!user || !pass)
    return responde(503, { erro: "O envio pelo site está desligado." });
  const { texto, de, assunto } = lido.recado;
  try {
    await createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
      connectionTimeout: 8000,
      socketTimeout: 12000,
    }).sendMail({
      from: { name: "raphaeloliveira.dev", address: user },
      to: CORREIO,
      replyTo: de,
      subject: `${assunto} (raphaeloliveira.dev)`,
      text: `${texto}\n\nDe: ${de}`,
    });
    return responde(200, { ok: true });
  } catch (e) {
    // só o código do erro: o texto e o e-mail de quem escreveu não vão para o log
    console.error("recado não saiu:", (e as { code?: string }).code ?? "?");
    return responde(502, { erro: "Não consegui enviar agora." });
  }
}
