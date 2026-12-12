"use client";

import { Botao } from "@/components/ui/botao";
import { Aviso } from "@/components/ui/indicadores";

export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 py-10">
      <h1 className="text-3xl font-bold">Algo não carregou</h1>
      <Aviso tipo="erro" titulo="Não conseguimos buscar seus dados agora.">
        Pode ser a conexão ou o servidor. Seus registros continuam salvos.
        {process.env.NODE_ENV === "development" && <span className="mt-2 block font-mono text-xs">{error.message}</span>}
      </Aviso>
      <Botao onClick={reset} className="self-start">
        Tentar de novo
      </Botao>
    </div>
  );
}
