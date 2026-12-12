/** Formata horas no padrão do produto: vírgula decimal e "h" colado. 12.5 → "12,5h". */
export function formatarHoras(horas: number): string {
  const arredondado = Math.round(horas * 10) / 10;
  return `${arredondado.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}h`;
}

/** Converte texto digitado ("1,5", "2.5", " 3 ") em número; devolve null se não for número. */
export function lerNumero(valor: unknown): number | null {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : null;
  if (typeof valor !== "string") return null;
  const limpo = valor.trim().replace(",", ".");
  if (limpo === "") return null;
  const n = Number(limpo);
  return Number.isFinite(n) ? n : null;
}

/** Plural simples: 1 artigo, 2 artigos. */
export function pluralizar(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}
