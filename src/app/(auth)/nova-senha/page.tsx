"use client";

import { useActionState } from "react";
import { Botao } from "@/components/ui/botao";
import { Aviso } from "@/components/ui/indicadores";
import { definirNovaSenha, type EstadoForm } from "../acoes";
import { CampoSenha } from "../campo-senha";

export default function PaginaNovaSenha() {
  const [estado, acao, enviando] = useActionState<EstadoForm, FormData>(definirNovaSenha, {});
  return (
    <>
      <h1 className="mb-1 text-[32px] font-bold">Nova senha</h1>
      <p className="mb-7 text-grafite-700">Escolha uma senha nova para a sua conta.</p>
      <form action={acao} className="flex flex-col gap-5" noValidate>
        {estado.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
        <CampoSenha rotulo="Nova senha" erro={estado.erros?.senha} ajuda="Pelo menos 8 caracteres." autoComplete="new-password" />
        <CampoSenha id="confirmar" rotulo="Repita a nova senha" erro={estado.erros?.confirmar} autoComplete="new-password" />
        <Botao type="submit" carregando={enviando} disabled={enviando}>
          Salvar nova senha
        </Botao>
      </form>
    </>
  );
}
