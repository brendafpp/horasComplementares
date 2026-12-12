"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Modal sobre o <dialog> nativo: prende o foco, fecha com Esc e devolve o foco a quem o abriu.
 */
export function Modal({ aberto, aoFechar, titulo, children }: { aberto: boolean; aoFechar: () => void; titulo: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      aria-labelledby="modal-titulo"
      className="m-auto w-[min(540px,calc(100vw-32px))] max-h-[92dvh] overflow-auto rounded-lg border-[3px] border-grafite bg-papel p-6 text-grafite shadow-[6px_6px_0_var(--color-lima)] backdrop:bg-grafite/60 open:animate-entrar"
    >
      <h2 id="modal-titulo" className="mb-3.5 text-[22px] leading-tight font-bold">
        {titulo}
      </h2>
      {children}
    </dialog>
  );
}
