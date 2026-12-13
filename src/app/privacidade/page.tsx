import type { Metadata } from "next";
import Link from "next/link";
import { MarcaCompacta } from "@/components/ui/marca";

export const metadata: Metadata = { title: "Privacidade" };

const secoes = [
  {
    titulo: "O que guardamos",
    itens: [
      "Seu nome, e-mail, curso e previsão de formatura, informados no cadastro.",
      "As atividades que você registra: nome, categoria, datas, horas e observações.",
      "Os certificados e comprovantes que você envia (PDF, JPG ou PNG).",
    ],
  },
  {
    titulo: "Para que usamos",
    itens: [
      "Só para mostrar a você suas atividades, calcular as horas pelo regulamento e guardar seus comprovantes.",
      "Não vendemos, não compartilhamos e não usamos seus dados para publicidade.",
    ],
  },
  {
    titulo: "Quem consegue ver",
    itens: [
      "Só você. O banco de dados tem regras que impedem uma conta de ler os registros de outra.",
      "Os certificados ficam em um armazenamento privado e só abrem por um link temporário, que expira em poucos minutos.",
      "O sistema não tem vínculo com a sua faculdade: nada é enviado à instituição.",
    ],
  },
  {
    titulo: "Onde ficam",
    itens: ["Os dados e arquivos ficam no Supabase, serviço de banco de dados e armazenamento usado pelo sistema. O site é hospedado na Vercel."],
  },
  {
    titulo: "Seus direitos",
    itens: [
      "Você pode corrigir seus dados a qualquer momento em Meu perfil e editar ou excluir cada atividade.",
      "Você pode excluir sua conta em Meu perfil → Privacidade e dados. Isso apaga perfil, atividades e certificados de forma definitiva.",
    ],
  },
];

export default function PaginaPrivacidade() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-5 py-10">
      <Link href="/" aria-label="Horas Complementares, ir para o início" className="self-start">
        <MarcaCompacta comAutora />
      </Link>
      <div>
        <h1 className="text-[32px] font-bold tracking-tight lg:text-[40px]">Privacidade</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-grafite-700">Como o Horas Complementares trata os seus dados, em poucas palavras.</p>
      </div>
      {secoes.map((s) => (
        <section key={s.titulo} className="flex flex-col gap-2.5 border-t-2 border-grafite pt-5">
          <h2 className="text-[22px] font-bold">{s.titulo}</h2>
          <ul className="flex flex-col gap-2">
            {s.itens.map((i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-grafite-700">
                <span className="mt-2 size-2.5 shrink-0 rounded-[2px] border-[1.5px] border-grafite bg-violeta" aria-hidden="true" />
                {i}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="border-t-2 border-grafite pt-5 text-[13px] text-grafite-500">Atualizado em 13 de dezembro de 2026.</p>
    </main>
  );
}
