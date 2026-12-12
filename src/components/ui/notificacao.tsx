"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatarHoras } from "@/lib/regras/formato";
import { IconeCheck, IconeX } from "./icones";

type Mensagem = { chave: string; titulo: string; texto: string };

/**
 * Notificação depois de uma ação. Lê ?aviso=… da URL (definido após salvar, inativar etc.),
 * mostra a mensagem, limpa a URL e some em 5 s.
 */
export function Notificacao() {
  const params = useSearchParams();
  const router = useRouter();
  const caminho = usePathname();
  const aviso = params.get("aviso");
  const chave = aviso ? params.toString() : null;
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

  // Estado derivado da URL, ajustado durante a renderização (sem efeito em cascata).
  if (chave && aviso && mensagem?.chave !== chave) {
    setMensagem({ chave, ...textoDoAviso(aviso, params) });
  }

  useEffect(() => {
    if (!chave) return;
    const t = setTimeout(() => router.replace(caminho, { scroll: false }), 50);
    return () => clearTimeout(t);
  }, [chave, caminho, router]);

  useEffect(() => {
    if (!mensagem) return;
    const t = setTimeout(() => setMensagem(null), 5000);
    return () => clearTimeout(t);
  }, [mensagem]);

  if (!mensagem) return null;

  return (
    <div
      role="status"
      className="fixed right-4 bottom-24 left-4 z-50 ml-auto flex max-w-md animate-entrar items-start gap-3 rounded-md border-2 border-grafite bg-lima-claro px-4 py-3.5 shadow-dura-md lg:bottom-4 lg:left-auto"
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border-2 border-grafite bg-lima">
        <IconeCheck tamanho={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">{mensagem.titulo}</p>
        <p className="text-sm text-grafite-700">{mensagem.texto}</p>
      </div>
      <button aria-label="Fechar" onClick={() => setMensagem(null)} className="-mt-2 -mr-2 inline-flex size-11 items-center justify-center rounded-md hover:bg-lima">
        <IconeX tamanho={16} />
      </button>
    </div>
  );
}

function textoDoAviso(aviso: string, p: URLSearchParams): { titulo: string; texto: string } {
  const n = (k: string) => Number(p.get(k) ?? 0);
  switch (aviso) {
    case "salva": {
      const conta = n("conta");
      const inativadas = n("inativadas");
      return {
        titulo: conta > 0 ? `+${formatarHoras(conta)} na conta!` : "Atividade salva",
        texto:
          (inativadas ? `${inativadas} ${inativadas === 1 ? "atividade foi inativada" : "atividades foram inativadas"}. ` : "") +
          (n("faltam") > 0 ? `Faltam ${formatarHoras(n("faltam"))} para fechar o curso.` : "Você chegou na carga exigida do curso!"),
      };
    }
    case "arquivo-falhou":
      return { titulo: "Atividade salva, mas o certificado não subiu", texto: "A conexão falhou no envio do arquivo. Use “Anexar certificado” nesta página para tentar de novo." };
    case "editada":
      return { titulo: "Alterações salvas", texto: "O cálculo de todas as atividades foi refeito." };
    case "inativada":
      return { titulo: "Atividade inativada", texto: "Ela continua guardada com o certificado e pode ser reativada quando quiser." };
    case "reativada":
      return { titulo: "Atividade reativada", texto: "Ela voltou a entrar na conta, dentro do limite da categoria." };
    case "excluida":
      return { titulo: "Atividade excluída", texto: "O registro e o certificado foram apagados." };
    case "perfil":
      return { titulo: "Perfil atualizado", texto: "Suas informações foram salvas." };
    case "senha":
      return { titulo: "Senha alterada", texto: "Use a nova senha no próximo acesso." };
    default:
      return { titulo: "Pronto", texto: "Operação concluída." };
  }
}
