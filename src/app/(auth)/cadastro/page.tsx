import type { Metadata } from "next";
import { listarCursos } from "@/lib/dados";
import { FormCadastro } from "./form";

export const metadata: Metadata = { title: "Criar conta" };

export default async function PaginaCadastro() {
  const cursos = await listarCursos();
  return (
    <>
      <h1 className="mb-1 text-[32px] font-bold">Criar conta</h1>
      <p className="mb-5 text-grafite-700">Leva um minuto.</p>
      <FormCadastro cursos={cursos} />
    </>
  );
}
