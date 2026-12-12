import type { Metadata } from "next";
import Link from "next/link";
import { Aviso, Etiqueta } from "@/components/ui/indicadores";
import { contexto, listarCursos } from "@/lib/dados";
import { formatarHoras } from "@/lib/regras/formato";
import type { Categoria } from "@/lib/regras/tipos";

export const metadata: Metadata = { title: "Regulamento" };

function comoConta(c: Categoria) {
  const r = c.regra;
  if (r.tipo === "proporcional") return r.fator === 1 ? "Cada 1h realizada conta 1h" : "Cada 1h de evento conta 30 min";
  if (r.tipo === "por_unidade") return r.variavel ? `Até ${formatarHoras(r.horasPorUnidade)} por ${r.unidade}` : `${formatarHoras(r.horasPorUnidade)} por ${r.unidade}`;
  if (r.tipo === "por_periodo") return `${formatarHoras(r.horasPorPeriodo)} a cada ${r.mesesPorPeriodo} meses completos`;
  return `${formatarHoras(r.horas)}, uma única vez`;
}

export default async function PaginaRegulamento() {
  const [{ categorias, resumo, perfil }, cursos] = await Promise.all([contexto(), listarCursos()]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-[28px] font-bold tracking-tight lg:text-[40px]">Regulamento</h1>
        <p className="max-w-3xl text-[17px] leading-relaxed text-grafite-700">
          As regras de Atividades Complementares da CESAR School, direto do Manual do Estudante, sem precisar abrir o PDF. São elas que o sistema usa nos cálculos.
        </p>
        <Aviso tipo="info" titulo="Este guia é informativo.">
          Ter uma atividade registrada aqui não significa que ela será aceita: quem valida é a instituição. Em caso de dúvida, vale o documento oficial.
        </Aviso>
      </div>

      <section aria-labelledby="t-gerais" className="grid gap-4 md:grid-cols-3">
        <h2 id="t-gerais" className="sr-only">
          Regras gerais
        </h2>
        <div className="rounded-lg border-2 border-grafite bg-papel p-5">
          <p className="font-display text-sm font-medium text-grafite-700">Carga exigida</p>
          <p className="mt-1 font-display text-3xl font-bold">120h · 90h</p>
          <p className="mt-1 text-sm text-grafite-700">Bacharelados e tecnológicos, respectivamente.</p>
        </div>
        <div className="rounded-lg border-2 border-grafite bg-papel p-5">
          <p className="font-display text-sm font-medium text-grafite-700">Proporção</p>
          <p className="mt-1 font-display text-3xl font-bold">1h = 1h</p>
          <p className="mt-1 text-sm text-grafite-700">Regra geral. As exceções estão nas observações de cada categoria.</p>
        </div>
        <div className="rounded-lg border-2 border-grafite bg-lima p-5">
          <p className="font-display text-sm font-medium">Seu curso</p>
          <p className="mt-1 font-display text-3xl font-bold">{perfil.curso ? formatarHoras(perfil.curso.cargaExigidaHoras) : "—"}</p>
          <p className="mt-1 text-sm">{perfil.curso?.nome ?? "Defina seu curso no perfil."}</p>
        </div>
      </section>


      <ol className="flex flex-col gap-3">
        {categorias.map((c, i) => {
          const r = resumo.porCategoria[c.codigo];
          return (
            <li key={c.codigo} id={c.codigo} className="scroll-mt-6">
              <details className="group rounded-lg border-2 border-grafite bg-papel open:shadow-dura-md">
                <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-5">
                  <span className="flex size-8 items-center justify-center rounded-md border-2 border-grafite bg-lavanda font-display text-sm font-bold">{i + 1}</span>
                  <span className="flex min-w-0 flex-col">
                    <span className="font-display text-[17px] leading-snug font-bold">{c.nome}</span>
                    <span className="text-[13px] text-grafite-700">{comoConta(c)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-display text-xl font-bold whitespace-nowrap">{c.regra.tipo === "fixa" ? formatarHoras(c.limiteHoras) : `até ${formatarHoras(c.limiteHoras)}`}</span>
                    {r.horas > 0 && <span className="text-xs whitespace-nowrap text-violeta-tinta">você tem {formatarHoras(r.horas)}</span>}
                  </span>
                </summary>
                <div className="grid gap-5 border-t-2 border-grafite px-4 py-5 sm:px-5 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-sm font-bold">Comprovação exigida</h3>
                    <p className="text-[15px] leading-relaxed text-grafite-700">{c.comprovacao}</p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-sm font-bold">Observações</h3>
                    <p className="text-[15px] leading-relaxed whitespace-pre-line text-grafite-700">{c.observacoes}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 md:col-span-2">
                    {c.selos.includes("estimativa") && <Etiqueta tipo="alerta">o sistema trata como estimativa</Etiqueta>}
                    {c.selos.includes("nde") && <Etiqueta tipo="info">sujeita à análise do NDE</Etiqueta>}
                    {c.regra.tipo === "por_periodo" && <Etiqueta tipo="neutra">períodos incompletos não contam</Etiqueta>}
                    <Link href={`/atividades/nova?categoria=${c.codigo}`} className="ml-auto font-display text-sm font-bold text-violeta-tinta underline underline-offset-4">
                      Registrar atividade nesta categoria
                    </Link>
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ol>

      <section aria-labelledby="t-cursos" className="flex flex-col gap-3">
        <h2 id="t-cursos" className="text-[22px] font-bold">
          Cursos e carga horária
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {(["bacharelado", "tecnologo"] as const).map((tipo) => (
            <div key={tipo} className="rounded-lg border-2 border-grafite bg-papel p-5">
              <p className="font-display font-bold">
                {tipo === "bacharelado" ? "Bacharelados · 120h" : "Tecnológicos · 90h"}
              </p>
              <ul className="mt-2 flex flex-col gap-1 text-[15px] text-grafite-700">
                {cursos
                  .filter((c) => c.tipoGraduacao === tipo)
                  .map((c) => (
                    <li key={c.codigo}>{c.nome}</li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="t-decl" className="rounded-lg border-2 border-grafite bg-papel p-5">
        <h2 id="t-decl" className="text-lg font-bold">
          Declarações internas
        </h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-grafite-700">
          As declarações internas devem ser solicitadas à Secretaria Acadêmica, pelo e-mail contato@cesar.school, com todas as informações necessárias (como período, turma, disciplina ou atividade). A emissão da declaração será realizada somente após a validação das informações pela Coordenação de Curso ou pelo(a) docente responsável.
        </p>
      </section>

      <p className="text-[13px] text-grafite-500">Fonte: Manual do/da Estudante da Graduação — CESAR School — 2026.2 — Versão 17/08/2026, págs. 34–36. Registrado no sistema como versão 2027.1.</p>
    </div>
  );
}
