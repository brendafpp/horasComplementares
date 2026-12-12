import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormAtividade } from "@/components/atividades/form-atividade";
import { IconeVoltar } from "@/components/ui/icones";
import { paraPrevia } from "@/lib/atividades";
import { contexto } from "@/lib/dados";

export const metadata: Metadata = { title: "Nova atividade" };

export default async function PaginaNova({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  const { perfil, categorias, atividades } = await contexto();
  if (!perfil.curso) redirect("/perfil?completar=curso");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link href="/painel" aria-label="Voltar ao painel" className="inline-flex size-11 items-center justify-center rounded-md border-2 border-grafite bg-papel hover:bg-lavanda-claro">
          <IconeVoltar />
        </Link>
        <h1 className="text-[28px] font-bold tracking-tight lg:text-[40px]">Nova atividade</h1>
      </div>
      <FormAtividade
        categorias={categorias}
        atividades={paraPrevia(atividades)}
        cargaExigida={perfil.curso.cargaExigidaHoras}
        usuarioId={perfil.id}
        categoriaInicial={categorias.some((c) => c.codigo === categoria) ? categoria : undefined}
      />
    </div>
  );
}
