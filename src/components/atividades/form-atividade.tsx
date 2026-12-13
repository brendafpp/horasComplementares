"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { registrarCertificado, salvarAtividade } from "@/app/(app)/atividades/acoes";
import { Botao, classeBotao } from "@/components/ui/botao";
import { Ajuda, classeEntrada, MensagemErro, Rotulo } from "@/components/ui/campo";
import { IconeCheck, IconeClipe, IconeX } from "@/components/ui/icones";
import { Aviso, BarraCategoria, Etiqueta } from "@/components/ui/indicadores";
import { Modal } from "@/components/ui/modal";
import { SeletorCategoria } from "./seletor-categoria";
import { cx } from "@/lib/cx";
import { hojeISO } from "@/lib/datas";
import { listarSemestres, periodoDosSemestres } from "@/lib/regras/semestres";
import type { Atividade, CategoriaComId } from "@/lib/dados";
import { calcular, simular } from "@/lib/regras/calcular";
import { formatarHoras, lerNumero } from "@/lib/regras/formato";
import type { AtividadeParaCalculo } from "@/lib/regras/tipos";
import { criarClienteNavegador } from "@/lib/supabase/client";

const TIPOS = ["application/pdf", "image/jpeg", "image/png"];
const MAXIMO = 10 * 1024 * 1024;

type AtividadeResumida = AtividadeParaCalculo & { nome: string };

function nomeArquivoSeguro(nome: string) {
  const ponto = nome.lastIndexOf(".");
  const ext = ponto > 0 ? nome.slice(ponto).toLowerCase() : "";
  const base = (ponto > 0 ? nome.slice(0, ponto) : nome)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "certificado"}${ext}`;
}

export function FormAtividade({
  categorias,
  atividades,
  cargaExigida,
  usuarioId,
  inicial,
  categoriaInicial,
}: {
  categorias: CategoriaComId[];
  atividades: AtividadeResumida[];
  cargaExigida: number;
  usuarioId: string;
  inicial?: Atividade;
  categoriaInicial?: string;
}) {
  const router = useRouter();
  const uid = useId();
  const [enviando, iniciar] = useTransition();

  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [categoria, setCategoria] = useState(inicial?.categoria ?? categoriaInicial ?? "");
  const [horas, setHoras] = useState(inicial?.horasRealizadas != null ? String(inicial.horasRealizadas).replace(".", ",") : "");
  const [quantidade, setQuantidade] = useState(inicial?.quantidade ?? 1);
  const [estimada, setEstimada] = useState(inicial?.horasEstimadasPorUnidade != null ? String(inicial.horasEstimadasPorUnidade).replace(".", ",") : "");
  const [modalidade, setModalidade] = useState(inicial?.modalidade ?? "");
  const [dataInicio, setDataInicio] = useState(inicial?.dataInicio ?? hojeISO());
  const [dataFim, setDataFim] = useState(inicial?.dataFim ?? "");
  const [semestres, setSemestres] = useState<string[]>(inicial?.semestres ?? []);
  const [observacoes, setObservacoes] = useState(inicial?.observacoes ?? "");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erroArquivo, setErroArquivo] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [opcao, setOpcao] = useState<"manter" | "inativar">("manter");
  const [marcadas, setMarcadas] = useState<string[]>([]);

  const cat = categorias.find((c) => c.codigo === categoria);
  const regra = cat?.regra;
  const periodo = regra?.tipo === "por_periodo";
  const porSemestre = regra?.tipo === "por_semestre";
  const periodoSemestres = periodoDosSemestres(semestres);

  const entrada = {
    horasRealizadas: lerNumero(horas),
    quantidade,
    horasEstimadasPorUnidade: lerNumero(estimada),
    modalidade: modalidade || null,
    dataInicio: porSemestre ? (periodoSemestres?.inicio ?? null) : dataInicio || null,
    dataFim: porSemestre ? (periodoSemestres?.fim ?? null) : dataFim || null,
    semestres: porSemestre ? semestres : null,
  };

  const novaId = inicial?.id ?? "nova";
  const nova: AtividadeParaCalculo = { id: novaId, categoria, status: "ativa", criadaEm: inicial?.criadaEm ?? "9999-12-31T23:59:59Z", ...entrada };

  // O cálculo é barato (dezenas de atividades), então roda a cada digitação sem memorizar.
  const sim = cat ? simular({ categorias, atividades, cargaExigida, nova, inativar: opcao === "inativar" ? marcadas : [] }) : null;
  const simManter = cat ? simular({ categorias, atividades, cargaExigida, nova }) : null;

  // Horas livres de cada categoria sem a atividade em edição, para o seletor.
  const base = calcular(categorias, atividades.filter((a) => a.id !== novaId), cargaExigida);
  const infoCategorias = Object.fromEntries(
    categorias.map((c) => [
      c.codigo,
      { ...base.porCategoria[c.codigo], temAtividade: atividades.some((a) => a.categoria === c.codigo && a.status === "ativa" && a.id !== novaId) },
    ]),
  );

  const resumoAntes = cat && sim ? sim.antes.porCategoria[cat.codigo] : null;
  const conversao = sim?.conversao;
  const resultado = sim?.resultado;
  const valido = !!conversao?.valida;
  const conta = valido ? (resultado?.horasContabilizadas ?? 0) : 0;
  const outrasNaCategoria = atividades.filter((a) => a.categoria === categoria && a.status === "ativa" && a.id !== novaId);
  const modalidadeEscolhida = regra?.tipo === "por_unidade" ? regra.modalidades?.find((m) => m.valor === modalidade) : undefined;

  const podeSalvar = nome.trim().length > 0 && !!cat && valido && !enviando;
  const motivo = !nome.trim() ? "Dê um nome à atividade para salvar." : !cat ? "Escolha a categoria." : !valido ? conversao?.erro : "";

  function escolherArquivo(f: File | null) {
    setErroArquivo("");
    if (!f) return setArquivo(null);
    if (!TIPOS.includes(f.type)) return setErroArquivo("Esse tipo de arquivo não é aceito. Envie PDF, JPG ou PNG.");
    if (f.size > MAXIMO) return setErroArquivo("O arquivo passa de 10 MB. Tente uma versão menor ou um PDF comprimido.");
    setArquivo(f);
  }

  function aoEnviar(e: React.FormEvent) {
    e.preventDefault();
    if (!podeSalvar) return;
    if (simManter?.passouDoLimite && outrasNaCategoria.length > 0) {
      setOpcao("manter");
      setMarcadas([]);
      setModalAberto(true);
      return;
    }
    enviar([]);
  }

  function enviar(inativar: string[]) {
    setErroGeral("");
    setErros({});
    iniciar(async () => {
      const r = await salvarAtividade({
        id: inicial?.id,
        nome,
        categoria,
        dataInicio: entrada.dataInicio ?? dataInicio,
        dataFim: entrada.dataFim,
        semestres: entrada.semestres,
        horasRealizadas: entrada.horasRealizadas,
        quantidade: regra?.tipo === "por_unidade" ? quantidade : null,
        horasEstimadasPorUnidade: entrada.horasEstimadasPorUnidade,
        modalidade: modalidade || null,
        observacoes,
        inativar,
      });
      if (!r.ok) {
        setModalAberto(false);
        setErroGeral(r.erro);
        setErros(r.erros ?? {});
        return;
      }

      let falhouArquivo = false;
      if (arquivo) {
        const caminho = `${usuarioId}/${r.id}/${Date.now()}-${nomeArquivoSeguro(arquivo.name)}`;
        const supabase = criarClienteNavegador();
        const { error } = await supabase.storage.from("certificados").upload(caminho, arquivo, { contentType: arquivo.type });
        if (error) falhouArquivo = true;
        else {
          const reg = await registrarCertificado({ atividadeId: r.id, caminho, nomeOriginal: arquivo.name, mime: arquivo.type, tamanhoBytes: arquivo.size });
          if (!reg.ok) falhouArquivo = true;
        }
      }

      const q = new URLSearchParams({
        aviso: falhouArquivo ? "arquivo-falhou" : inicial ? "editada" : "salva",
        conta: String(r.contabilizadas),
        faltam: String(r.faltam),
        inativadas: String(r.inativadas),
      });
      setModalAberto(false);
      router.push(`/atividades/${r.id}?${q}`);
    });
  }

  const contaComInativacao = sim?.resultado?.horasContabilizadas ?? 0;

  return (
    <form onSubmit={aoEnviar} noValidate className="grid items-start gap-6 [grid-template-areas:'a'_'r'_'b'] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-x-8 lg:[grid-template-areas:'a_r'_'b_r']">
      {erroGeral && (
        <div className="lg:col-span-2">
          <Aviso tipo="erro">{erroGeral}</Aviso>
        </div>
      )}

      {/* Dados da atividade */}
      <section aria-label="Dados da atividade" className="flex flex-col gap-5 rounded-lg border-2 border-grafite bg-papel p-5 [grid-area:a] sm:p-6">
        <div className="flex flex-col gap-1.5">
          <Rotulo htmlFor={`${uid}-nome`}>Nome da atividade</Rotulo>
          <input
            id={`${uid}-nome`}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Curso de Python para dados"
            maxLength={200}
            className={classeEntrada}
            aria-invalid={erros.nome ? true : undefined}
          />
          <MensagemErro>{erros.nome}</MensagemErro>
        </div>

        <div className="flex flex-col gap-1.5">
          <Rotulo htmlFor={`${uid}-cat`}>Categoria</Rotulo>
          <SeletorCategoria
            id={`${uid}-cat`}
            categorias={categorias}
            valor={categoria}
            info={infoCategorias}
            aoMudar={(codigo) => {
              setCategoria(codigo);
              setModalidade("");
            }}
          />
          {cat && resumoAntes && (
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <Etiqueta>{rotuloRegra(cat)}</Etiqueta>
              <span className="text-grafite-700">
                Limite {formatarHoras(cat.limiteHoras)} · você já tem {formatarHoras(resumoAntes.horas)} ·{" "}
                <b className={resumoAntes.situacao === "perto" ? "text-alerta-texto" : ""}>{formatarHoras(resumoAntes.livres)} livres</b>
              </span>
              {cat.selos.includes("nde") && <Etiqueta tipo="info">sujeita à análise do NDE</Etiqueta>}
            </div>
          )}
          {!cat && (
            <Ajuda>
              Não sabe qual escolher?{" "}
              <Link href="/regulamento" className="text-violeta-tinta underline" target="_blank">
                Consulte o regulamento
              </Link>
              .
            </Ajuda>
          )}
        </div>

        {regra?.tipo === "proporcional" && (
          <div className="flex flex-col gap-1.5">
            <Rotulo htmlFor={`${uid}-horas`}>
              {regra.fator === 1 ? "Horas realizadas" : "Horas de evento"} <span className="font-normal text-grafite-500">(como no certificado)</span>
            </Rotulo>
            <div className="flex max-w-56 items-center rounded-md border-2 border-grafite bg-white focus-within:border-violeta-tinta focus-within:outline-3 focus-within:outline-lavanda">
              <input
                id={`${uid}-horas`}
                inputMode="decimal"
                value={horas}
                onChange={(e) => setHoras(e.target.value)}
                aria-describedby={`${uid}-horas-ajuda`}
                aria-invalid={horas !== "" && !valido ? true : undefined}
                className="min-h-12 w-full min-w-0 bg-transparent px-3.5 font-display text-[22px] font-bold outline-none"
              />
              <span className="px-3.5 text-grafite-500">horas</span>
            </div>
            {horas !== "" && !valido ? (
              <MensagemErro id={`${uid}-horas-ajuda`}>{conversao?.erro}</MensagemErro>
            ) : (
              <Ajuda id={`${uid}-horas-ajuda`}>Use vírgula para meia hora: 1,5.</Ajuda>
            )}
          </div>
        )}

        {regra?.tipo === "por_unidade" && (
          <>
            <div className="flex flex-col gap-1.5">
              <span id={`${uid}-qtd`} className="font-display text-sm font-medium">
                Quantidade de {regra.unidadePlural}
              </span>
              <div role="group" aria-labelledby={`${uid}-qtd`} className="flex w-fit items-center overflow-hidden rounded-md border-2 border-grafite bg-white">
                <button type="button" aria-label="Diminuir" onClick={() => setQuantidade((q) => Math.max(1, q - 1))} className="size-12 border-r-2 border-grafite bg-papel text-2xl font-bold hover:bg-lavanda-claro">
                  −
                </button>
                <output aria-live="polite" className="w-16 text-center font-display text-[22px] font-bold">
                  {quantidade}
                </output>
                <button type="button" aria-label="Aumentar" onClick={() => setQuantidade((q) => Math.min(100, q + 1))} className="size-12 border-l-2 border-grafite bg-papel text-2xl font-bold hover:bg-lavanda-claro">
                  +
                </button>
              </div>
              <Ajuda>
                {regra.variavel ? `Cada ${regra.unidade} vale até ${formatarHoras(regra.horasPorUnidade)}.` : `Cada ${regra.unidade} vale ${formatarHoras(regra.horasPorUnidade)} pelo regulamento.`}
              </Ajuda>
            </div>

            {regra.variavel && (
              <div className="flex flex-col gap-1.5">
                <Rotulo htmlFor={`${uid}-est`}>Horas que você espera por {regra.unidade}</Rotulo>
                <div className="flex max-w-56 items-center rounded-md border-2 border-grafite bg-white focus-within:border-violeta-tinta focus-within:outline-3 focus-within:outline-lavanda">
                  <input id={`${uid}-est`} inputMode="decimal" value={estimada} onChange={(e) => setEstimada(e.target.value)} className="min-h-12 w-full min-w-0 bg-transparent px-3.5 font-display text-[22px] font-bold outline-none" />
                  <span className="px-3.5 whitespace-nowrap text-grafite-500">até {formatarHoras(regra.horasPorUnidade)}</span>
                </div>
                <Etiqueta tipo="alerta" className="self-start whitespace-normal">
                  Estimativa: o valor final depende da avaliação do coordenador
                </Etiqueta>
              </div>
            )}

            {regra.modalidades && (
              <div className="flex flex-col gap-1.5">
                <Rotulo htmlFor={`${uid}-mod`}>Modalidade</Rotulo>
                <select id={`${uid}-mod`} value={modalidade} onChange={(e) => setModalidade(e.target.value)} className={cx(classeEntrada, "max-w-md")}>
                  <option value="" disabled>
                    Escolha a modalidade
                  </option>
                  {regra.modalidades.map((m) => (
                    <option key={m.valor} value={m.valor}>
                      {m.rotulo}
                    </option>
                  ))}
                </select>
                {modalidadeEscolhida && !modalidadeEscolhida.conta && modalidadeEscolhida.redirecionaPara && (
                  <Aviso
                    tipo="alerta"
                    acao={
                      <button
                        type="button"
                        className={classeBotao("secundario", "min-h-11 text-sm")}
                        onClick={() => {
                          setCategoria(modalidadeEscolhida.redirecionaPara!);
                          setModalidade("");
                          setHoras("");
                        }}
                      >
                        Trocar para {categorias.find((c) => c.codigo === modalidadeEscolhida.redirecionaPara)?.nomeCurto}
                      </button>
                    }
                  >
                    Pelo regulamento, essa modalidade não conta aqui: deve ser registrada como <b>Organização de ações ou eventos</b>.
                  </Aviso>
                )}
              </div>
            )}
          </>
        )}

        {regra?.tipo === "fixa" && (
          <div className="flex items-center gap-3 rounded-md border-2 border-grafite bg-lavanda-claro px-3.5 py-3 text-sm">
            <b className="font-display text-2xl">{formatarHoras(regra.horas)}</b>
            Esta categoria tem valor fixo e conta uma única vez. Não há horas a informar.
          </div>
        )}

        {regra?.tipo === "por_semestre" && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 font-display text-sm font-medium">Semestres em que você atuou</legend>
            <div className="flex flex-wrap gap-2">
              {listarSemestres(hojeISO()).map((s) => {
                const marcado = semestres.includes(s);
                return (
                  <label
                    key={s}
                    className={cx(
                      "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md border-2 px-3.5 font-display text-[15px] font-bold transition-colors focus-within:outline-3 focus-within:outline-violeta-tinta",
                      marcado ? "border-grafite bg-lima" : "border-grafite bg-white hover:bg-lavanda-claro",
                    )}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={marcado}
                      onChange={(e) => setSemestres((l) => (e.target.checked ? [...l, s] : l.filter((x) => x !== s)))}
                    />
                    {marcado && <IconeCheck tamanho={14} />}
                    {s}
                  </label>
                );
              })}
            </div>
            <Ajuda>Cada semestre marcado vale {formatarHoras(regra.horasPorSemestre)}.</Ajuda>
          </fieldset>
        )}

        {cat && !porSemestre && (
          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col gap-1.5">
              <Rotulo htmlFor={`${uid}-ini`}>{periodo ? "Início" : "Data de realização"}</Rotulo>
              <input id={`${uid}-ini`} type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className={classeEntrada} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Rotulo htmlFor={`${uid}-fim`} opcional={!periodo}>
                {periodo ? "Fim" : "Até"}
              </Rotulo>
              <input id={`${uid}-fim`} type="date" value={dataFim} min={dataInicio} onChange={(e) => setDataFim(e.target.value)} className={classeEntrada} aria-invalid={erros.dataFim ? true : undefined} />
            </div>
            <Ajuda>
              {periodo
                ? `Contam só períodos completos de ${regra.mesesPorPeriodo} meses. Em andamento? Use a data de hoje como fim e edite depois.`
                : "Preencha “Até” só se a atividade durou mais de um dia."}
            </Ajuda>
            <MensagemErro>{erros.dataFim}</MensagemErro>
          </div>
        )}
      </section>

      {/* Cálculo automático */}
      <aside aria-label="Cálculo automático" className="flex flex-col gap-4 [grid-area:r] lg:sticky lg:top-6">
        <div aria-live="polite" className="overflow-hidden rounded-lg border-[3px] border-grafite bg-papel shadow-dura-lg">
          <div className="flex items-center justify-between bg-grafite px-5 py-3 text-off-white">
            <b className="font-display text-[15px]">Cálculo automático</b>
            <span className="text-xs text-lavanda">regulamento vigente</span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b-2 border-grafite p-5">
            <div>
              <p className="text-[13px] text-grafite-500">Você realizou</p>
              <p className="font-display text-[40px] leading-none font-bold text-grafite-500">{conversao?.realizado.valor ?? "—"}</p>
              <p className="text-[13px] text-grafite-500">{conversao?.realizado.rotulo ?? ""}</p>
            </div>
            <svg width="36" height="24" viewBox="0 0 40 24" aria-hidden="true">
              <path d="M2 12h32M26 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <p className="text-[13px] text-grafite-500">Contam como</p>
              <p className="font-display text-[52px] leading-[0.95] font-bold tracking-tight text-violeta-tinta">{valido ? formatarHoras(conta) : "—"}</p>
              <p className="text-[13px] text-grafite-500">complementares</p>
            </div>
          </div>
          <ol className="flex flex-col gap-2.5 px-5 py-4 text-sm leading-relaxed">
            {valido && resultado ? (
              [...resultado.passos, ...(sim && sim.depois.acimaDoExigido > 0 && conta > 0 ? [`Com isso você passa das ${formatarHoras(cargaExigida)} exigidas pelo curso. O excedente fica registrado como acima do exigido.`] : [])].map((p, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className={cx("flex size-[22px] shrink-0 items-center justify-center rounded-sm border-[1.5px] border-grafite text-xs font-bold", p.startsWith("Limite") && (resultado.horasDescartadas ?? 0) > 0 ? "bg-alerta" : "bg-lavanda")}>
                    {i + 1}
                  </span>
                  <span>{p}</span>
                </li>
              ))
            ) : (
              <li className="text-grafite-500">{cat ? (conversao?.erro ?? "Preencha os dados para ver o cálculo.") : "Escolha a categoria e informe as horas para ver quanto a atividade conta."}</li>
            )}
          </ol>
          {cat && resumoAntes && (
            <div className="px-5 pb-5">
              <div className="mb-1.5 flex justify-between text-[13px]">
                <span>Categoria depois deste registro</span>
                <b>
                  {formatarHoras(resumoAntes.horas + conta)} de {formatarHoras(cat.limiteHoras)}
                </b>
              </div>
              <BarraCategoria resumo={resumoAntes} novo={conta} altura="h-4" />
            </div>
          )}
        </div>

        {cat && (
          <details className="group rounded-lg border-2 border-grafite bg-papel px-[18px] py-3.5 open:pb-4 [&_summary]:list-none">
            <summary className="flex min-h-7 cursor-pointer items-center justify-between font-display text-[15px] font-bold">
              O que o regulamento diz sobre esta categoria
              <span aria-hidden="true" className="transition-transform group-open:rotate-180">▾</span>
            </summary>
            <div className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-grafite-700">
              <p>
                <b className="text-grafite">Comprovação exigida:</b> {cat.comprovacao}
              </p>
              <p className="whitespace-pre-line">
                <b className="text-grafite">Observações:</b> {cat.observacoes}
              </p>
              <p className="border-t-[1.5px] border-dashed border-lavanda pt-2.5 text-[13px] text-grafite-500">
                Confira se a sua atividade atende a essas condições. O sistema calcula as horas, mas não verifica isso por você.
              </p>
            </div>
          </details>
        )}
      </aside>

      {/* Comprovante, observações e ações */}
      <section aria-label="Comprovante e observações" className="flex flex-col gap-5 rounded-lg border-2 border-grafite bg-papel p-5 [grid-area:b] sm:p-6">
        <div className="flex flex-col gap-1.5">
          <span className="font-display text-sm font-medium">Certificado ou comprovante</span>
          {inicial?.certificado && !arquivo && (
            <p className="text-[13px] text-grafite-700">
              Anexado: <b>{inicial.certificado.nomeOriginal}</b>. Escolha outro arquivo só se quiser substituir.
            </p>
          )}
          {arquivo ? (
            <div className="flex items-center gap-2.5 rounded-md border-2 border-grafite bg-white px-3 py-2.5">
              <span className="flex size-9 items-center justify-center rounded-md border-2 border-grafite bg-lima">
                <IconeCheck tamanho={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium quebra-tudo">{arquivo.name}</p>
                <p className="text-[13px] text-grafite-500">{(arquivo.size / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB · sobe ao salvar</p>
              </div>
              <button type="button" aria-label="Remover arquivo" onClick={() => setArquivo(null)} className="inline-flex size-11 items-center justify-center rounded-md hover:bg-lavanda-claro">
                <IconeX tamanho={18} />
              </button>
            </div>
          ) : (
            <label
              className="flex cursor-pointer flex-col items-center gap-1 rounded-md border-2 border-dashed border-violeta-tinta bg-lavanda-claro p-5 text-center focus-within:outline-3 focus-within:outline-violeta-tinta"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                escolherArquivo(e.dataTransfer.files?.[0] ?? null);
              }}
            >
              <IconeClipe tamanho={24} className="text-violeta-tinta" />
              <b className="text-[15px]">
                Arraste o arquivo ou <span className="text-violeta-tinta underline">escolha no aparelho</span>
              </b>
              <span className="text-[13px] text-grafite-500">PDF, JPG ou PNG · até 10 MB · pode anexar depois</span>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="sr-only" onChange={(e) => escolherArquivo(e.target.files?.[0] ?? null)} />
            </label>
          )}
          <MensagemErro>{erroArquivo}</MensagemErro>
        </div>

        <div className="flex flex-col gap-1.5">
          <Rotulo htmlFor={`${uid}-obs`} opcional>
            Observações
          </Rotulo>
          <textarea
            id={`${uid}-obs`}
            rows={3}
            maxLength={2000}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Algo que você queira lembrar sobre esta atividade"
            className={cx(classeEntrada, "resize-y py-3")}
          />
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <Link href={inicial ? `/atividades/${inicial.id}` : "/painel"} className={classeBotao("secundario", "flex-1 sm:flex-none")}>
            Cancelar
          </Link>
          <Botao type="submit" disabled={!podeSalvar} carregando={enviando} className="flex-1 sm:flex-none">
            {enviando ? "Salvando…" : inicial ? "Salvar alterações" : "Salvar atividade"}
          </Botao>
        </div>
        {!podeSalvar && !enviando && motivo && <p className="text-right text-[13px] text-grafite-500">{motivo}</p>}
      </section>

      <Modal aberto={modalAberto} aoFechar={() => setModalAberto(false)} titulo={`Essa atividade passa do limite de “${cat?.nomeCurto ?? ""}”`}>
        {cat && resumoAntes && simManter && (
          <div className="flex flex-col gap-3.5">
            <p className="text-[15px] leading-relaxed text-grafite-700">
              A categoria aceita {formatarHoras(cat.limiteHoras)} e você já tem {formatarHoras(resumoAntes.horas)}. Das {formatarHoras(simManter.resultado.horasConvertidas)} desta atividade, só{" "}
              {formatarHoras(simManter.resultado.horasContabilizadas)} contariam. Como você prefere seguir?
            </p>
            <fieldset className="flex flex-col gap-3">
              <legend className="sr-only">Como seguir</legend>
              <label className={cx("flex cursor-pointer items-start gap-3 rounded-md border-2 p-3", opcao === "manter" ? "border-violeta-tinta bg-lavanda-claro" : "border-grafite")}>
                <input type="radio" name="opcao" checked={opcao === "manter"} onChange={() => setOpcao("manter")} className="mt-0.5 size-5 accent-violeta-tinta" />
                <span>
                  <b>Manter assim</b>
                  <span className="block text-sm text-grafite-700">Esta atividade conta {formatarHoras(simManter.resultado.horasContabilizadas)}, e as outras não mudam.</span>
                </span>
              </label>
              <label className={cx("flex cursor-pointer items-start gap-3 rounded-md border-2 p-3", opcao === "inativar" ? "border-violeta-tinta bg-lavanda-claro" : "border-grafite")}>
                <input type="radio" name="opcao" checked={opcao === "inativar"} onChange={() => setOpcao("inativar")} className="mt-0.5 size-5 accent-violeta-tinta" />
                <span>
                  <b>Escolher atividades para inativar</b>
                  <span className="block text-sm text-grafite-700">Elas ficam guardadas com o certificado e podem ser reativadas quando você quiser.</span>
                </span>
              </label>
            </fieldset>
            {opcao === "inativar" && (
              <fieldset className="flex flex-col gap-1 rounded-md border-2 border-grafite px-3.5 py-2.5">
                <legend className="px-1.5 font-display text-sm font-bold">Atividades nesta categoria</legend>
                {outrasNaCategoria.map((a) => {
                  const r = simManter.antes.porAtividade[a.id];
                  return (
                    <label key={a.id} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
                      <input
                        type="checkbox"
                        checked={marcadas.includes(a.id)}
                        onChange={(e) => setMarcadas((m) => (e.target.checked ? [...m, a.id] : m.filter((x) => x !== a.id)))}
                        className="size-5 accent-violeta-tinta"
                      />
                      <span className="flex-1">{a.nome}</span>
                      <b className="font-display">{formatarHoras(r?.horasContabilizadas ?? 0)}</b>
                    </label>
                  );
                })}
                <p className="border-t-[1.5px] border-dashed border-lavanda pt-2 text-sm">
                  Com isso, a nova atividade passa a contar <b className="text-violeta-tinta">{formatarHoras(contaComInativacao)}</b>.
                </p>
              </fieldset>
            )}
            <div className="flex flex-wrap justify-end gap-2.5">
              <Botao type="button" variante="secundario" onClick={() => setModalAberto(false)}>
                Voltar
              </Botao>
              <Botao type="button" carregando={enviando} disabled={enviando || (opcao === "inativar" && marcadas.length === 0)} onClick={() => enviar(opcao === "inativar" ? marcadas : [])}>
                Salvar atividade
              </Botao>
            </div>
          </div>
        )}
      </Modal>
    </form>
  );
}

function rotuloRegra(c: CategoriaComId) {
  const r = c.regra;
  if (r.tipo === "proporcional") return r.fator === 1 ? "Conta hora a hora" : "Cada 1h conta 30 min";
  if (r.tipo === "por_unidade") return r.variavel ? `Até ${formatarHoras(r.horasPorUnidade)} por ${r.unidade}` : `${formatarHoras(r.horasPorUnidade)} por ${r.unidade}`;
  if (r.tipo === "por_periodo") return `${formatarHoras(r.horasPorPeriodo)} a cada ${r.mesesPorPeriodo} meses`;
  if (r.tipo === "por_semestre") return `${formatarHoras(r.horasPorSemestre)} por semestre`;
  return "Valor fixo";
}
