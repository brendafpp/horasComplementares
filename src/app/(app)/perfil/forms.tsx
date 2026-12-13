"use client";

import { useActionState, useState } from "react";
import { CampoSenha } from "@/app/(auth)/campo-senha";
import type { EstadoForm } from "@/app/(auth)/acoes";
import { Botao } from "@/components/ui/botao";
import { Ajuda, Campo, classeEntrada, MensagemErro, Rotulo } from "@/components/ui/campo";
import { Aviso } from "@/components/ui/indicadores";
import { hojeISO } from "@/lib/datas";
import { formatarHoras } from "@/lib/regras/formato";
import { listarSemestresFuturos } from "@/lib/regras/semestres";
import type { Curso } from "@/lib/regras/tipos";
import { Modal } from "@/components/ui/modal";
import { alterarSenha, excluirConta, salvarPerfil } from "./acoes";

export function FormPerfil({
  nome,
  curso,
  cursos,
  reduzirMovimento,
  totalAtual,
  formatura,
}: {
  nome: string;
  curso: string;
  cursos: Curso[];
  reduzirMovimento: boolean;
  totalAtual: number;
  formatura: string | null;
}) {
  const [estado, acao, enviando] = useActionState<EstadoForm, FormData>(salvarPerfil, {});
  const [cursoSel, setCursoSel] = useState(curso);
  const escolhido = cursos.find((c) => c.codigo === cursoSel);
  const anterior = cursos.find((c) => c.codigo === curso);
  const mudouCarga = escolhido && anterior && escolhido.cargaExigidaHoras !== anterior.cargaExigidaHoras;

  return (
    <form action={acao} className="flex flex-col gap-5" noValidate>
      {estado.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
      <Campo id="nome" rotulo="Nome completo" defaultValue={nome} autoComplete="name" erro={estado.erros?.nome} />
      <div className="flex flex-col gap-1.5">
        <Rotulo htmlFor="curso">Curso</Rotulo>
        <select id="curso" name="curso" value={cursoSel} onChange={(e) => setCursoSel(e.target.value)} className={classeEntrada} aria-describedby="curso-ajuda">
          <option value="" disabled>
            Escolha seu curso
          </option>
          <optgroup label="Bacharelado · 120h">
            {cursos
              .filter((c) => c.tipoGraduacao === "bacharelado")
              .map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.nome}
                </option>
              ))}
          </optgroup>
          <optgroup label="Tecnológico · 90h">
            {cursos
              .filter((c) => c.tipoGraduacao === "tecnologo")
              .map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.nome}
                </option>
              ))}
          </optgroup>
        </select>
        <Ajuda id="curso-ajuda">
          {escolhido
            ? `${escolhido.tipoGraduacao === "bacharelado" ? "Bacharelado" : "Tecnológico"}: carga exigida de ${formatarHoras(escolhido.cargaExigidaHoras)}.`
            : "O curso define a carga horária exigida."}
        </Ajuda>
        <MensagemErro>{estado.erros?.curso}</MensagemErro>
        {mudouCarga && (
          <Aviso tipo="alerta">
            Trocar de curso muda a carga exigida para {formatarHoras(escolhido.cargaExigidaHoras)}. Suas atividades continuam iguais ({formatarHoras(totalAtual)} contabilizadas).
          </Aviso>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Rotulo htmlFor="formatura">Previsão de formatura</Rotulo>
        <select id="formatura" name="formatura" defaultValue={formatura ?? ""} className={classeEntrada} aria-describedby="formatura-ajuda">
          <option value="">Ainda não sei</option>
          {[...new Set([...(formatura ? [formatura] : []), ...listarSemestresFuturos(hojeISO())])].sort().map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <Ajuda id="formatura-ajuda">Usada no painel para calcular quantas horas por semestre você precisa somar.</Ajuda>
        <MensagemErro>{estado.erros?.formatura}</MensagemErro>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 font-display text-sm font-medium">Preferências</legend>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
          <input type="checkbox" name="reduzirMovimento" defaultChecked={reduzirMovimento} className="size-5 accent-violeta-tinta" />
          Reduzir animações
        </label>
      </fieldset>

      <Botao type="submit" carregando={enviando} disabled={enviando} className="self-start">
        Salvar dados
      </Botao>
    </form>
  );
}

export function FormSenha() {
  const [estado, acao, enviando] = useActionState<EstadoForm, FormData>(alterarSenha, {});
  return (
    <form action={acao} className="flex flex-col gap-4" noValidate>
      {estado.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
      <CampoSenha id="atual" rotulo="Senha atual" erro={estado.erros?.atual} />
      <CampoSenha id="senha" rotulo="Nova senha" erro={estado.erros?.senha} ajuda="Pelo menos 8 caracteres." autoComplete="new-password" />
      <CampoSenha id="confirmar" rotulo="Repita a nova senha" erro={estado.erros?.confirmar} autoComplete="new-password" />
      <Botao type="submit" variante="secundario" carregando={enviando} disabled={enviando} className="self-start">
        Alterar senha
      </Botao>
    </form>
  );
}

export function FormExcluirConta() {
  const [estado, acao, enviando] = useActionState<EstadoForm, FormData>(excluirConta, {});
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Botao type="button" variante="perigo" onClick={() => setAberto(true)} className="self-start">
        Excluir minha conta
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="Excluir sua conta de vez?">
        <form action={acao} className="flex flex-col gap-4" noValidate>
          <p className="text-[15px] leading-relaxed text-grafite-700">
            Isso apaga seu perfil, todas as atividades e todos os certificados enviados. Não dá para desfazer. Se quiser guardar algum comprovante, baixe antes.
          </p>
          {estado.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
          <Campo id="confirmacao" rotulo="Para confirmar, digite EXCLUIR" autoComplete="off" erro={estado.erros?.confirmacao} />
          <div className="flex flex-wrap justify-end gap-2.5">
            <Botao type="button" variante="secundario" onClick={() => setAberto(false)}>
              Cancelar
            </Botao>
            <Botao type="submit" carregando={enviando} disabled={enviando} className="border-grafite! bg-erro-texto! text-white!">
              Excluir conta
            </Botao>
          </div>
        </form>
      </Modal>
    </>
  );
}
