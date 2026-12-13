/** Semestres letivos no formato "AAAA.1" (jan–jun) e "AAAA.2" (jul–dez). */

export const PRIMEIRO_ANO_SEMESTRES = 2023;

export function semestreValido(s: string): boolean {
  return /^\d{4}\.[12]$/.test(s);
}

/** Semestre em que uma data ISO cai. "2026-12-13" → "2026.2". */
export function semestreDaData(iso: string): string {
  const [a, m] = iso.split("-").map(Number);
  return `${a}.${m <= 6 ? 1 : 2}`;
}

/** Todos os semestres de 2023.1 até o semestre de `hojeIso`, do mais recente para o mais antigo. */
export function listarSemestres(hojeIso: string, desde = PRIMEIRO_ANO_SEMESTRES): string[] {
  const atual = semestreDaData(hojeIso);
  const lista: string[] = [];
  for (let ano = desde; ano <= Number(atual.slice(0, 4)); ano++) {
    for (const p of [1, 2]) {
      const s = `${ano}.${p}`;
      if (s <= atual) lista.push(s);
    }
  }
  return lista.reverse();
}

/** Primeiro e último dia cobertos pelos semestres marcados. */
export function periodoDosSemestres(semestres: string[]): { inicio: string; fim: string } | null {
  const ordenados = [...semestres].filter(semestreValido).sort();
  if (!ordenados.length) return null;
  const [a1, p1] = ordenados[0].split(".");
  const [a2, p2] = ordenados[ordenados.length - 1].split(".");
  return { inicio: `${a1}-${p1 === "1" ? "01-01" : "07-01"}`, fim: `${a2}-${p2 === "1" ? "06-30" : "12-31"}` };
}
