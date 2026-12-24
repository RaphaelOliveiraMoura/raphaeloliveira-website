import { Link } from "@/lib/i18n";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo";

export const metadata = generateSeoMetadata({
  title: "Política de Privacidade — Raphael Oliveira",
  description:
    "Como este site e o aplicativo Nexus Drive tratam dados: o que é coletado, para quê e como pedir a remoção.",
  path: "/privacidade",
});

const CONTACT_EMAIL = "raphaeldeoliveiramoura@gmail.com";
const UPDATED_AT = "17 de novembro de 2026";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-foreground">
      <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
        Atualizada em {UPDATED_AT}
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">
        Política de Privacidade
      </h1>
      <p className="mt-6 leading-relaxed text-muted-foreground">
        Esta página vale para o site raphaeloliveira.dev e para o aplicativo
        Nexus Drive. Os dois são mantidos por Raphael de Oliveira Moura.
      </p>

      <section className="mt-12 space-y-4 leading-relaxed">
        <h2 className="text-2xl font-semibold tracking-tight">Nexus Drive</h2>
        <p>
          O Nexus Drive é uma ferramenta de uso pessoal. Ela organiza o Google
          Drive do próprio autor e não é oferecida a outras pessoas.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>O que ela acessa:</strong> os arquivos e as pastas do Google
            Drive da conta que autorizou o acesso, com os nomes, os tamanhos, as
            datas e as permissões de compartilhamento.
          </li>
          <li>
            <strong>Para que usa:</strong> listar, mover e renomear arquivos e
            pastas, e ajustar o compartilhamento, a pedido do dono da conta.
          </li>
          <li>
            <strong>Onde os dados ficam:</strong> em um computador do próprio
            autor. Nada é enviado a terceiros, vendido ou usado para
            publicidade.
          </li>
          <li>
            <strong>Como revogar:</strong> o acesso pode ser retirado a qualquer
            momento em{" "}
            <a
              className="underline underline-offset-4"
              href="https://myaccount.google.com/permissions"
              rel="noreferrer"
              target="_blank"
            >
              myaccount.google.com/permissions
            </a>
            .
          </li>
        </ul>
        <p>
          O uso das informações recebidas das APIs do Google segue a{" "}
          <a
            className="underline underline-offset-4"
            href="https://developers.google.com/terms/api-services-user-data-policy"
            rel="noreferrer"
            target="_blank"
          >
            Política de Dados do Usuário dos Serviços de API do Google
          </a>
          , incluindo os requisitos de Uso Limitado.
        </p>
      </section>

      <section className="mt-12 space-y-4 leading-relaxed">
        <h2 className="text-2xl font-semibold tracking-tight">Este site</h2>
        <p>
          O site não tem cadastro nem formulário. Ele usa a PostHog para medir
          visitas e registrar erros de carregamento, com dados como as páginas
          vistas, o tipo de navegador e o país aproximado. Esses dados servem só
          para melhorar o site.
        </p>
      </section>

      <section className="mt-12 space-y-4 leading-relaxed">
        <h2 className="text-2xl font-semibold tracking-tight">Contato</h2>
        <p>
          Dúvidas ou pedidos de remoção de dados:{" "}
          <a
            className="underline underline-offset-4"
            href={`mailto:${CONTACT_EMAIL}`}
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>

      <p className="mt-16">
        <Link className="underline underline-offset-4" href="/">
          Voltar para o início
        </Link>
      </p>
    </main>
  );
}
