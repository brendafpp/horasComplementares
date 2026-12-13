import type { Atividade } from "./dados";

/** Versão enxuta da atividade para mandar ao navegador (prévia do cálculo): sem certificado nem observações. */
export function paraPrevia(atividades: Atividade[]) {
  return atividades.map((a) => ({
    id: a.id,
    nome: a.nome,
    categoria: a.categoria,
    status: a.status,
    criadaEm: a.criadaEm,
    dataInicio: a.dataInicio,
    dataFim: a.dataFim,
    horasRealizadas: a.horasRealizadas,
    quantidade: a.quantidade,
    horasEstimadasPorUnidade: a.horasEstimadasPorUnidade,
    modalidade: a.modalidade,
    semestres: a.semestres,
  }));
}
