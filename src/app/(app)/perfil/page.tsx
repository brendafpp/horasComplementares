import type { Metadata } from "next";
import { sair } from "@/app/(auth)/acoes";
import { Botao } from "@/components/ui/botao";
import { IconeSair } from "@/components/ui/icones";
import { Aviso } from "@/components/ui/indicadores";
import { contexto, listarCursos } from "@/lib/dados";
import { formatarHoras } from "@/lib/regras/formato";
import Link from "next/link";
import { FormExcluirConta, FormPerfil, FormSenha } from "./forms";

export const metadata: Metadata = { title: "Meu perfil" };

export default async function PaginaPerfil({ searchParams }: { searchParams: Promise<{ completar?: string }> }) {
  const { completar } = await searchParams;
  const [{ perfil, resumo, atividades }, cursos] = await Promise.all([contexto(), listarCursos()]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight lg:text-[40px]">Meu perfil</h1>
        <p className="mt-1 text-grafite-700">{perfil.email}</p>
      </div>

      {completar === "curso" && !perfil.curso && (
        <Aviso tipo="alerta" titulo="Falta escolher seu curso.">
          É ele que define quantas horas complementares você precisa. Escolha abaixo para liberar o painel.
        </Aviso>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section aria-labelledby="t-dados" className="flex flex-col gap-5 rounded-lg border-2 border-grafite bg-papel p-5 sm:p-6">
          <h2 id="t-dados" className="text-[22px] font-bold">
            Seus dados
          </h2>
          <FormPerfil
            nome={perfil.nomeCompleto}
            curso={perfil.curso?.codigo ?? ""}
            cursos={cursos}
            reduzirMovimento={!!perfil.preferencias.reduzirMovimento}
            totalAtual={resumo.totalContabilizado}
            formatura={perfil.formatura}
          />
        </section>

        <div className="flex flex-col gap-6">
          <section className="grid grid-cols-2 overflow-hidden rounded-lg border-[3px] border-grafite bg-papel">
            <div className="border-r-2 border-grafite p-5">
              <p className="text-sm text-grafite-500">Carga exigida</p>
              <p className="font-display text-3xl font-bold">{perfil.curso ? formatarHoras(perfil.curso.cargaExigidaHoras) : "—"}</p>
              <p className="text-[13px] text-grafite-700">{perfil.curso ? (perfil.curso.tipoGraduacao === "bacharelado" ? "Bacharelado" : "Tecnológico") : "sem curso"}</p>
            </div>
            <div className="bg-lima p-5">
              <p className="text-sm">Registros</p>
              <p className="font-display text-3xl font-bold">{atividades.length}</p>
              <p className="text-[13px]">{formatarHoras(resumo.totalContabilizado)} contabilizadas</p>
            </div>
          </section>

          <section aria-labelledby="t-senha" className="flex flex-col gap-5 rounded-lg border-2 border-grafite bg-papel p-5 sm:p-6">
            <h2 id="t-senha" className="text-[22px] font-bold">
              Alterar senha
            </h2>
            <FormSenha />
          </section>

          <form action={sair}>
            <Botao variante="secundario" type="submit" className="w-full">
              <IconeSair tamanho={18} /> Sair da conta
            </Botao>
          </form>

          <section aria-labelledby="t-privacidade" className="flex flex-col gap-3 rounded-lg border-2 border-dashed border-erro-texto bg-papel p-5 sm:p-6">
            <h2 id="t-privacidade" className="text-[22px] font-bold">
              Privacidade e dados
            </h2>
            <p className="text-sm leading-relaxed text-grafite-700">
              Você pode apagar sua conta e tudo que ela guarda a qualquer momento.{" "}
              <Link href="/privacidade" className="font-bold text-violeta-tinta underline underline-offset-4">
                Ver a política de privacidade
              </Link>
              .
            </p>
            <FormExcluirConta />
          </section>
        </div>
      </div>
    </div>
  );
}
