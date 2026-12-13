import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BotaoLink } from "@/components/ui/botao";
import { IconeMais } from "@/components/ui/icones";
import { Aviso, BarraCategoria, BarraGeral, Etiqueta, EtiquetaComprovante, EtiquetaSituacao } from "@/components/ui/indicadores";
import { LogoO } from "@/components/ui/marca";
import { contexto } from "@/lib/dados";
import { MarcarBoasVindas } from "./marcar-boas-vindas";
import { diaEMes, hojeISO } from "@/lib/datas";
import { contarSemestres, semestreDaData } from "@/lib/regras/semestres";
import { formatarHoras } from "@/lib/regras/formato";

export const metadata: Metadata = { title: "Painel" };

const FUSO = "America/Recife";

function saudacao() {
  const hora = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: FUSO }).format(new Date()));
  if (hora < 5) return "Boa noite";
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

function dataHoje() {
  const t = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: FUSO }).format(new Date());
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const CORES = ["var(--color-violeta-tinta)", "var(--color-lavanda)", "var(--color-lima)", "var(--color-grafite)"];

export default async function PaginaPainel() {
  const { perfil, categorias, atividades, resumo } = await contexto();
  if (!perfil.curso) redirect("/perfil?completar=curso");

  const exigido = perfil.curso.cargaExigidaHoras;
  const total = resumo.totalContabilizado;
  const nomeCat = new Map(categorias.map((c) => [c.codigo, c]));
  const comHoras = categorias.map((c) => ({ c, r: resumo.porCategoria[c.codigo] })).filter(({ r }) => r.horas > 0 || r.atividadesAtivas > 0);
  const porHoras = [...comHoras].filter(({ r }) => r.horas > 0).sort((a, b) => b.r.horas - a.r.horas);
  const atencao = comHoras.filter(({ r }) => r.situacao !== "normal").sort((a, b) => (a.r.situacao === "perto" ? -1 : 1) - (b.r.situacao === "perto" ? -1 : 1));
  const recentes = [...atividades].sort((a, b) => b.criadaEm.localeCompare(a.criadaEm)).slice(0, 4);
  const comMaisEspaco = categorias
    .filter((c) => resumo.porCategoria[c.codigo].atividadesAtivas > 0 && resumo.porCategoria[c.codigo].situacao === "normal")
    .sort((a, b) => resumo.porCategoria[b.codigo].livres - resumo.porCategoria[a.codigo].livres)[0];

  // Distribuição: 4 categorias com mais horas + “Demais”.
  const top = porHoras.slice(0, 4);
  const demais = porHoras.slice(4).reduce((s, x) => s + x.r.horas, 0);
  const fatias = [
    ...top.map(({ c, r }, i) => ({ nome: c.nomeCurto, horas: r.horas, cor: CORES[i] })),
    ...(demais > 0 ? [{ nome: `Demais (${porHoras.length - 4} categorias)`, horas: demais, cor: "url(#hachura)" }] : []),
  ];

  const pct = Math.round(resumo.percentual * 100);
  // Primeiro acesso: aparece até a pessoa voltar ao painel uma segunda vez ou cadastrar a primeira atividade.
  const boasVindas = atividades.length === 0 && !perfil.preferencias.boasVindasVistas;

  return (
    <div className="flex flex-col gap-9">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[15px] text-grafite-500">{dataHoje()}</p>
          <h1 className="text-[28px] font-bold lg:text-[34px]">
            {saudacao()}
            {perfil.primeiroNome ? `, ${perfil.primeiroNome}` : ""}.
          </h1>
        </div>
        <Etiqueta className="px-2.5 py-1 text-sm">
          {perfil.curso.tipoGraduacao === "bacharelado" ? "Bacharelado" : "Tecnológico"} · {perfil.curso.nome}
        </Etiqueta>
      </div>

      {boasVindas && (
        <>
          <PrimeirosPassos />
          <MarcarBoasVindas />
        </>
      )}

      {/* Bloco principal: as horas como protagonistas */}
      <section aria-labelledby="t-total" className="grid overflow-hidden rounded-lg border-[3px] border-grafite bg-papel shadow-dura-lg md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5 border-b-[3px] border-grafite p-5 sm:p-8 md:border-r-[3px] md:border-b-0">
          <h2 id="t-total" className="font-display text-lg font-medium text-grafite-700">
            Horas complementares acumuladas
          </h2>
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
            <p className="font-display text-[clamp(76px,11vw,156px)] leading-[0.82] font-bold tracking-[-0.04em]">
              {formatarHoras(total).replace("h", "")}
              <span className="text-[0.42em] tracking-normal">h</span>
            </p>
            <p className="pb-1.5 font-display text-2xl font-medium text-grafite-500">de {formatarHoras(exigido)}</p>
          </div>
          <div className="flex flex-col gap-2">
            <BarraGeral total={total} exigido={exigido} />
            <div className="flex justify-between text-[13px] text-grafite-500" aria-hidden="true">
              {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                <span key={p}>{p === 0 ? "0" : formatarHoras(exigido * p)}</span>
              ))}
            </div>
          </div>
          {resumo.acimaDoExigido > 0 && <p className="text-sm text-grafite-700">Você passou da carga exigida: {formatarHoras(resumo.acimaDoExigido)} acima do necessário.</p>}
        </div>
        <div className="flex flex-col">
          <div className="flex flex-1 items-center gap-5 bg-grafite px-6 py-6 text-off-white sm:px-7">
            <LogoO tamanho={104} progresso={resumo.percentual} sobreEscuro rotulo={`${pct}% concluído`} />
            <div>
              <p className="font-display text-[60px] leading-[0.9] font-bold tracking-tight">{pct}%</p>
              <p className="mt-1.5 text-[15px] text-lavanda">do curso concluído</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 border-t-[3px] border-grafite">
            <div className="border-r-2 border-grafite bg-lima px-5 py-4">
              <dt className="text-sm">Faltam</dt>
              <dd className="font-display text-[34px] leading-tight font-bold">{formatarHoras(resumo.restante)}</dd>
            </div>
            <div className="px-5 py-4">
              <dt className="text-sm text-grafite-500">Exigidas</dt>
              <dd className="font-display text-[34px] leading-tight font-bold">{formatarHoras(exigido)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <MetaFormatura formatura={perfil.formatura} restante={resumo.restante} />

      {atividades.length === 0 ? (
        !boasVindas && (
          <Aviso
            tipo="info"
            titulo="Nenhuma atividade cadastrada ainda."
            acao={
              <BotaoLink href="/atividades/nova" variante="destaque">
                <IconeMais tamanho={18} /> Adicionar atividade
              </BotaoLink>
            }
          >
            Assim que você registrar a primeira, as horas por categoria e a distribuição aparecem aqui.
          </Aviso>
        )
      ) : (
        <>
          <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            <section aria-labelledby="t-cat" className="flex flex-col gap-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 id="t-cat" className="text-[26px] font-bold">
                  Horas por categoria
                </h2>
                <Link href="/regulamento" className="font-display text-sm font-bold text-violeta-tinta underline underline-offset-4">
                  Ver as {categorias.length} categorias
                </Link>
              </div>
              <ul className="flex flex-col border-t-2 border-grafite">
                {comHoras.map(({ c, r }) => (
                  <li key={c.codigo} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b-[1.5px] border-linha py-3">
                    <Link href={`/atividades?categoria=${c.codigo}&status=todas`} className="flex flex-wrap items-center gap-2 text-[15px] font-medium hover:text-violeta-tinta">
                      {c.nomeCurto} <EtiquetaSituacao situacao={r.situacao} />
                    </Link>
                    <span className="text-right font-display text-[15px]">
                      <b className="text-lg">{formatarHoras(r.horas).replace("h", "")}</b> / {formatarHoras(r.limite)}
                    </span>
                    <div className="col-span-2">
                      <BarraCategoria resumo={r} />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="text-[13px] text-grafite-500">Aparecem só as categorias em que você já tem registro. A barra é sempre o limite da própria categoria.</p>
            </section>

            <section aria-labelledby="t-dist" className="flex flex-col gap-3.5">
              <h2 id="t-dist" className="text-[26px] font-bold">
                De onde vêm suas horas
              </h2>
              {fatias.length ? (
                <div className="flex flex-col items-center gap-5 rounded-lg border-2 border-grafite bg-papel p-5">
                  <Rosca fatias={fatias} categorias={porHoras.length} />
                  <ul className="flex w-full flex-col gap-2">
                    {fatias.map((f) => (
                      <li key={f.nome} className="grid grid-cols-[18px_minmax(0,1fr)_auto_auto] items-center gap-2.5 text-sm">
                        <span className={f.cor.startsWith("url") ? "hachurado size-4 rounded-[3px] border-2 border-grafite" : "size-4 rounded-[3px] border-2 border-grafite"} style={f.cor.startsWith("url") ? undefined : { background: f.cor }} />
                        <span>{f.nome}</span>
                        <b className="font-display">{formatarHoras(f.horas)}</b>
                        <span className="w-10 text-right text-grafite-500">{Math.round((f.horas / total) * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-grafite-700">Quando suas atividades começarem a contar horas, a distribuição aparece aqui.</p>
              )}
            </section>
          </div>

          <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <section aria-labelledby="t-lim" className="flex flex-col gap-3.5">
              <h2 id="t-lim" className="text-[26px] font-bold">
                Atenção aos limites
              </h2>
              {atencao.length === 0 ? (
                <Aviso tipo="info" titulo="Tudo tranquilo">
                  Nenhuma categoria está perto do limite.
                </Aviso>
              ) : (
                atencao.map(({ c, r }) =>
                  r.situacao === "perto" ? (
                    <Aviso key={c.codigo} tipo="alerta" titulo={`${c.nomeCurto}: ${formatarHoras(r.livres)} livres de ${formatarHoras(r.limite)}`}>
                      O que passar disso não conta.
                      {comMaisEspaco && comMaisEspaco.codigo !== c.codigo && (
                        <> Categorias com mais espaço: {comMaisEspaco.nomeCurto} ({formatarHoras(resumo.porCategoria[comMaisEspaco.codigo].livres)} livres).</>
                      )}
                    </Aviso>
                  ) : (
                    <div key={c.codigo} className="flex flex-col gap-1.5 rounded-lg border-2 border-grafite bg-papel px-5 py-4">
                      <div className="flex items-center justify-between gap-2">
                        <b className="font-display">{c.nomeCurto}</b>
                        <Etiqueta tipo="completa">completa</Etiqueta>
                      </div>
                      <p className="text-sm text-grafite-700">
                        {formatarHoras(r.horas)} de {formatarHoras(r.limite)}. Novos registros aqui ficam guardados, mas não somam mais.
                      </p>
                    </div>
                  ),
                )
              )}
            </section>

            <section aria-labelledby="t-rec" className="flex flex-col gap-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 id="t-rec" className="text-[26px] font-bold">
                  Adicionadas recentemente
                </h2>
                <Link href="/atividades" className="font-display text-sm font-bold text-violeta-tinta underline underline-offset-4">
                  Minhas atividades
                </Link>
              </div>
              <ul className="overflow-hidden rounded-lg border-2 border-grafite bg-papel">
                {recentes.map((a) => {
                  const r = resumo.porAtividade[a.id];
                  const { dia, mes } = diaEMes(a.dataInicio ?? "");
                  return (
                    <li key={a.id} className="border-b-[1.5px] border-areia last:border-b-0">
                      <Link href={`/atividades/${a.id}`} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3.5 px-4 py-3.5 hover:bg-lavanda-claro">
                        <span className="rounded-md border-2 border-grafite bg-off-white py-1 text-center">
                          <span className="block font-display text-xl leading-none font-bold">{dia}</span>
                          <span className="text-xs text-grafite-500">{mes}</span>
                        </span>
                        <span className="flex min-w-0 flex-col gap-1">
                          <b className="truncate text-[15px]">{a.nome}</b>
                          <span className="flex flex-wrap gap-1.5">
                            <Etiqueta>{nomeCat.get(a.categoria)?.nomeCurto ?? "—"}</Etiqueta>
                            <EtiquetaComprovante tem={!!a.certificado} />
                            {a.status === "inativa" && <Etiqueta tipo="inativa">inativa</Etiqueta>}
                          </span>
                        </span>
                        <span className="text-right whitespace-nowrap">
                          <span className="block font-display text-[22px] font-bold text-violeta-tinta">+{formatarHoras(r?.horasContabilizadas ?? 0)}</span>
                          <span className="text-xs text-grafite-500">complementares</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function Rosca({ fatias, categorias }: { fatias: { nome: string; horas: number; cor: string }[]; categorias: number }) {
  const total = fatias.reduce((s, f) => s + f.horas, 0);
  const C = 2 * Math.PI * 70;
  const tamanhos = fatias.map((f) => (f.horas / total) * C);
  const inicios = tamanhos.map((_, i) => tamanhos.slice(0, i).reduce((s, t) => s + t, 0));
  return (
    <svg width="210" height="210" viewBox="0 0 200 200" role="img" aria-label={`Distribuição: ${fatias.map((f) => `${f.nome} ${formatarHoras(f.horas)}`).join(", ")}`}>
      <defs>
        <pattern id="hachura" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#FBF9F4" />
          <rect width="2" height="6" fill="#8A8794" />
        </pattern>
      </defs>
      <g transform="rotate(-90 100 100)" fill="none" strokeWidth="34">
        {fatias.map((f, i) => (
          <circle
            key={f.nome}
            cx="100"
            cy="100"
            r="70"
            stroke={f.cor}
            strokeDasharray={`${Math.max(0, tamanhos[i] - (fatias.length > 1 ? 2 : 0))} ${C}`}
            strokeDashoffset={-inicios[i]}
          />
        ))}
      </g>
      <circle cx="100" cy="100" r="87" fill="none" stroke="#20202B" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="53" fill="#FBF9F4" stroke="#20202B" strokeWidth="2.5" />
      <text x="100" y="98" textAnchor="middle" className="font-display" fontWeight="700" fontSize="30" fill="#20202B">
        {categorias}
      </text>
      <text x="100" y="118" textAnchor="middle" fontSize="13" fill="#55525F">
        {categorias === 1 ? "categoria" : "categorias"}
      </text>
    </svg>
  );
}

function PrimeirosPassos() {
  const passos = [
    { titulo: "Escolha a categoria", texto: "Cada atividade entra numa categoria do regulamento, com seu próprio limite." },
    { titulo: "Informe o que fez", texto: "Horas, quantidade ou período. O sistema calcula na hora quanto conta." },
    { titulo: "Anexe o certificado", texto: "Ele fica guardado junto da atividade, sempre à mão." },
  ];
  return (
    <section aria-labelledby="t-primeiros" className="flex flex-col gap-5 rounded-lg border-2 border-dashed border-grafite bg-papel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-sm font-bold text-violeta-tinta">Primeiro acesso</p>
          <h2 id="t-primeiros" className="text-[26px] font-bold">Sua contagem começa no primeiro certificado</h2>
        </div>
        <Link href="/como-usar" className="font-display text-sm font-bold text-violeta-tinta underline underline-offset-4">
          Ver o guia completo
        </Link>
      </div>
      <ol className="grid gap-3 md:grid-cols-3">
        {passos.map((p, i) => (
          <li key={p.titulo} className="flex gap-3 rounded-md border-2 border-grafite bg-white p-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md border-2 border-grafite bg-lima font-display font-bold">{i + 1}</span>
            <div>
              <h3 className="font-bold">{p.titulo}</h3>
              <p className="mt-0.5 text-sm leading-relaxed text-grafite-700">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <BotaoLink href="/atividades/nova" variante="destaque" className="self-start">
        <IconeMais tamanho={18} /> Adicionar primeira atividade
      </BotaoLink>
    </section>
  );
}

/** Ritmo necessário até a previsão de formatura. */
function MetaFormatura({ formatura, restante }: { formatura: string | null; restante: number }) {
  if (restante <= 0) return null;
  if (!formatura) {
    return (
      <Link href="/perfil" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-dashed border-grafite bg-papel px-5 py-4 hover:bg-lavanda-claro">
        <span className="text-[15px]">
          <b>Quando você se forma?</b> Informe a previsão no perfil e veja quantas horas precisa somar por semestre.
        </span>
        <span className="font-display text-sm font-bold text-violeta-tinta underline underline-offset-4">Definir no perfil</span>
      </Link>
    );
  }
  const atual = semestreDaData(hojeISO());
  const semestres = contarSemestres(atual, formatura);
  if (semestres === 0) {
    return (
      <Aviso tipo="alerta" titulo={`A previsão de formatura (${formatura}) já passou.`} acao={<Link href="/perfil" className="font-bold text-violeta-tinta underline underline-offset-4">Atualizar no perfil</Link>}>
        Ainda faltam {formatarHoras(restante)} para fechar a carga do curso.
      </Aviso>
    );
  }
  const ritmo = restante / semestres;
  return (
    <section aria-label="Meta até a formatura" className="grid grid-cols-3 overflow-hidden rounded-lg border-2 border-grafite bg-papel">
      <div className="flex flex-col gap-0.5 border-r-2 border-grafite px-4 py-3.5 sm:px-5">
        <span className="text-[13px] text-grafite-500">Formatura</span>
        <b className="font-display text-2xl sm:text-3xl">{formatura}</b>
      </div>
      <div className="flex flex-col gap-0.5 border-r-2 border-grafite px-4 py-3.5 sm:px-5">
        <span className="text-[13px] text-grafite-500">Semestres</span>
        <b className="font-display text-2xl sm:text-3xl">{semestres}</b>
        <span className="text-xs text-grafite-500">contando o atual</span>
      </div>
      <div className="flex flex-col gap-0.5 bg-lavanda-claro px-4 py-3.5 sm:px-5">
        <span className="text-[13px] text-grafite-700">Ritmo</span>
        <b className="font-display text-2xl text-violeta-tinta sm:text-3xl">{formatarHoras(Math.ceil(ritmo * 2) / 2)}</b>
        <span className="text-xs text-grafite-700">por semestre</span>
      </div>
    </section>
  );
}
