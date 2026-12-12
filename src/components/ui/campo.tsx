import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { IconeAlerta } from "./icones";

export const classeEntrada =
  "w-full min-h-12 rounded-md border-2 border-grafite bg-white px-3.5 text-base text-grafite placeholder:text-grafite-500 focus:border-violeta-tinta focus:outline-3 focus:outline-lavanda focus:outline-offset-0 aria-[invalid=true]:border-erro-texto aria-[invalid=true]:bg-erro-claro disabled:border-dashed disabled:border-grafite-300 disabled:bg-areia disabled:text-[#6e6b78]";

export function Rotulo({ htmlFor, children, opcional }: { htmlFor?: string; children: ReactNode; opcional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="font-display text-sm font-medium">
      {children}
      {opcional && <span className="font-normal text-grafite-500"> (opcional)</span>}
    </label>
  );
}

export function Ajuda({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="text-[13px] text-grafite-500">
      {children}
    </p>
  );
}

export function MensagemErro({ id, children }: { id?: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="flex items-start gap-1.5 text-[13px] text-erro-texto" role="alert">
      <IconeAlerta tamanho={14} className="mt-0.5" />
      {children}
    </p>
  );
}

/** Campo completo: rótulo, entrada, ajuda e erro, já ligados por aria. */
export function Campo({
  id,
  rotulo,
  ajuda,
  erro,
  opcional,
  className,
  ...rest
}: ComponentProps<"input"> & { id: string; rotulo: ReactNode; ajuda?: ReactNode; erro?: string; opcional?: boolean }) {
  const descr = [ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <Rotulo htmlFor={id} opcional={opcional}>
        {rotulo}
      </Rotulo>
      <input id={id} name={id} aria-invalid={erro ? true : undefined} aria-describedby={descr} className={classeEntrada} {...rest} />
      {ajuda && !erro && <Ajuda id={`${id}-ajuda`}>{ajuda}</Ajuda>}
      <MensagemErro id={`${id}-erro`}>{erro}</MensagemErro>
    </div>
  );
}
