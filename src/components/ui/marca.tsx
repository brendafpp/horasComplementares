import { cx } from "@/lib/cx";

/** O “o” da marca: um mostrador cuja pizza violeta mostra o progresso. */
export function LogoO({
  tamanho = 32,
  progresso = 0.7,
  sobreEscuro = false,
  animado = false,
  className,
  rotulo,
}: {
  tamanho?: number;
  progresso?: number;
  sobreEscuro?: boolean;
  animado?: boolean;
  className?: string;
  rotulo?: string;
}) {
  const traco = sobreEscuro ? "#F4F0E8" : "#20202B";
  const arco = Math.max(0, Math.min(1, progresso)) * 113.1;
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 120 120"
      className={cx("shrink-0", className)}
      role={rotulo ? "img" : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
    >
      <circle cx="60" cy="60" r="44" fill="#F4F0E8" stroke={traco} strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r="18"
        fill="none"
        stroke="#7770D8"
        strokeWidth="36"
        strokeDasharray={`${arco} 200`}
        transform="rotate(-90 60 60)"
        className={animado ? "animate-pizza" : undefined}
      />
      <rect x="56" y="10" width="8" height="18" fill="#D6E65B" stroke={traco} strokeWidth="3" />
    </svg>
  );
}

/** Assinatura principal: “horas / complementares / by Brenda Paiva”. */
export function Assinatura({ escala = 1, sobreEscuro = false, comAutora = true }: { escala?: number; sobreEscuro?: boolean; comAutora?: boolean }) {
  const base = 72 * escala;
  return (
    <div className={cx("flex flex-col", sobreEscuro ? "text-off-white" : "text-grafite")} aria-label="Horas Complementares, by Brenda Paiva" role="img">
      <div className="flex items-center font-display font-bold" style={{ fontSize: base, lineHeight: 0.95, letterSpacing: -0.045 * base }} aria-hidden="true">
        h
        <span style={{ margin: `${base * 0.1}px ${base * 0.02}px 0` }} className="inline-flex">
          <LogoO tamanho={base * 0.78} sobreEscuro={sobreEscuro} />
        </span>
        ras
      </div>
      <div className="font-display font-medium" style={{ fontSize: base * 0.32, letterSpacing: 0.5 }} aria-hidden="true">
        complementares
      </div>
      {comAutora && (
        <div className="mt-2 flex items-center gap-2" aria-hidden="true">
          <span className="h-[3px] w-6 border border-grafite bg-lima" />
          <span className={cx("font-display", sobreEscuro ? "text-lavanda" : "text-grafite-700")} style={{ fontSize: Math.max(13, base * 0.15) }}>
            by Brenda Paiva
          </span>
        </div>
      )}
    </div>
  );
}

/** Versão compacta: ícone + nome. Para cabeçalhos e espaços pequenos. */
export function MarcaCompacta({ sobreEscuro = false, comAutora = false }: { sobreEscuro?: boolean; comAutora?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoO tamanho={32} sobreEscuro={sobreEscuro} />
      <span className="flex flex-col">
        <span className="font-display text-[15px] font-bold leading-[1.1]">
          Horas
          <br />
          Complementares
        </span>
        {comAutora && <span className={cx("font-display text-xs", sobreEscuro ? "text-grafite-300" : "text-grafite-500")}>by Brenda Paiva</span>}
      </span>
    </span>
  );
}
