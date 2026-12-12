import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { formatarHoras } from "@/lib/regras/formato";
import type { ResumoCategoria } from "@/lib/regras/tipos";
import { IconeAlerta, IconeCheck, IconeClipe } from "./icones";

export function Etiqueta({
  tipo = "categoria",
  children,
  className,
}: {
  tipo?: "categoria" | "neutra" | "alerta" | "completa" | "inativa" | "sem-comprovante" | "info" | "exemplo";
  children: ReactNode;
  className?: string;
}) {
  const estilos = {
    categoria: "border-grafite bg-lavanda font-display font-medium",
    neutra: "border-grafite bg-papel",
    alerta: "border-grafite bg-alerta-claro text-alerta-texto",
    completa: "border-grafite bg-grafite text-lima",
    inativa: "border-dashed border-grafite-300 bg-areia text-grafite-500",
    "sem-comprovante": "border-dashed border-erro-texto bg-papel text-erro-texto",
    info: "border-grafite bg-lavanda-claro",
    exemplo: "border-dashed border-grafite-300 bg-papel text-grafite-500",
  }[tipo];
  return <span className={cx("inline-flex items-center gap-1 rounded-sm border-[1.5px] px-1.5 py-px text-xs whitespace-nowrap", estilos, className)}>{children}</span>;
}

export function EtiquetaComprovante({ tem }: { tem: boolean }) {
  return tem ? (
    <Etiqueta tipo="neutra">
      <IconeClipe tamanho={13} /> comprovante
    </Etiqueta>
  ) : (
    <Etiqueta tipo="sem-comprovante">sem comprovante</Etiqueta>
  );
}

export function EtiquetaSituacao({ situacao }: { situacao: ResumoCategoria["situacao"] }) {
  if (situacao === "perto") return <Etiqueta tipo="alerta">perto do limite</Etiqueta>;
  if (situacao === "completa") return <Etiqueta tipo="completa">completa</Etiqueta>;
  return null;
}

/** Barra de uma categoria: sempre em relação ao limite da própria categoria. */
export function BarraCategoria({ resumo, novo = 0, altura = "h-3" }: { resumo: ResumoCategoria; novo?: number; altura?: string }) {
  const pctAtual = Math.min(100, (resumo.horas / resumo.limite) * 100);
  const pctNovo = Math.min(100 - pctAtual, (novo / resumo.limite) * 100);
  const corAtual = resumo.situacao === "completa" && !novo ? "bg-lima" : resumo.situacao === "perto" && !novo ? "listrado-alerta" : "bg-violeta";
  return (
    <div
      className={cx("flex overflow-hidden rounded-[5px] border-2 border-grafite bg-areia", altura)}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={resumo.limite}
      aria-valuenow={resumo.horas + novo}
      aria-label={`${formatarHoras(resumo.horas + novo)} de ${formatarHoras(resumo.limite)}`}
    >
      <span className={cx("origin-left animate-crescer transition-[width] duration-700 ease-marca", corAtual)} style={{ width: `${pctAtual}%` }} />
      {novo > 0 && <span className="border-l-2 border-grafite bg-lima transition-[width] duration-700 ease-marca" style={{ width: `${pctNovo}%` }} />}
    </div>
  );
}

/** Barra geral segmentada: 12 segmentos; o último preenchido aparece em lima. */
export function BarraGeral({ total, exigido, segmentos = 12 }: { total: number; exigido: number; segmentos?: number }) {
  const porSegmento = exigido / segmentos;
  const cheios = Math.floor(Math.min(total, exigido) / porSegmento);
  const parcial = Math.min(total, exigido) / porSegmento - cheios;
  return (
    <div
      className="grid h-[30px] gap-1 rounded-md border-[2.5px] border-grafite bg-papel p-[3px]"
      style={{ gridTemplateColumns: `repeat(${segmentos}, minmax(0, 1fr))` }}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={exigido}
      aria-valuenow={Math.min(total, exigido)}
      aria-label={`${formatarHoras(total)} de ${formatarHoras(exigido)}`}
    >
      {Array.from({ length: segmentos }, (_, i) => {
        let fundo = "var(--color-areia)";
        if (i < cheios) fundo = i === cheios - 1 && parcial === 0 ? "var(--color-lima)" : "var(--color-violeta)";
        else if (i === cheios && parcial > 0) fundo = `linear-gradient(90deg, var(--color-lima) ${parcial * 100}%, var(--color-areia) ${parcial * 100}%)`;
        return <span key={i} className="origin-left animate-crescer rounded-[3px]" style={{ background: fundo, animationDelay: `${i * 40}ms` }} />;
      })}
    </div>
  );
}

export function Aviso({ tipo = "info", titulo, children, acao }: { tipo?: "info" | "alerta" | "sucesso" | "erro"; titulo?: ReactNode; children?: ReactNode; acao?: ReactNode }) {
  const estilo = {
    info: { caixa: "bg-lavanda-claro", icone: "bg-papel", simbolo: <span className="font-display font-bold">i</span> },
    alerta: { caixa: "bg-alerta-claro", icone: "bg-alerta", simbolo: <IconeAlerta tamanho={16} /> },
    sucesso: { caixa: "bg-lima-claro", icone: "bg-lima", simbolo: <IconeCheck tamanho={16} /> },
    erro: { caixa: "bg-erro-claro", icone: "bg-erro text-white", simbolo: <IconeAlerta tamanho={16} /> },
  }[tipo];
  return (
    <div className={cx("flex items-start gap-3 rounded-md border-2 border-grafite px-4 py-3.5", estilo.caixa)} role={tipo === "erro" ? "alert" : undefined}>
      <span className={cx("flex size-7 shrink-0 items-center justify-center rounded-md border-2 border-grafite", estilo.icone)}>{estilo.simbolo}</span>
      <div className="min-w-0 flex-1 text-sm leading-relaxed text-grafite-700">
        {titulo && <p className="font-bold text-grafite">{titulo}</p>}
        {children}
        {acao && <div className="mt-2">{acao}</div>}
      </div>
    </div>
  );
}

export function EstadoVazio({ numero = "0h", titulo, children, acao }: { numero?: string; titulo: string; children?: ReactNode; acao?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border-2 border-dashed border-grafite bg-papel px-6 py-12 text-center">
      <div className="grid grid-cols-5 gap-1" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          <span key={i} className={cx("size-5 rounded-sm", i === 7 ? "border-2 border-grafite bg-lima" : "border-2 border-dashed border-lavanda")} />
        ))}
      </div>
      <p className="font-display text-7xl leading-none font-bold text-lavanda" aria-hidden="true">
        {numero}
      </p>
      <h2 className="max-w-sm text-2xl font-bold">{titulo}</h2>
      {children && <div className="max-w-sm text-[15px] leading-relaxed text-grafite-700">{children}</div>}
      {acao}
    </div>
  );
}
