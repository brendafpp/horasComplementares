import { Suspense } from "react";
import Link from "next/link";
import { NavegacaoInferior, NavegacaoLateral } from "@/components/navegacao";
import { IconeAjuda } from "@/components/ui/icones";
import { LogoO } from "@/components/ui/marca";
import { Notificacao } from "@/components/ui/notificacao";
import { perfilAtual } from "@/lib/dados";
import { formatarHoras } from "@/lib/regras/formato";

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const perfil = await perfilAtual();
  const curso = perfil.curso ? `${perfil.curso.nome} · ${formatarHoras(perfil.curso.cargaExigidaHoras)}` : "Curso não definido";

  return (
    <div className="flex min-h-dvh" data-movimento={perfil.preferencias.reduzirMovimento ? "reduzido" : undefined}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-lima focus:px-4 focus:py-2 focus:font-bold">
        Pular para o conteúdo
      </a>
      <NavegacaoLateral curso={curso} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between px-4 pt-4 lg:hidden">
          <Link href="/painel" className="flex items-center gap-2" aria-label="Horas Complementares, ir para o painel">
            <LogoO tamanho={30} />
            <span className="font-display text-[15px] leading-[1.05] font-bold">
              Horas
              <br />
              Complementares
            </span>
          </Link>
          <Link href="/como-usar" className="inline-flex min-h-11 items-center gap-1.5 rounded-md border-2 border-grafite bg-papel px-3 font-display text-sm font-bold">
            <IconeAjuda tamanho={18} /> Como usar
          </Link>
        </header>
        <main id="conteudo" className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-4 pb-32 sm:px-6 lg:px-12 lg:pt-10 lg:pb-12">
          {children}
        </main>
      </div>
      <NavegacaoInferior />
      <Suspense>
        <Notificacao />
      </Suspense>
    </div>
  );
}
