"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { alterarStatus, excluirAtividade, registrarCertificado, removerCertificado } from "@/app/(app)/atividades/acoes";
import { Botao, BotaoLink } from "@/components/ui/botao";
import { MensagemErro } from "@/components/ui/campo";
import { IconeClipe, IconeLapis, IconeLixeira, IconePausa } from "@/components/ui/icones";
import { Modal } from "@/components/ui/modal";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function AcoesAtividade({ id, nome, status, temCertificado }: { id: string; nome: string; status: "ativa" | "inativa"; temCertificado: boolean }) {
  const [confirmar, setConfirmar] = useState(false);
  const [pendente, iniciar] = useTransition();

  return (
    <div className="flex flex-wrap gap-3">
      <BotaoLink href={`/atividades/${id}/editar`} variante="secundario">
        <IconeLapis tamanho={18} /> Editar
      </BotaoLink>
      <Botao variante="secundario" carregando={pendente} disabled={pendente} onClick={() => iniciar(() => alterarStatus(id, status === "ativa" ? "inativa" : "ativa"))}>
        {status === "ativa" ? (
          <>
            <IconePausa tamanho={18} /> Inativar
          </>
        ) : (
          "Reativar"
        )}
      </Botao>
      <Botao variante="perigo" onClick={() => setConfirmar(true)}>
        <IconeLixeira tamanho={18} /> Excluir
      </Botao>

      <Modal aberto={confirmar} aoFechar={() => setConfirmar(false)} titulo="Excluir esta atividade de vez?">
        <p className="mb-4 text-[15px] leading-relaxed text-grafite-700">
          “{nome}” {temCertificado ? "e o certificado anexado serão apagados" : "será apagada"} e não dá para desfazer.
          {status === "ativa" && " Se você só quer que ela pare de contar, inative em vez de excluir."}
        </p>
        <div className="flex flex-wrap justify-end gap-2.5">
          {status === "ativa" && (
            <Botao variante="secundario" onClick={() => iniciar(() => alterarStatus(id, "inativa"))} disabled={pendente}>
              Inativar
            </Botao>
          )}
          <Botao variante="secundario" onClick={() => setConfirmar(false)}>
            Cancelar
          </Botao>
          <Botao
            className="border-grafite! bg-erro-texto! text-white!"
            carregando={pendente}
            disabled={pendente}
            onClick={() => iniciar(() => excluirAtividade(id))}
          >
            Excluir de vez
          </Botao>
        </div>
      </Modal>
    </div>
  );
}

const TIPOS = ["application/pdf", "image/jpeg", "image/png"];

export function AnexarCertificado({ atividadeId, usuarioId, substituir }: { atividadeId: string; usuarioId: string; substituir?: boolean }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [removendo, iniciar] = useTransition();

  async function enviar(f: File | undefined) {
    setErro("");
    if (!f) return;
    if (!TIPOS.includes(f.type)) return setErro("Esse tipo de arquivo não é aceito. Envie PDF, JPG ou PNG.");
    if (f.size > 10 * 1024 * 1024) return setErro("O arquivo passa de 10 MB. Tente uma versão menor.");
    setEnviando(true);
    const nome = f.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-80);
    const caminho = `${usuarioId}/${atividadeId}/${Date.now()}-${nome}`;
    const { error } = await criarClienteNavegador().storage.from("certificados").upload(caminho, f, { contentType: f.type });
    if (error) {
      setEnviando(false);
      return setErro("O envio falhou. Verifique sua conexão e tente de novo.");
    }
    const r = await registrarCertificado({ atividadeId, caminho, nomeOriginal: f.name, mime: f.type, tamanhoBytes: f.size });
    setEnviando(false);
    if (!r.ok) return setErro(r.erro);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-md border-2 border-grafite bg-papel px-5 font-display text-[15px] font-bold hover:bg-lavanda-claro focus-within:outline-3 focus-within:outline-violeta-tinta sm:min-h-[46px]">
          <IconeClipe tamanho={18} />
          {enviando ? "Enviando…" : substituir ? "Substituir arquivo" : "Anexar certificado"}
          <input type="file" className="sr-only" accept=".pdf,.jpg,.jpeg,.png" disabled={enviando} onChange={(e) => enviar(e.target.files?.[0])} />
        </label>
        {substituir && (
          <Botao
            variante="texto"
            disabled={removendo}
            onClick={() =>
              iniciar(async () => {
                await removerCertificado(atividadeId);
                router.refresh();
              })
            }
          >
            Remover arquivo
          </Botao>
        )}
      </div>
      <MensagemErro>{erro}</MensagemErro>
    </div>
  );
}
