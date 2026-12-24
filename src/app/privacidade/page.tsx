import type { Metadata } from "next";

import { Moldura } from "@/components/moldura";

import { CORREIO } from "@/lib/site";

import e from "@/components/texto.module.css";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Como este site e o aplicativo Nexus Drive tratam dados: o que é coletado, para quê e como pedir a remoção.",
  alternates: { canonical: "/privacidade" },
};

const UPDATED_AT = "24 de dezembro de 2026";

export default function PrivacyPage() {
  return (
    <Moldura>
      <div className={`${e.faixa} ${e.abre} ${e.prosa}`}>
        <p>Atualizada em {UPDATED_AT}</p>
        <h1>Política de Privacidade</h1>
        <p>
          Esta página vale para o site raphaeloliveira.dev e para o aplicativo
          Nexus Drive. Os dois são mantidos por Raphael de Oliveira Moura.
        </p>

        <section>
          <h2>Nexus Drive</h2>
          <p>
            O Nexus Drive é uma ferramenta de uso pessoal. Ela organiza o Google
            Drive do próprio autor e não é oferecida a outras pessoas.
          </p>
          <ul>
            <li>
              <strong>O que ela acessa:</strong> os arquivos e as pastas do
              Google Drive da conta que autorizou o acesso, com os nomes, os
              tamanhos, as datas e as permissões de compartilhamento.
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
              <strong>Como revogar:</strong> o acesso pode ser retirado a
              qualquer momento em{" "}
              <a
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
              href="https://developers.google.com/terms/api-services-user-data-policy"
              rel="noreferrer"
              target="_blank"
            >
              Política de Dados do Usuário dos Serviços de API do Google
            </a>
            , incluindo os requisitos de Uso Limitado.
          </p>
        </section>

        <section>
          <h2>Este site</h2>
          <p>
            O site não tem cadastro. O recado que você escreve e o e-mail que
            informa chegam à minha caixa de entrada e servem só para eu
            responder. O site não guarda cópia.
          </p>
          <p>
            Ele usa a PostHog para medir visitas e registrar erros de
            carregamento, com dados como as páginas vistas, o tipo de navegador
            e o país aproximado. Esses dados servem só para melhorar o site.
          </p>
        </section>

        <section>
          <h2>Contato</h2>
          <p>
            Dúvidas ou pedidos de remoção de dados:{" "}
            <a href={`mailto:${CORREIO}`}>{CORREIO}</a>.
          </p>
        </section>
      </div>
    </Moldura>
  );
}
