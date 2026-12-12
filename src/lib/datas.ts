const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2026-11-28" → "28 nov 2026". Lê a data como texto para não sofrer com fuso horário. */
export function formatarData(iso: string): string {
  const [a, m, d] = iso.split("-").map(Number);
  if (!a || !m || !d) return "";
  return `${d} ${MESES[m - 1]} ${a}`;
}

export function formatarPeriodo(inicio: string, fim?: string | null): string {
  if (!fim || fim === inicio) return formatarData(inicio);
  return `${formatarData(inicio)} a ${formatarData(fim)}`;
}

export function diaEMes(iso: string): { dia: string; mes: string } {
  const [, m, d] = iso.split("-").map(Number);
  return { dia: String(d).padStart(2, "0"), mes: MESES[(m || 1) - 1] };
}

/** Data de hoje no fuso local do servidor/navegador, no formato AAAA-MM-DD. */
export function hojeISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
