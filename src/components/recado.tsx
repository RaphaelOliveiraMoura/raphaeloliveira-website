"use client";

import { useState } from "react";

import { CORREIO } from "@/lib/site";

import e from "./texto.module.css";

export function Recado() {
  const [estado, setEstado] = useState<"" | "indo" | "foi">(""),
    [erro, setErro] = useState("");
  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const corpo = Object.fromEntries(new FormData(ev.currentTarget));
    setEstado("indo");
    setErro("");
    try {
      const x = await fetch("/api/recado", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(corpo),
      });
      if (x.ok) return setEstado("foi");
      const { erro } = (await x.json().catch(() => ({}))) as { erro?: string };
      setErro(erro ?? "Não consegui enviar agora.");
    } catch {
      setErro("Sem conexão agora.");
    }
    setEstado("");
  }
  if (estado === "foi")
    return (
      <p className={e.sub} role="status">
        Recado enviado. Respondo pelo seu e-mail.
      </p>
    );
  return (
    <form className={e.recado} onSubmit={enviar}>
      <label>
        Seu e-mail
        <input
          autoComplete="email"
          maxLength={200}
          name="de"
          required
          type="email"
        />
      </label>
      <label>
        Recado
        <textarea maxLength={2000} name="texto" required rows={5} />
      </label>
      <input
        aria-hidden="true"
        autoComplete="off"
        className={e.some}
        name="site"
        tabIndex={-1}
      />
      <button
        className={`${e.botao} ${e.forte}`}
        disabled={estado === "indo"}
        type="submit"
      >
        {estado === "indo" ? "Enviando..." : "Enviar"}
      </button>
      <p role="status">
        {erro && (
          <>
            {erro} Se preferir, escreva para{" "}
            <a href={`mailto:${CORREIO}`}>{CORREIO}</a>.
          </>
        )}
      </p>
    </form>
  );
}
