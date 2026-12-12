import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

export type VarianteBotao = "primario" | "destaque" | "secundario" | "perigo" | "texto";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 font-display text-[15px] font-bold transition-[transform,box-shadow,background-color] duration-[120ms] ease-marca select-none sm:min-h-[46px] disabled:cursor-not-allowed";

const variantes: Record<VarianteBotao, string> = {
  primario:
    "border-2 border-grafite bg-violeta-tinta text-white shadow-dura-md hover:bg-violeta-tinta-hover active:translate-x-0.5 active:translate-y-0.5 active:shadow-dura-sm disabled:border-dashed disabled:border-grafite-300 disabled:bg-areia disabled:text-[#6e6b78] disabled:shadow-none disabled:translate-0",
  destaque:
    "border-2 border-grafite bg-lima text-grafite shadow-dura-md hover:bg-lima-hover active:translate-x-0.5 active:translate-y-0.5 active:shadow-dura-sm disabled:border-dashed disabled:border-grafite-300 disabled:bg-areia disabled:text-[#6e6b78] disabled:shadow-none",
  secundario:
    "border-2 border-grafite bg-papel text-grafite hover:bg-lavanda-claro active:bg-lavanda disabled:border-dashed disabled:border-grafite-300 disabled:bg-areia disabled:text-[#6e6b78]",
  perigo:
    "border-2 border-erro-texto bg-papel text-erro-texto hover:bg-erro-claro active:bg-erro-texto active:text-white disabled:border-dashed disabled:border-grafite-300 disabled:bg-areia disabled:text-[#6e6b78]",
  texto: "px-1 text-violeta-tinta underline underline-offset-4 hover:text-grafite hover:decoration-lima hover:decoration-[3px]",
};

export function classeBotao(variante: VarianteBotao = "primario", extra?: string) {
  return cx(base, variantes[variante], extra);
}

export function Botao({
  variante = "primario",
  carregando,
  className,
  children,
  ...rest
}: ComponentProps<"button"> & { variante?: VarianteBotao; carregando?: boolean }) {
  return (
    <button className={classeBotao(variante, className)} aria-busy={carregando || undefined} {...rest}>
      {carregando && <Girando />}
      {children}
    </button>
  );
}

export function BotaoLink({ variante = "primario", className, ...rest }: ComponentProps<typeof Link> & { variante?: VarianteBotao }) {
  return <Link className={classeBotao(variante, className)} {...rest} />;
}

/** Botão só com ícone: 44 × 44 e sempre com nome acessível. */
export function BotaoIcone({ rotulo, className, ...rest }: ComponentProps<"button"> & { rotulo: string }) {
  return (
    <button
      aria-label={rotulo}
      title={rotulo}
      className={cx("inline-flex size-11 items-center justify-center rounded-md text-grafite hover:bg-lavanda-claro", className)}
      {...rest}
    />
  );
}

function Girando() {
  return (
    <svg width="18" height="18" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="14" />
      <circle cx="60" cy="60" r="18" fill="none" stroke="#D6E65B" strokeWidth="36" transform="rotate(-90 60 60)" className="animate-pizza" />
    </svg>
  );
}
