import type { Metadata } from "next";
import Link from "next/link";
import { BotaoLink } from "@/components/ui/botao";
import { IconeCheck, IconeClipe, IconeMais, IconePausa } from "@/components/ui/icones";
import { Etiqueta } from "@/components/ui/indicadores";
import { LogoO } from "@/components/ui/marca";

export const metadata: Metadata = { title: "Como usar" };

export default function PaginaComoUsar() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <h1 className="text-[28px] font-bold tracking-tight lg:text-[40px]">Como usar</h1>
        <p className="max-w-2xl text-[17px] leading-relaxed text-grafite-700">
          Você registra o que fez, o sistema faz a conta pelo regulamento e guarda o comprovante. Em quatro passos:
        </p>
        <Etiqueta tipo="exemplo" className="self-start">
          Os números desta página são exemplos
        </Etiqueta>
      </div>

      <ol className="grid gap-5 md:grid-cols-2">
        <Passo n={1} titulo="Escolha a categoria" texto="Cada atividade entra em uma das categorias do regulamento. A lista já mostra quantas horas ainda cabem em cada uma.">
          <div className="flex flex-col gap-1.5 rounded-md border-2 border-grafite bg-white p-2 text-sm">
            <div className="flex items-center justify-between rounded-sm bg-lavanda-claro px-3 py-2 font-bold">
              <span className="flex items-center gap-2">
                <IconeCheck tamanho={14} className="text-violeta-tinta" /> Cursos externos
              </span>
              <span className="rounded-sm border-[1.5px] border-grafite bg-alerta-claro px-1.5 text-xs font-normal text-alerta-texto">3h livres</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <span>Monitoria</span>
              <span className="rounded-sm bg-grafite px-1.5 text-xs text-lima">completa</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <span>Organização de eventos</span>
              <span className="text-xs text-grafite-500">20h livres</span>
            </div>
          </div>
        </Passo>

        <Passo n={2} titulo="Informe o que você fez e veja quanto conta" texto="Digite as horas do certificado (ou a quantidade, ou o período, conforme a categoria). O cálculo aparece na hora, com a explicação.">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-md border-[3px] border-grafite bg-white p-4 shadow-dura-md">
            <div>
              <p className="text-xs text-grafite-500">Você realizou</p>
              <p className="font-display text-3xl leading-none font-bold text-grafite-500">13h</p>
              <p className="text-xs text-grafite-500">de evento</p>
            </div>
            <span className="font-display text-xl font-bold" aria-hidden="true">
              →
            </span>
            <div>
              <p className="text-xs text-grafite-500">Contam como</p>
              <p className="font-display text-4xl leading-none font-bold text-violeta-tinta">6,5h</p>
              <p className="text-xs text-grafite-500">complementares</p>
            </div>
            <p className="col-span-3 border-t-[1.5px] border-dashed border-lavanda pt-2 text-xs text-grafite-700">Palestras do CESAR: cada 1h de evento conta 30 min.</p>
          </div>
        </Passo>

        <Passo n={3} titulo="Anexe o certificado" texto="PDF, JPG ou PNG de até 10 MB. Ele fica guardado junto da atividade, e você pode ver, baixar ou trocar quando quiser. Se não tiver agora, anexe depois.">
          <div className="flex items-center gap-3 rounded-md border-2 border-dashed border-violeta-tinta bg-lavanda-claro p-4">
            <span className="flex size-10 items-center justify-center rounded-md border-2 border-grafite bg-lima">
              <IconeClipe tamanho={18} />
            </span>
            <div className="text-sm">
              <p className="font-bold">certificado-semana-tec.pdf</p>
              <p className="text-grafite-500">guardado na atividade</p>
            </div>
          </div>
        </Passo>

        <Passo n={4} titulo="Acompanhe no Painel" texto="O Painel soma tudo, mostra quanto falta para a carga do seu curso e avisa quando uma categoria está perto do limite.">
          <div className="flex items-center gap-4 rounded-md border-2 border-grafite bg-white p-4">
            <LogoO tamanho={56} progresso={0.73} />
            <div className="flex-1">
              <p className="font-display text-3xl leading-none font-bold">
                87,5h <span className="text-base font-medium text-grafite-500">de 120h</span>
              </p>
              <div className="mt-2 grid h-4 grid-cols-12 gap-0.5 rounded-sm border-2 border-grafite p-0.5" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className={i < 8 ? "rounded-[1px] bg-violeta" : i === 8 ? "rounded-[1px] bg-lima" : "rounded-[1px] bg-areia"} />
                ))}
              </div>
            </div>
          </div>
        </Passo>
      </ol>

      <section aria-labelledby="t-regras" className="flex flex-col gap-4">
        <h2 id="t-regras" className="text-[26px] font-bold">
          Três regras para entender as contas
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Regra titulo="Cada categoria tem um limite" destaque="20h">
            Se uma categoria aceita 20h e você já tem 18h, a próxima atividade conta só 2h, mesmo que tenha mais. As que foram registradas antes ocupam o limite primeiro.
          </Regra>
          <Regra titulo="Nem tudo conta hora a hora" destaque="25h / artigo">
            Algumas categorias valem por item (um artigo, uma monitoria) ou por período de 6 meses completos. O formulário pede o dado certo para cada uma.
          </Regra>
          <Regra titulo="É uma estimativa" destaque="≈">
            O sistema aplica o regulamento, mas quem valida as horas é a instituição. Confira sempre a comprovação exigida em cada categoria.
          </Regra>
        </div>
      </section>

      <section aria-labelledby="t-limite" className="grid items-start gap-6 rounded-lg border-2 border-grafite bg-papel p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <h2 id="t-limite" className="text-[22px] font-bold">
            E quando passa do limite?
          </h2>
          <p className="text-[15px] leading-relaxed text-grafite-700">Ao salvar uma atividade que estoura a categoria, o sistema pergunta o que você prefere:</p>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li className="flex gap-2.5">
              <span className="mt-1 size-3 shrink-0 rounded-[3px] border-2 border-grafite bg-violeta" aria-hidden="true" />
              <span>
                <b>Manter assim:</b> a nova conta só o que sobrou, e as outras não mudam.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1 size-3 shrink-0 rounded-[3px] border-2 border-grafite bg-lima" aria-hidden="true" />
              <span>
                <b>Inativar outras:</b> você escolhe quais deixam de contar para abrir espaço.
              </span>
            </li>
          </ul>
        </div>
        <div className="flex flex-col gap-3 rounded-md border-2 border-grafite bg-white p-4">
          <p className="flex items-center gap-2 font-display font-bold">
            <IconePausa tamanho={18} /> Inativar não é excluir
          </p>
          <p className="text-sm leading-relaxed text-grafite-700">
            A atividade inativa continua guardada com o certificado, só não entra na soma. Dá para reativar a qualquer momento em Minhas atividades. Excluir apaga de vez, e o sistema sempre pede confirmação.
          </p>
          <div className="flex flex-wrap gap-2">
            <Etiqueta tipo="inativa">inativa</Etiqueta>
            <Etiqueta tipo="sem-comprovante">sem comprovante</Etiqueta>
            <Etiqueta tipo="alerta">perto do limite</Etiqueta>
            <Etiqueta tipo="completa">completa</Etiqueta>
          </div>
        </div>
      </section>

      <section aria-labelledby="t-duvidas" className="flex flex-col gap-3">
        <h2 id="t-duvidas" className="text-[26px] font-bold">
          Dúvidas rápidas
        </h2>
        <div className="flex flex-col gap-2">
          <Duvida pergunta="Não sei em qual categoria minha atividade entra.">
            Abra o <Link href="/regulamento" className="font-bold text-violeta-tinta underline underline-offset-4">Regulamento</Link>: cada categoria mostra o que é aceito, a comprovação exigida e as observações. Na dúvida, a coordenação do curso decide.
          </Duvida>
          <Duvida pergunta="Errei as horas ou a categoria. E agora?">Abra a atividade em Minhas atividades e toque em Editar. O cálculo de todas as atividades é refeito na hora.</Duvida>
          <Duvida pergunta="Uma atividade ainda está em andamento (estágio, iniciação científica).">
            Cadastre com a data de hoje como fim e edite depois. Só contam períodos completos de 6 meses.
          </Duvida>
          <Duvida pergunta="Mudei de curso.">Troque em Meu perfil. A carga exigida muda, e suas atividades continuam iguais.</Duvida>
          <Duvida pergunta="Meus certificados estão seguros?">Sim: ficam num armazenamento privado e só você consegue abrir, por um link que expira em minutos.</Duvida>
        </div>
      </section>

      <div className="flex flex-col items-start gap-4 rounded-lg border-[3px] border-grafite bg-lima p-6 shadow-dura-lg sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-2xl font-bold">Bora registrar a primeira?</p>
        <BotaoLink href="/atividades/nova" variante="primario">
          <IconeMais tamanho={18} /> Adicionar atividade
        </BotaoLink>
      </div>
    </div>
  );
}

function Passo({ n, titulo, texto, children }: { n: number; titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col gap-4 rounded-lg border-2 border-grafite bg-papel p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md border-2 border-grafite bg-violeta-tinta font-display text-lg font-bold text-white shadow-dura-sm">{n}</span>
        <div>
          <h2 className="text-xl font-bold">{titulo}</h2>
          <p className="mt-1 text-[15px] leading-relaxed text-grafite-700">{texto}</p>
        </div>
      </div>
      <div aria-hidden="true">{children}</div>
    </li>
  );
}

function Regra({ titulo, destaque, children }: { titulo: string; destaque: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border-2 border-grafite bg-papel p-5">
      <p className="font-display text-3xl font-bold text-violeta-tinta" aria-hidden="true">
        {destaque}
      </p>
      <h3 className="text-lg font-bold">{titulo}</h3>
      <p className="text-sm leading-relaxed text-grafite-700">{children}</p>
    </div>
  );
}

function Duvida({ pergunta, children }: { pergunta: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-lg border-2 border-grafite bg-papel open:shadow-dura-sm">
      <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-display font-bold">
        {pergunta}
        <span className="transition-transform group-open:rotate-45" aria-hidden="true">
          <IconeMais tamanho={18} />
        </span>
      </summary>
      <p className="border-t-2 border-grafite px-4 py-3 text-[15px] leading-relaxed text-grafite-700">{children}</p>
    </details>
  );
}
