"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Botao } from "@/components/ui/botao";
import { Ajuda, Campo, classeEntrada, MensagemErro, Rotulo } from "@/components/ui/campo";
import { Aviso } from "@/components/ui/indicadores";
import { hojeISO } from "@/lib/datas";
import { formatarHoras } from "@/lib/regras/formato";
import { listarSemestresFuturos } from "@/lib/regras/semestres";
import type { Curso } from "@/lib/regras/tipos";
import { cadastrar, type EstadoForm } from "../acoes";
import { CampoSenha } from "../campo-senha";

export function FormCadastro({ cursos }: { cursos: Curso[] }) {
  const [estado, acao, enviando] = useActionState<EstadoForm, FormData>(cadastrar, {});
  const [curso, setCurso] = useState(estado.valores?.curso ?? "");
  const escolhido = cursos.find((c) => c.codigo === curso);

  if (estado.ok) {
    return (
      <div className="flex flex-col gap-5">
        <Aviso tipo="sucesso" titulo="Quase lá!">
          {estado.ok}
        </Aviso>
        <Link href="/entrar" className="font-bold text-violeta-tinta underline underline-offset-4">
          Voltar para entrar
        </Link>
      </div>
    );
  }

  const grupos = [
    { rotulo: "Bacharelado · 120h", itens: cursos.filter((c) => c.tipoGraduacao === "bacharelado") },
    { rotulo: "Tecnológico · 90h", itens: cursos.filter((c) => c.tipoGraduacao === "tecnologo") },
  ];

  return (
    <form action={acao} className="flex flex-col gap-4" noValidate>
      {estado.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
      <Campo id="nome" rotulo="Nome completo" autoComplete="name" required defaultValue={estado.valores?.nome} erro={estado.erros?.nome} />
      <Campo id="email" rotulo="E-mail" type="email" autoComplete="email" required defaultValue={estado.valores?.email} erro={estado.erros?.email} />

      <div className="flex flex-col gap-1.5">
        <Rotulo htmlFor="curso">Curso</Rotulo>
        {cursos.length === 0 ? (
          <Aviso tipo="erro" titulo="A lista de cursos está vazia.">
            O regulamento ainda não foi carregado no banco. Rode o arquivo supabase/seed.sql no SQL Editor do Supabase e recarregue a página.
          </Aviso>
        ) : (
        <select
          id="curso"
          name="curso"
          required
          value={curso}
          onChange={(e) => setCurso(e.target.value)}
          aria-invalid={estado.erros?.curso ? true : undefined}
          aria-describedby="curso-ajuda curso-erro"
          className={classeEntrada}
        >
          <option value="" disabled>
            Escolha seu curso
          </option>
          {grupos.filter((g) => g.itens.length > 0).map((g) => (
            <optgroup key={g.rotulo} label={g.rotulo}>
              {g.itens.map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.nome}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        )}
        <Ajuda id="curso-ajuda">
          {escolhido ? (
            <>
              {escolhido.tipoGraduacao === "bacharelado" ? "Bacharelado" : "Tecnológico"}: você precisa de{" "}
              <b className="font-display text-grafite">{formatarHoras(escolhido.cargaExigidaHoras)}</b> de atividades complementares.
            </>
          ) : (
            "Bacharelado: 120h · Tecnológico: 90h"
          )}
        </Ajuda>
        <MensagemErro id="curso-erro">{estado.erros?.curso}</MensagemErro>
      </div>

      <div className="flex flex-col gap-1.5">
        <Rotulo htmlFor="formatura">Previsão de formatura</Rotulo>
        <select
          id="formatura"
          name="formatura"
          required
          defaultValue={estado.valores?.formatura ?? ""}
          aria-invalid={estado.erros?.formatura ? true : undefined}
          aria-describedby="formatura-erro"
          className={classeEntrada}
        >
          <option value="" disabled>
            Semestre em que pretende se formar
          </option>
          {listarSemestresFuturos(hojeISO()).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <MensagemErro id="formatura-erro">{estado.erros?.formatura}</MensagemErro>
      </div>

      <CampoSenha erro={estado.erros?.senha} placeholder="Mínimo de 8 caracteres" autoComplete="new-password" />

      <Botao type="submit" carregando={enviando} disabled={enviando}>
        {enviando ? "Criando…" : "Criar conta"}
      </Botao>
      <p className="text-center text-sm">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-bold text-violeta-tinta underline underline-offset-4">
          Entrar
        </Link>
      </p>
      <p className="text-center text-xs text-grafite-500">
        Ferramenta independente, sem vínculo com a instituição. ·{" "}
        <Link href="/privacidade" className="underline underline-offset-2">
          Privacidade
        </Link>
      </p>
    </form>
  );
}
