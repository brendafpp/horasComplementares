"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { Aviso } from "@/components/ui/indicadores";
import { recuperarSenha, type EstadoForm } from "../acoes";

export default function PaginaRecuperar() {
  const [estado, acao, enviando] = useActionState<EstadoForm, FormData>(recuperarSenha, {});
  return (
    <>
      <h1 className="mb-1 text-[32px] font-bold">Recuperar senha</h1>
      <p className="mb-7 text-grafite-700">Digite o e-mail da sua conta e enviamos um link para criar uma senha nova.</p>
      {estado.ok ? (
        <div className="flex flex-col gap-5">
          <Aviso tipo="sucesso" titulo="Confira seu e-mail">
            {estado.ok}
          </Aviso>
          <Link href="/entrar" className="font-bold text-violeta-tinta underline underline-offset-4">
            Voltar para entrar
          </Link>
        </div>
      ) : (
        <form action={acao} className="flex flex-col gap-5" noValidate>
          <Campo id="email" rotulo="E-mail" type="email" autoComplete="email" required defaultValue={estado.valores?.email} erro={estado.erros?.email} />
          <Botao type="submit" carregando={enviando} disabled={enviando}>
            Enviar link
          </Botao>
          <Link href="/entrar" className="self-center text-sm font-bold text-violeta-tinta underline underline-offset-4">
            Lembrei a senha
          </Link>
        </form>
      )}
    </>
  );
}
