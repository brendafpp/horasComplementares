import type { Metadata } from "next";
import { Aviso } from "@/components/ui/indicadores";
import { FormEntrar } from "./form";

export const metadata: Metadata = { title: "Entrar" };

export default async function PaginaEntrar({ searchParams }: { searchParams: Promise<{ voltar?: string; erro?: string; conta?: string }> }) {
  const { voltar, erro, conta } = await searchParams;
  return (
    <>
      <h1 className="mb-1 text-[32px] font-bold">Entrar</h1>
      <p className="mb-7 text-grafite-700">Que bom te ver de novo.</p>
      {conta === "excluida" && (
        <div className="mb-5">
          <Aviso tipo="sucesso" titulo="Conta excluída.">
            Seus dados e certificados foram apagados.
          </Aviso>
        </div>
      )}
      <FormEntrar voltar={voltar} erroLink={erro === "link" ? "Esse link expirou ou já foi usado. Peça um novo." : undefined} />
    </>
  );
}
