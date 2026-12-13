import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AcoesAtividade, AnexarCertificado } from "@/components/atividades/acoes-atividade";
import { classeBotao } from "@/components/ui/botao";
import { IconeBaixar, IconeOlho, IconeVoltar } from "@/components/ui/icones";
import { Aviso, BarraCategoria, Etiqueta, EtiquetaSituacao } from "@/components/ui/indicadores";
import { contexto, urlCertificado } from "@/lib/dados";
import { formatarData, formatarPeriodo } from "@/lib/datas";
import { converter } from "@/lib/regras/calcular";
import { formatarHoras } from "@/lib/regras/formato";

export const metadata: Metadata = { title: "Atividade" };

export default async function PaginaAtividade({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { perfil, categorias, atividades, resumo } = await contexto();
  const atividade = atividades.find((a) => a.id === id);
  if (!atividade) notFound();

  const categoria = categorias.find((c) => c.codigo === atividade.categoria);
  const resultado = resumo.porAtividade[id];
  const conversao = categoria ? converter(categoria, atividade) : null;
  const cert = atividade.certificado;
  const [urlVer, urlBaixar] = cert ? await Promise.all([urlCertificado(cert.caminho), urlCertificado(cert.caminho, cert.nomeOriginal)]) : [null, null];
  const inativa = atividade.status === "inativa";

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-3">
        <Link href="/atividades" className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-grafite-700 hover:text-violeta-tinta">
          <IconeVoltar tamanho={16} /> Minhas atividades
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {categoria && <Etiqueta>{categoria.nomeCurto}</Etiqueta>}
          {inativa && <Etiqueta tipo="inativa">inativa desde {formatarData(atividade.inativadaEm?.slice(0, 10) ?? "")}</Etiqueta>}
          {categoria?.selos.includes("estimativa") && <Etiqueta tipo="alerta">estimativa · depende do coordenador</Etiqueta>}
          {categoria?.selos.includes("nde") && <Etiqueta tipo="info">sujeita à análise do NDE</Etiqueta>}
        </div>
        <h1 className="text-[28px] font-bold tracking-tight quebra-tudo lg:text-[40px]">{atividade.nome}</h1>
        <p className="text-grafite-700">
          {atividade.semestres?.length ? `Semestres: ${atividade.semestres.join(", ")}` : formatarPeriodo(atividade.dataInicio ?? "", atividade.dataFim)}
        </p>
      </div>

      {inativa && (
        <Aviso tipo="info" titulo="Esta atividade está inativa.">
          Ela continua guardada com o certificado, mas não entra em nenhuma soma. Reative quando quiser que ela volte a contar.
        </Aviso>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section aria-label="Cálculo" className="overflow-hidden rounded-lg border-[3px] border-grafite bg-papel shadow-dura-lg">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b-2 border-grafite p-5">
            <div>
              <p className="text-[13px] text-grafite-500">Você realizou</p>
              <p className="font-display text-[40px] leading-none font-bold text-grafite-500">{conversao?.realizado.valor ?? "—"}</p>
              <p className="text-[13px] text-grafite-500">{conversao?.realizado.rotulo}</p>
            </div>
            <svg width="36" height="24" viewBox="0 0 40 24" aria-hidden="true">
              <path d="M2 12h32M26 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <p className="text-[13px] text-grafite-500">Contam como</p>
              <p className="font-display text-[52px] leading-[0.95] font-bold tracking-tight text-violeta-tinta">{formatarHoras(resultado?.horasContabilizadas ?? 0)}</p>
              <p className="text-[13px] text-grafite-500">complementares</p>
            </div>
          </div>
          <ol className="flex flex-col gap-2.5 px-5 py-4 text-sm leading-relaxed">
            {(resultado?.passos ?? []).map((p, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="flex size-[22px] shrink-0 items-center justify-center rounded-sm border-[1.5px] border-grafite bg-lavanda text-xs font-bold">{i + 1}</span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
          {categoria && (
            <div className="px-5 pb-5">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span className="flex items-center gap-2">
                  {categoria.nomeCurto} <EtiquetaSituacao situacao={resumo.porCategoria[categoria.codigo].situacao} />
                </span>
                <b>
                  {formatarHoras(resumo.porCategoria[categoria.codigo].horas)} de {formatarHoras(categoria.limiteHoras)}
                </b>
              </div>
              <BarraCategoria resumo={resumo.porCategoria[categoria.codigo]} />
            </div>
          )}
        </section>

        <div className="flex flex-col gap-6">
          <section aria-labelledby="t-cert" className="flex flex-col gap-3.5 rounded-lg border-2 border-grafite bg-papel p-5">
            <h2 id="t-cert" className="text-lg font-bold">
              Certificado
            </h2>
            {cert ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-md border-2 border-grafite bg-lima font-display text-[11px] font-bold">
                    {cert.mime === "application/pdf" ? "PDF" : "IMG"}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium quebra-tudo">{cert.nomeOriginal}</p>
                    <p className="text-[13px] text-grafite-500">
                      {(cert.tamanhoBytes / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB · enviado em {formatarData(cert.enviadoEm.slice(0, 10))}
                    </p>
                  </div>
                </div>
                {urlVer ? (
                  <div className="flex flex-wrap gap-3">
                    <a href={urlVer} target="_blank" rel="noopener noreferrer" className={classeBotao("primario")}>
                      <IconeOlho tamanho={18} /> Ver
                    </a>
                    {urlBaixar && (
                      <a href={urlBaixar} className={classeBotao("secundario")}>
                        <IconeBaixar tamanho={18} /> Baixar
                      </a>
                    )}
                  </div>
                ) : (
                  <Aviso tipo="erro">Não conseguimos gerar o link do arquivo agora. Recarregue a página para tentar de novo.</Aviso>
                )}
                <AnexarCertificado atividadeId={atividade.id} usuarioId={perfil.id} substituir />
              </>
            ) : (
              <>
                <p className="text-sm text-grafite-700">
                  Nenhum comprovante anexado.{categoria && <> Para esta categoria, o regulamento pede: {categoria.comprovacao}</>}
                </p>
                <AnexarCertificado atividadeId={atividade.id} usuarioId={perfil.id} />
              </>
            )}
          </section>

          {atividade.observacoes && (
            <section aria-labelledby="t-obs" className="rounded-lg border-2 border-grafite bg-papel p-5">
              <h2 id="t-obs" className="mb-2 text-lg font-bold">
                Suas observações
              </h2>
              <p className="text-[15px] whitespace-pre-line text-grafite-700">{atividade.observacoes}</p>
            </section>
          )}

          <AcoesAtividade id={atividade.id} nome={atividade.nome} status={atividade.status} temCertificado={!!cert} />
        </div>
      </div>
    </div>
  );
}
