import type { Metadata } from "next";
import Link from "next/link";
import { BotaoLink, classeBotao } from "@/components/ui/botao";
import { classeEntrada } from "@/components/ui/campo";
import { IconeBusca, IconeMais, IconeSeta } from "@/components/ui/icones";
import { Etiqueta, EtiquetaComprovante, EstadoVazio } from "@/components/ui/indicadores";
import { contexto } from "@/lib/dados";
import { diaEMes, formatarData } from "@/lib/datas";
import { cx } from "@/lib/cx";
import { formatarHoras } from "@/lib/regras/formato";

export const metadata: Metadata = { title: "Minhas atividades" };

type Filtros = { q?: string; categoria?: string; de?: string; ate?: string; status?: string; comprovante?: string; ordem?: string };

const ORDENS = {
  recentes: "Mais recentes",
  antigas: "Mais antigas",
  horas: "Mais horas contabilizadas",
  nome: "Nome (A–Z)",
} as const;

function normalizar(t: string) {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export default async function PaginaAtividades({ searchParams }: { searchParams: Promise<Filtros> }) {
  const f = await searchParams;
  const { categorias, atividades, resumo } = await contexto();
  const nomeCat = new Map(categorias.map((c) => [c.codigo, c.nomeCurto]));
  const status = f.status ?? "ativas";
  const ordem = (f.ordem && f.ordem in ORDENS ? f.ordem : "recentes") as keyof typeof ORDENS;

  let lista = atividades.filter((a) => {
    if (status === "ativas" && a.status !== "ativa") return false;
    if (status === "inativas" && a.status !== "inativa") return false;
    if (f.categoria && a.categoria !== f.categoria) return false;
    if (f.de && (a.dataFim ?? a.dataInicio ?? "") < f.de) return false;
    if (f.ate && (a.dataInicio ?? "") > f.ate) return false;
    if (f.comprovante === "com" && !a.certificado) return false;
    if (f.comprovante === "sem" && a.certificado) return false;
    if (f.q && !normalizar(a.nome).includes(normalizar(f.q))) return false;
    return true;
  });

  lista = lista.sort((a, b) => {
    if (ordem === "nome") return a.nome.localeCompare(b.nome, "pt-BR");
    if (ordem === "horas") return (resumo.porAtividade[b.id]?.horasContabilizadas ?? 0) - (resumo.porAtividade[a.id]?.horasContabilizadas ?? 0);
    const da = a.dataInicio ?? "";
    const db = b.dataInicio ?? "";
    return ordem === "antigas" ? da.localeCompare(db) : db.localeCompare(da);
  });

  const filtrando = !!(f.q || f.categoria || f.de || f.ate || f.comprovante || (f.status && f.status !== "ativas"));
  const semComprovante = atividades.filter((a) => a.status === "ativa" && !a.certificado).length;
  const inativas = atividades.filter((a) => a.status === "inativa").length;

  if (atividades.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-[28px] font-bold tracking-tight lg:text-[40px]">Minhas atividades</h1>
        <EstadoVazio
          titulo="Sua contagem começa no primeiro certificado"
          acao={
            <BotaoLink href="/atividades/nova" variante="destaque">
              <IconeMais tamanho={18} /> Adicionar primeira atividade
            </BotaoLink>
          }
        >
          Cadastre uma palestra, um curso ou uma monitoria. O sistema faz a conta e guarda o comprovante junto do registro.
        </EstadoVazio>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight lg:text-[40px]">Minhas atividades</h1>
          <p className="mt-1 text-grafite-700">
            {atividades.length} {atividades.length === 1 ? "registro" : "registros"}
            {semComprovante > 0 && (
              <>
                {" · "}
                <Link href="/atividades?comprovante=sem" className="font-medium text-erro-texto underline underline-offset-4">
                  {semComprovante} sem comprovante
                </Link>
              </>
            )}
            {inativas > 0 && (
              <>
                {" · "}
                <Link href="/atividades?status=inativas" className="underline underline-offset-4">
                  {inativas} {inativas === 1 ? "inativa" : "inativas"}
                </Link>
              </>
            )}
          </p>
        </div>
        <BotaoLink href="/atividades/nova" variante="destaque" className="hidden lg:inline-flex">
          <IconeMais tamanho={18} /> Nova atividade
        </BotaoLink>
      </div>

      <form method="get" className="flex flex-col gap-3 rounded-lg border-2 border-grafite bg-papel p-4" role="search" aria-label="Filtrar atividades">
        <div className="flex gap-2">
          <label htmlFor="q" className="sr-only">
            Buscar pelo nome
          </label>
          <div className="relative flex-1">
            <IconeBusca className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-grafite-500" />
            <input id="q" name="q" type="search" defaultValue={f.q} placeholder="Buscar pelo nome" className={cx(classeEntrada, "pl-11")} />
          </div>
          <button type="submit" className={classeBotao("primario")}>
            Buscar
          </button>
        </div>
        <details className="group" open={filtrando}>
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-display text-sm font-bold">
            <IconeSeta tamanho={14} className="transition-transform group-open:rotate-90" /> Filtros e ordenação
            {filtrando && <Etiqueta tipo="info">ativos</Etiqueta>}
          </summary>
          <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Seletor id="categoria" rotulo="Categoria" valor={f.categoria}>
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.nomeCurto}
                </option>
              ))}
            </Seletor>
            <Seletor id="status" rotulo="Situação" valor={status}>
              <option value="ativas">Ativas</option>
              <option value="inativas">Inativas</option>
              <option value="todas">Todas</option>
            </Seletor>
            <Seletor id="comprovante" rotulo="Comprovante" valor={f.comprovante}>
              <option value="">Com e sem</option>
              <option value="com">Com comprovante</option>
              <option value="sem">Sem comprovante</option>
            </Seletor>
            <div className="flex flex-col gap-1">
              <label htmlFor="de" className="font-display text-sm font-medium">
                De
              </label>
              <input id="de" name="de" type="date" defaultValue={f.de} className={classeEntrada} />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ate" className="font-display text-sm font-medium">
                Até
              </label>
              <input id="ate" name="ate" type="date" defaultValue={f.ate} className={classeEntrada} />
            </div>
            <Seletor id="ordem" rotulo="Ordenar por" valor={ordem}>
              {Object.entries(ORDENS).map(([v, r]) => (
                <option key={v} value={v}>
                  {r}
                </option>
              ))}
            </Seletor>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="submit" className={classeBotao("primario")}>
              Aplicar
            </button>
            {filtrando && (
              <Link href="/atividades" className={classeBotao("secundario")}>
                Limpar filtros
              </Link>
            )}
          </div>
        </details>
      </form>

      {lista.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-grafite bg-papel px-6 py-10 text-center">
          <p className="font-display text-xl font-bold">Nada por aqui com esses filtros</p>
          <p className="mt-1 text-grafite-700">Tente outra palavra ou limpe os filtros.</p>
          <Link href="/atividades" className={classeBotao("secundario", "mt-4")}>
            Limpar filtros
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col overflow-hidden rounded-lg border-2 border-grafite bg-papel" aria-label="Atividades">
          {lista.map((a) => {
            const r = resumo.porAtividade[a.id];
            const { dia, mes } = diaEMes(a.dataInicio ?? "");
            const inativa = a.status === "inativa";
            return (
              <li key={a.id} className="border-b-[1.5px] border-areia last:border-b-0">
                <Link
                  href={`/atividades/${a.id}`}
                  className={cx("grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 transition-colors hover:bg-lavanda-claro sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:gap-4", inativa && "opacity-70")}
                >
                  <span className="rounded-md border-2 border-grafite bg-off-white py-1 text-center">
                    <span className="block font-display text-xl leading-none font-bold">{dia}</span>
                    <span className="text-xs text-grafite-500">{mes}</span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <b className="truncate text-[15px]">{a.nome}</b>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <Etiqueta>{nomeCat.get(a.categoria) ?? "—"}</Etiqueta>
                      <EtiquetaComprovante tem={!!a.certificado} />
                      {inativa && <Etiqueta tipo="inativa">inativa</Etiqueta>}
                      <span className="hidden text-xs text-grafite-500 sm:inline">{formatarData(a.dataInicio ?? "")}</span>
                    </span>
                  </span>
                  <span className="text-right whitespace-nowrap">
                    <span className={cx("block font-display text-[22px] font-bold", inativa ? "text-grafite-500" : "text-violeta-tinta")}>
                      {inativa ? "0h" : `+${formatarHoras(r?.horasContabilizadas ?? 0)}`}
                    </span>
                    <span className="text-xs text-grafite-500">
                      {!inativa && (r?.horasDescartadas ?? 0) > 0 ? `de ${formatarHoras(r.horasConvertidas)} calculadas` : "complementares"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Seletor({ id, rotulo, valor, children }: { id: string; rotulo: string; valor?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-display text-sm font-medium">
        {rotulo}
      </label>
      <select id={id} name={id} defaultValue={valor ?? ""} className={classeEntrada}>
        {children}
      </select>
    </div>
  );
}
