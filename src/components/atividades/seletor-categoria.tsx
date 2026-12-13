"use client";

import { useEffect, useId, useRef, useState } from "react";
import { classeEntrada } from "@/components/ui/campo";
import { IconeBusca, IconeCheck } from "@/components/ui/icones";
import { cx } from "@/lib/cx";
import { formatarHoras } from "@/lib/regras/formato";
import type { Categoria, ResumoCategoria } from "@/lib/regras/tipos";

type Info = Pick<ResumoCategoria, "livres" | "situacao"> & { temAtividade: boolean };

function normalizar(t: string) {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Seletor de categoria no estilo do sistema: abre uma lista curta logo abaixo do campo
 * (em vez da lista nativa em tela cheia do celular), com busca e as horas livres de cada categoria.
 * Teclado: setas para navegar, Enter para escolher, Esc para fechar.
 */
export function SeletorCategoria({
  id,
  categorias,
  valor,
  aoMudar,
  info,
}: {
  id: string;
  categorias: Categoria[];
  valor: string;
  aoMudar: (codigo: string) => void;
  info: Record<string, Info>;
}) {
  const uid = useId();
  const listaId = `${uid}-lista`;
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [ativo, setAtivo] = useState(0);
  const caixa = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const campoBusca = useRef<HTMLInputElement>(null);
  const lista = useRef<HTMLUListElement>(null);

  const escolhida = categorias.find((c) => c.codigo === valor);
  const filtradas = busca ? categorias.filter((c) => normalizar(`${c.nomeCurto} ${c.nome}`).includes(normalizar(busca))) : categorias;

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return;
    lista.current?.querySelector<HTMLElement>(`[data-indice="${ativo}"]`)?.scrollIntoView({ block: "nearest" });
  }, [ativo, aberto]);

  function abrir() {
    setBusca("");
    setAtivo(Math.max(0, categorias.findIndex((c) => c.codigo === valor)));
    setAberto(true);
    // No computador, já foca a busca. No celular, não abre o teclado sem a pessoa pedir.
    if (window.matchMedia("(pointer: fine)").matches) requestAnimationFrame(() => campoBusca.current?.focus());
  }

  function escolher(codigo: string) {
    aoMudar(codigo);
    setAberto(false);
    botao.current?.focus();
  }

  function teclas(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((i) => Math.min(filtradas.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtradas[ativo]) escolher(filtradas[ativo].codigo);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setAberto(false);
      botao.current?.focus();
    }
  }

  return (
    <div ref={caixa} className="relative">
      <button
        ref={botao}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={aberto ? listaId : undefined}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        onKeyDown={(e) => {
          if (!aberto && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            abrir();
          }
        }}
        className={cx(classeEntrada, "flex items-center justify-between gap-3 text-left", aberto && "border-violeta-tinta outline-3 outline-lavanda")}
      >
        <span className={cx("truncate", !escolhida && "text-grafite-500")}>{escolhida ? escolhida.nomeCurto : "Escolha a categoria do regulamento"}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className={cx("shrink-0 transition-transform duration-200", aberto && "rotate-180")}>
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {aberto && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 animate-entrar overflow-hidden rounded-md border-2 border-grafite bg-papel shadow-dura-md">
          <div className="relative border-b-[1.5px] border-areia p-2">
            <IconeBusca tamanho={18} className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-grafite-500" />
            <input
              ref={campoBusca}
              type="search"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setAtivo(0);
              }}
              onKeyDown={teclas}
              placeholder="Buscar categoria"
              aria-label="Buscar categoria"
              aria-controls={listaId}
              aria-activedescendant={filtradas[ativo] ? `${uid}-op-${filtradas[ativo].codigo}` : undefined}
              className="min-h-11 w-full rounded-sm border-2 border-grafite bg-white pr-3 pl-10 text-base focus:border-violeta-tinta focus:outline-none"
            />
          </div>
          <ul ref={lista} id={listaId} role="listbox" aria-label="Categorias" tabIndex={-1} onKeyDown={teclas} className="max-h-[min(320px,45dvh)] overflow-y-auto overscroll-contain py-1">
            {filtradas.length === 0 && <li className="px-4 py-3 text-sm text-grafite-500">Nenhuma categoria com esse nome.</li>}
            {filtradas.map((c, i) => {
              const inf = info[c.codigo];
              const selecionada = c.codigo === valor;
              return (
                <li
                  key={c.codigo}
                  id={`${uid}-op-${c.codigo}`}
                  data-indice={i}
                  role="option"
                  aria-selected={selecionada}
                  onClick={() => escolher(c.codigo)}
                  onPointerMove={() => setAtivo(i)}
                  className={cx(
                    "flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 py-2 text-[15px]",
                    i === ativo && "bg-lavanda-claro",
                    selecionada && "font-bold",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {selecionada && <IconeCheck tamanho={16} className="shrink-0 text-violeta-tinta" />}
                    <span className="truncate">{c.nomeCurto}</span>
                  </span>
                  <EtiquetaLivres info={inf} limite={c.limiteHoras} />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function EtiquetaLivres({ info, limite }: { info?: Info; limite: number }) {
  if (!info) return <span className="text-[13px] whitespace-nowrap text-grafite-500">{formatarHoras(limite)} livres</span>;
  if (info.livres === 0 && info.temAtividade)
    return <span className="rounded-sm bg-grafite px-1.5 py-px text-xs whitespace-nowrap text-lima">completa</span>;
  if (info.situacao === "perto")
    return (
      <span className="rounded-sm border-[1.5px] border-grafite bg-alerta-claro px-1.5 py-px text-xs whitespace-nowrap text-alerta-texto">
        {formatarHoras(info.livres)} livres
      </span>
    );
  return <span className="text-[13px] whitespace-nowrap text-grafite-500">{formatarHoras(info.livres)} livres</span>;
}
