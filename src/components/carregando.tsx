import { LogoO } from "./ui/marca";

/** Tela de carregamento da marca: o “o” se preenchendo, com a assinatura. */
export function TelaCarregando({ texto = "Somando suas horas" }: { texto?: string }) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <LogoO tamanho={96} animado />
      <div className="text-center">
        <p className="font-display text-xl font-bold">Horas Complementares</p>
        <p className="font-display text-sm text-grafite-500">by Brenda Paiva</p>
      </div>
      <p className="text-sm text-grafite-700">{texto}…</p>
    </div>
  );
}
