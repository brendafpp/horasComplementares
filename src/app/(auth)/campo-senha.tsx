"use client";

import { useState } from "react";
import { classeEntrada, MensagemErro, Rotulo, Ajuda } from "@/components/ui/campo";
import { IconeOlho, IconeOlhoFechado } from "@/components/ui/icones";

export function CampoSenha({
  id = "senha",
  rotulo = "Senha",
  erro,
  ajuda,
  autoComplete = "current-password",
  placeholder,
}: {
  id?: string;
  rotulo?: string;
  erro?: string;
  ajuda?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  const [visivel, setVisivel] = useState(false);
  const descr = [ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <Rotulo htmlFor={id}>{rotulo}</Rotulo>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visivel ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
          aria-invalid={erro ? true : undefined}
          aria-describedby={descr}
          className={`${classeEntrada} pr-14`}
        />
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
          aria-pressed={visivel}
          className="absolute top-1/2 right-1 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-md text-grafite-700 hover:bg-lavanda-claro"
        >
          {visivel ? <IconeOlhoFechado /> : <IconeOlho />}
        </button>
      </div>
      {ajuda && !erro && <Ajuda id={`${id}-ajuda`}>{ajuda}</Ajuda>}
      <MensagemErro id={`${id}-erro`}>{erro}</MensagemErro>
    </div>
  );
}
