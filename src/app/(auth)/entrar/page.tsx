import type { Metadata } from "next";
import { FormEntrar } from "./form";

export const metadata: Metadata = { title: "Entrar" };

export default async function PaginaEntrar({ searchParams }: { searchParams: Promise<{ voltar?: string; erro?: string }> }) {
  const { voltar, erro } = await searchParams;
  return (
    <>
      <h1 className="mb-1 text-[32px] font-bold">Entrar</h1>
      <p className="mb-7 text-grafite-700">Que bom te ver de novo.</p>
      <FormEntrar voltar={voltar} erroLink={erro === "link" ? "Esse link expirou ou já foi usado. Peça um novo." : undefined} />
    </>
  );
}
