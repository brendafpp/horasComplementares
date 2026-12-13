"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";
import { IconeAjuda, IconeLista, IconeLivro, IconeMais, IconePainel, IconePerfil } from "./ui/icones";
import { MarcaCompacta } from "./ui/marca";

const itens = [
  { href: "/painel", rotulo: "Painel", curto: "Painel", Icone: IconePainel },
  { href: "/atividades", rotulo: "Minhas atividades", curto: "Atividades", Icone: IconeLista },
  { href: "/regulamento", rotulo: "Regulamento", curto: "Regulamento", Icone: IconeLivro },
  { href: "/perfil", rotulo: "Meu perfil", curto: "Perfil", Icone: IconePerfil },
];

function ativo(caminho: string, href: string) {
  if (href === "/atividades") return caminho === "/atividades" || (caminho.startsWith("/atividades/") && !caminho.startsWith("/atividades/nova"));
  return caminho === href || caminho.startsWith(`${href}/`);
}

export function NavegacaoLateral({ curso }: { curso: string }) {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className="sticky top-0 hidden h-dvh w-62 shrink-0 flex-col gap-1.5 bg-grafite px-4 py-6 text-off-white lg:flex">
      <Link href="/painel" className="mb-5 rounded-md px-1.5 py-1" aria-label="Horas Complementares, ir para o painel">
        <MarcaCompacta sobreEscuro />
      </Link>
      <Link
        href="/atividades/nova"
        aria-current={caminho.startsWith("/atividades/nova") ? "page" : undefined}
        className="mb-4 flex min-h-[46px] items-center justify-center gap-2 rounded-md border-2 border-off-white bg-lima font-display font-bold text-grafite transition-colors hover:bg-lima-hover aria-[current=page]:outline-3 aria-[current=page]:outline-offset-3 aria-[current=page]:outline-lima"
      >
        <IconeMais tamanho={18} /> Nova atividade
      </Link>
      {[...itens.slice(0, 3), { href: "/como-usar", rotulo: "Como usar", curto: "Como usar", Icone: IconeAjuda }, itens[3]].map(({ href, rotulo, Icone }) => {
        const atual = ativo(caminho, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={atual ? "page" : undefined}
            className={cx(
              "flex min-h-[46px] items-center gap-3 rounded-md px-3 transition-colors",
              atual ? "bg-off-white font-bold text-grafite" : "text-off-white hover:bg-grafite-700",
            )}
          >
            <Icone /> {rotulo}
          </Link>
        );
      })}
      <div className="mt-auto flex flex-col gap-0.5 border-t-[1.5px] border-grafite-700 px-1.5 pt-3.5">
        <span className="text-[13px] text-lavanda">{curso}</span>
        <span className="font-display text-xs text-grafite-300">by Brenda Paiva</span>
      </div>
    </nav>
  );
}

export function NavegacaoInferior() {
  const caminho = usePathname();
  if (caminho.startsWith("/atividades/nova") || caminho.endsWith("/editar")) return null;
  const [painel, atividades, regulamento, perfil] = itens;
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end border-t-2 border-grafite bg-papel px-1.5 pt-2 pb-[max(14px,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ItemInferior item={painel} caminho={caminho} />
      <ItemInferior item={atividades} caminho={caminho} />
      <Link
        href="/atividades/nova"
        aria-label="Nova atividade"
        className="mx-auto flex size-[58px] -translate-y-6 items-center justify-center rounded-[14px] border-2 border-grafite bg-violeta-tinta text-white shadow-[3px_3px_0_var(--color-grafite)] transition-transform duration-[120ms] active:translate-x-0.5 active:-translate-y-[22px] active:shadow-none"
      >
        <IconeMais tamanho={26} />
      </Link>
      <ItemInferior item={regulamento} caminho={caminho} />
      <ItemInferior item={perfil} caminho={caminho} />
    </nav>
  );
}

function ItemInferior({ item, caminho }: { item: (typeof itens)[number]; caminho: string }) {
  const atual = ativo(caminho, item.href);
  const Icone = item.Icone;
  return (
    <Link
      href={item.href}
      aria-current={atual ? "page" : undefined}
      className={cx("flex min-h-12 flex-col items-center justify-center gap-0.5 text-[11px]", atual ? "font-bold text-grafite" : "text-grafite-700")}
    >
      <span className={cx("flex rounded-md px-2 py-0.5", atual && "border-2 border-grafite bg-lima")}>
        <Icone tamanho={21} />
      </span>
      {item.curto}
    </Link>
  );
}
