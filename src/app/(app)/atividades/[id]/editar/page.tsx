import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FormAtividade } from "@/components/atividades/form-atividade";
import { IconeVoltar } from "@/components/ui/icones";
import { paraPrevia } from "@/lib/atividades";
import { contexto } from "@/lib/dados";

export const metadata: Metadata = { title: "Editar atividade" };

export default async function PaginaEditar({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { perfil, categorias, atividades } = await contexto();
  const atividade = atividades.find((a) => a.id === id);
  if (!atividade) notFound();
  if (!perfil.curso) redirect("/perfil?completar=curso");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link href={`/atividades/${id}`} aria-label="Voltar para a atividade" className="inline-flex size-11 items-center justify-center rounded-md border-2 border-grafite bg-papel hover:bg-lavanda-claro">
          <IconeVoltar />
        </Link>
        <h1 className="text-[28px] font-bold tracking-tight lg:text-[40px]">Editar atividade</h1>
      </div>
      <FormAtividade
        categorias={categorias}
        atividades={paraPrevia(atividades)}
        cargaExigida={perfil.curso.cargaExigidaHoras}
        usuarioId={perfil.id}
        inicial={atividade}
      />
    </div>
  );
}
