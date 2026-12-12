import Link from "next/link";
import { classeBotao } from "@/components/ui/botao";
import { LogoO } from "@/components/ui/marca";

export default function NaoEncontrado() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
      <LogoO tamanho={72} progresso={0} />
      <h1 className="text-4xl font-bold">Essa página não existe</h1>
      <p className="max-w-md text-grafite-700">O link pode estar errado ou o registro foi excluído.</p>
      <Link href="/painel" className={classeBotao("primario")}>
        Voltar ao painel
      </Link>
    </main>
  );
}
