import { Assinatura } from "@/components/ui/marca";

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="flex flex-col justify-between gap-8 border-b-[3px] border-grafite bg-lima px-6 py-8 lg:w-[44%] lg:border-r-[3px] lg:border-b-0 lg:px-14 lg:py-14">
        <div className="hidden lg:block">
          <Assinatura escala={1.25} />
        </div>
        <div className="lg:hidden">
          <Assinatura escala={0.62} />
        </div>
        <p className="hidden max-w-md font-display text-4xl leading-[1.05] font-bold lg:block">Suas horas, todas num lugar só.</p>
      </aside>
      <main className="flex flex-1 items-center justify-center bg-papel px-5 py-8 lg:px-12 lg:py-6">
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}

