"use client";

import { useState } from "react";
import { Botao, classeBotao } from "@/components/ui/botao";
import { IconeBaixar, IconeOlho, IconeX } from "@/components/ui/icones";

/** Mostra o certificado dentro da página (PDF ou imagem), com opção de abrir em nova aba e baixar. */
export function VerCertificado({ url, urlBaixar, mime, nome }: { url: string; urlBaixar: string | null; mime: string; nome: string }) {
  const [aberto, setAberto] = useState(false);
  const pdf = mime === "application/pdf";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Botao type="button" onClick={() => setAberto((a) => !a)} aria-expanded={aberto}>
          {aberto ? <IconeX tamanho={18} /> : <IconeOlho tamanho={18} />}
          {aberto ? "Fechar" : "Ver aqui"}
        </Botao>
        {urlBaixar && (
          <a href={urlBaixar} className={classeBotao("secundario")}>
            <IconeBaixar tamanho={18} /> Baixar
          </a>
        )}
      </div>

      {aberto && (
        <div className="flex animate-entrar flex-col gap-2">
          <div className="overflow-hidden rounded-md border-2 border-grafite bg-white">
            {pdf ? (
              <iframe src={url} title={`Certificado: ${nome}`} className="block h-[70dvh] w-full" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- link temporário do Storage, não passa pelo otimizador de imagens
              <img src={url} alt={`Certificado: ${nome}`} className="block h-auto max-h-[75dvh] w-full object-contain" />
            )}
          </div>
          <p className="text-[13px] text-grafite-500">
            {pdf && "Se o PDF não aparecer (alguns celulares não mostram PDF dentro da página), "}
            <a href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-violeta-tinta underline underline-offset-4">
              {pdf ? "abra em nova aba" : "Abrir em nova aba"}
            </a>
            {pdf && "."}
          </p>
        </div>
      )}
    </div>
  );
}
