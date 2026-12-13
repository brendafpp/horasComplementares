import { formatarHoras as h, pluralizar } from "./formato";
import { semestreValido } from "./semestres";
import {
  LIMIAR_PERTO_DO_LIMITE,
  type AtividadeParaCalculo,
  type Categoria,
  type Conversao,
  type EntradaAtividade,
  type Resumo,
  type ResultadoAtividade,
  type ResumoCategoria,
} from "./tipos";

/**
 * Meses completos entre duas datas ISO, contando o dia final.
 * 01/03 → 31/08 = 6 meses; 15/03 → 14/09 = 6 meses; 01/03 → 30/08 = 5 meses.
 */
export function mesesCompletos(inicio: string, fim: string): number {
  const [y1, m1, d1] = inicio.split("-").map(Number);
  const [fy, fm, fd] = fim.split("-").map(Number);
  const fimMaisUm = new Date(Date.UTC(fy, fm - 1, fd + 1));
  const y2 = fimMaisUm.getUTCFullYear();
  const m2 = fimMaisUm.getUTCMonth() + 1;
  const d2 = fimMaisUm.getUTCDate();
  const meses = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  return Math.max(0, meses);
}

function invalida(erro: string, realizado: Conversao["realizado"]): Conversao {
  return { valida: false, erro, horasConvertidas: 0, realizado, passos: [] };
}

/** Passo 1 do pipeline: converte o que o estudante informou em horas complementares, sem limites. */
export function converter(categoria: Categoria, entrada: EntradaAtividade): Conversao {
  const regra = categoria.regra;

  switch (regra.tipo) {
    case "proporcional": {
      const horas = entrada.horasRealizadas ?? 0;
      const realizado = { valor: h(horas), rotulo: regra.fator === 1 ? "realizadas" : "de evento" };
      if (!(horas > 0)) return invalida("Informe as horas que constam no certificado, com valor maior que zero.", realizado);
      const convertidas = horas * regra.fator;
      const passo =
        regra.fator === 1
          ? `Proporção direta: cada 1h realizada conta 1h → ${h(horas)} = ${h(convertidas)}.`
          : `Conversão da categoria: cada 1h de evento conta ${regra.fator === 0.5 ? "30 min" : h(regra.fator)} → ${h(horas)} × ${String(regra.fator).replace(".", ",")} = ${h(convertidas)}.`;
      return { valida: true, horasConvertidas: convertidas, realizado, passos: [passo] };
    }

    case "por_unidade": {
      const qtd = Math.floor(entrada.quantidade ?? 0);
      const realizado = { valor: String(qtd), rotulo: qtd === 1 ? regra.unidade : regra.unidadePlural };
      if (!(qtd >= 1)) return invalida(`Informe a quantidade de ${regra.unidadePlural}.`, realizado);

      if (regra.modalidades) {
        const modalidade = regra.modalidades.find((m) => m.valor === entrada.modalidade);
        if (!modalidade) return invalida("Escolha a modalidade de participação.", realizado);
        if (!modalidade.conta) {
          return {
            valida: true,
            horasConvertidas: 0,
            realizado,
            passos: [`A modalidade “${modalidade.rotulo}” não conta nesta categoria pelo regulamento. Registre como Organização de ações ou eventos.`],
          };
        }
      }

      let porUnidade = regra.horasPorUnidade;
      if (regra.variavel) {
        const estimada = entrada.horasEstimadasPorUnidade ?? 0;
        if (!(estimada > 0)) return invalida("Informe quantas horas você espera receber por participação.", realizado);
        porUnidade = Math.min(estimada, regra.horasPorUnidade);
      }
      const convertidas = qtd * porUnidade;
      const passo = regra.variavel
        ? `Estimativa: ${pluralizar(qtd, regra.unidade, regra.unidadePlural)} × ${h(porUnidade)} (máximo de ${h(regra.horasPorUnidade)} cada) = ${h(convertidas)}. O valor final depende da avaliação do coordenador.`
        : `Valor por unidade: ${pluralizar(qtd, regra.unidade, regra.unidadePlural)} × ${h(regra.horasPorUnidade)} = ${h(convertidas)}.`;
      return { valida: true, horasConvertidas: convertidas, realizado, passos: [passo] };
    }

    case "por_periodo": {
      if (!entrada.dataInicio || !entrada.dataFim) {
        return invalida("Informe o início e o fim do período.", { valor: "—", rotulo: "de participação" });
      }
      if (entrada.dataFim < entrada.dataInicio) {
        return invalida("A data de fim precisa ser depois do início.", { valor: "—", rotulo: "de participação" });
      }
      const meses = mesesCompletos(entrada.dataInicio, entrada.dataFim);
      const periodos = Math.floor(meses / regra.mesesPorPeriodo);
      const convertidas = periodos * regra.horasPorPeriodo;
      const realizado = { valor: pluralizar(meses, "mês", "meses"), rotulo: "de participação" };
      const passo =
        periodos === 0
          ? `Menos de ${regra.mesesPorPeriodo} meses completos: o mínimo da categoria ainda não foi atingido, então conta 0h.`
          : `Períodos completos: ${pluralizar(meses, "mês", "meses")} = ${pluralizar(periodos, "período", "períodos")} de ${regra.mesesPorPeriodo} meses × ${h(regra.horasPorPeriodo)} = ${h(convertidas)}.`;
      return { valida: true, horasConvertidas: convertidas, realizado, passos: [passo] };
    }

    case "por_semestre": {
      const lista = [...new Set((entrada.semestres ?? []).filter(semestreValido))].sort();
      // Registros antigos (de antes da escolha por semestre) guardaram só a quantidade.
      if (lista.length === 0 && (entrada.quantidade ?? 0) > 0) {
        const q = Math.floor(entrada.quantidade!);
        const convertidas = q * regra.horasPorSemestre;
        return {
          valida: true,
          horasConvertidas: convertidas,
          realizado: { valor: String(q), rotulo: q === 1 ? "semestre" : "semestres" },
          passos: [`${pluralizar(q, "semestre", "semestres")} × ${h(regra.horasPorSemestre)} = ${h(convertidas)}. Edite a atividade para marcar quais semestres foram.`],
        };
      }
      const n = lista.length;
      const realizado = { valor: String(n), rotulo: n === 1 ? "semestre" : "semestres" };
      if (n === 0) return invalida("Marque pelo menos um semestre de atuação.", realizado);
      const convertidas = n * regra.horasPorSemestre;
      return {
        valida: true,
        horasConvertidas: convertidas,
        realizado,
        passos: [`Semestres de atuação: ${lista.join(", ")} = ${pluralizar(n, "semestre", "semestres")} × ${h(regra.horasPorSemestre)} = ${h(convertidas)}.`],
      };
    }

    case "fixa":
      return {
        valida: true,
        horasConvertidas: regra.horas,
        realizado: { valor: "1", rotulo: "registro" },
        passos: [`Valor fixo: vale ${h(regra.horas)}, uma única vez.`],
      };
  }
}

function situacao(horas: number, limite: number): ResumoCategoria["situacao"] {
  if (horas >= limite) return "completa";
  if (horas >= limite * LIMIAR_PERTO_DO_LIMITE) return "perto";
  return "normal";
}

/**
 * Pipeline completo: converte cada atividade, ignora as inativas, aplica o limite de cada categoria
 * (as registradas antes ocupam o limite primeiro) e soma o total do curso.
 *
 * A ordem por data de registro garante que "Manter assim" não altere as atividades já existentes:
 * uma atividade nova só usa o que sobrou no limite.
 */
export function calcular(
  categorias: Categoria[],
  atividades: AtividadeParaCalculo[],
  cargaExigida: number,
): Resumo {
  const porCodigo = new Map(categorias.map((c) => [c.codigo, c]));
  const usado = new Map<string, number>();
  const fixasJaContadas = new Set<string>();
  const porAtividade: Record<string, ResultadoAtividade> = {};

  const ordenadas = [...atividades].sort((a, b) =>
    a.criadaEm === b.criadaEm ? a.id.localeCompare(b.id) : a.criadaEm < b.criadaEm ? -1 : 1,
  );

  for (const atividade of ordenadas) {
    const categoria = porCodigo.get(atividade.categoria);
    if (!categoria) {
      porAtividade[atividade.id] = {
        id: atividade.id,
        categoria: atividade.categoria,
        horasConvertidas: 0,
        horasContabilizadas: 0,
        horasDescartadas: 0,
        passos: ["Categoria não encontrada no regulamento atual."],
        valida: false,
      };
      continue;
    }

    const conversao = converter(categoria, atividade);
    const passos = [...conversao.passos];

    if (atividade.status === "inativa") {
      passos.push("Atividade inativa: fica guardada, mas não entra em nenhuma soma.");
      porAtividade[atividade.id] = {
        id: atividade.id,
        categoria: categoria.codigo,
        horasConvertidas: conversao.horasConvertidas,
        horasContabilizadas: 0,
        horasDescartadas: conversao.horasConvertidas,
        passos,
        valida: conversao.valida,
      };
      continue;
    }

    let convertidas = conversao.horasConvertidas;
    if (categoria.regra.tipo === "fixa") {
      if (fixasJaContadas.has(categoria.codigo)) {
        convertidas = 0;
        passos.splice(0, passos.length, "Esta categoria conta uma vez só, e outra atividade ativa já ocupa esse registro.");
      }
      fixasJaContadas.add(categoria.codigo);
    }

    const jaUsado = usado.get(categoria.codigo) ?? 0;
    const livre = Math.max(0, categoria.limiteHoras - jaUsado);
    const contabilizadas = Math.min(convertidas, livre);

    if (convertidas > 0) {
      passos.push(
        `Limite da categoria: ${h(categoria.limiteHoras)}. Antes desta atividade havia ${h(jaUsado)}, então cabiam ${h(livre)}. ` +
          (convertidas > livre ? `Das ${h(convertidas)}, só ${h(contabilizadas)} entram.` : `As ${h(convertidas)} entram inteiras.`),
      );
    }

    usado.set(categoria.codigo, jaUsado + contabilizadas);
    porAtividade[atividade.id] = {
      id: atividade.id,
      categoria: categoria.codigo,
      horasConvertidas: convertidas,
      horasContabilizadas: contabilizadas,
      horasDescartadas: convertidas - contabilizadas,
      passos,
      valida: conversao.valida,
    };
  }

  const porCategoria: Record<string, ResumoCategoria> = {};
  for (const categoria of categorias) {
    const horas = usado.get(categoria.codigo) ?? 0;
    porCategoria[categoria.codigo] = {
      codigo: categoria.codigo,
      horas,
      limite: categoria.limiteHoras,
      livres: Math.max(0, categoria.limiteHoras - horas),
      percentual: categoria.limiteHoras > 0 ? Math.min(1, horas / categoria.limiteHoras) : 0,
      situacao: situacao(horas, categoria.limiteHoras),
      atividadesAtivas: atividades.filter((a) => a.categoria === categoria.codigo && a.status === "ativa").length,
    };
  }

  const totalContabilizado = [...usado.values()].reduce((a, b) => a + b, 0);
  const totalValido = Math.min(totalContabilizado, cargaExigida);

  return {
    totalContabilizado,
    cargaExigida,
    totalValido,
    restante: Math.max(0, cargaExigida - totalContabilizado),
    acimaDoExigido: Math.max(0, totalContabilizado - cargaExigida),
    percentual: cargaExigida > 0 ? Math.min(1, totalContabilizado / cargaExigida) : 0,
    porCategoria,
    porAtividade,
  };
}

/**
 * Prévia para a tela de cadastro: calcula como ficaria uma atividade nova (ou editada) somada às existentes.
 * `inativar` simula a escolha do estudante no modal de limite ultrapassado.
 */
export function simular(params: {
  categorias: Categoria[];
  atividades: AtividadeParaCalculo[];
  cargaExigida: number;
  nova: AtividadeParaCalculo;
  inativar?: string[];
}) {
  const { categorias, cargaExigida, nova, inativar = [] } = params;
  const base = params.atividades.filter((a) => a.id !== nova.id);
  const antes = calcular(categorias, base, cargaExigida);
  const comInativacao = base.map((a) => (inativar.includes(a.id) ? { ...a, status: "inativa" as const } : a));
  const depois = calcular(categorias, [...comInativacao, nova], cargaExigida);
  const resultado = depois.porAtividade[nova.id];
  const categoria = categorias.find((c) => c.codigo === nova.categoria);
  const conversao = categoria ? converter(categoria, nova) : null;

  return {
    conversao,
    resultado,
    antes,
    depois,
    /** Total do curso depois de salvar. */
    restanteDepois: depois.restante,
    passouDoLimite: !!resultado && resultado.horasDescartadas > 0,
  };
}
