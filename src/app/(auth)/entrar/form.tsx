"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { Aviso } from "@/components/ui/indicadores";
import { entrar, type EstadoForm } from "../acoes";
import { CampoSenha } from "../campo-senha";

export function FormEntrar({ voltar, erroLink }: { voltar?: string; erroLink?: string }) {
  const [estado, acao, enviando] = useActionState<EstadoForm, FormData>(entrar, {});
  return (
    <form action={acao} className="flex flex-col gap-5" noValidate>
      {(estado.erro || erroLink) && <Aviso tipo="erro">{estado.erro ?? erroLink}</Aviso>}
      <input type="hidden" name="voltar" value={voltar ?? ""} />
      <Campo id="email" rotulo="E-mail" type="email" autoComplete="email" required defaultValue={estado.valores?.email} erro={estado.erros?.email} />
      <CampoSenha erro={estado.erros?.senha} />
      <Link href="/recuperar-senha" className="-mt-2 self-start text-sm font-medium text-violeta-tinta underline underline-offset-4">
        Esqueci minha senha
      </Link>
      <Botao type="submit" carregando={enviando} disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </Botao>
      <p className="text-center text-sm">
        Novo por aqui?{" "}
        <Link href="/cadastro" className="font-bold text-violeta-tinta underline underline-offset-4">
          Criar conta
        </Link>
      </p>
    </form>
  );
}
