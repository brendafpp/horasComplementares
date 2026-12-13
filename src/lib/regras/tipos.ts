/**
 * Tipos do regulamento e do motor de cálculo.
 * Este módulo não depende de React nem de Supabase: roda igual no servidor, no navegador e nos testes.
 */

export type TipoRegra = "proporcional" | "por_unidade" | "por_periodo" | "por_semestre" | "fixa";

export type Selo = "estimativa" | "nde";

export type Modalidade = {
  valor: string;
  rotulo: string;
  /** false = a modalidade não conta nesta categoria (ex.: oficineiro no Summer Jobs). */
  conta: boolean;
  /** Código da categoria onde a modalidade deve ser registrada, quando não conta aqui. */
  redirecionaPara?: string;
};

export type Regra =
  | { tipo: "proporcional"; fator: number }
  | {
      tipo: "por_unidade";
      horasPorUnidade: number;
      unidade: string;
      unidadePlural: string;
      /** Quando true, o estudante estima as horas por unidade, até horasPorUnidade (ex.: concursos). */
      variavel?: boolean;
      modalidades?: Modalidade[];
    }
  | { tipo: "por_periodo"; mesesPorPeriodo: number; horasPorPeriodo: number }
  /** Cada semestre letivo marcado (ex.: 2025.1) vale um período. */
  | { tipo: "por_semestre"; horasPorSemestre: number }
  | { tipo: "fixa"; horas: number };

export type Categoria = {
  codigo: string;
  nome: string;
  nomeCurto: string;
  limiteHoras: number;
  regra: Regra;
  comprovacao: string;
  observacoes: string;
  selos: Selo[];
  ordem: number;
};

export type TipoGraduacao = "bacharelado" | "tecnologo";

export type Curso = {
  codigo: string;
  nome: string;
  tipoGraduacao: TipoGraduacao;
  cargaExigidaHoras: number;
};

export type Regulamento = {
  codigo: string;
  nome: string;
  fonte: string;
  categorias: Categoria[];
  cursos: Curso[];
};

/** O que o estudante informa. Cada tipo de regra usa só parte dos campos. */
export type EntradaAtividade = {
  horasRealizadas?: number | null;
  quantidade?: number | null;
  horasEstimadasPorUnidade?: number | null;
  /** Datas ISO (AAAA-MM-DD). */
  dataInicio?: string | null;
  dataFim?: string | null;
  modalidade?: string | null;
  /** Semestres letivos no formato AAAA.1 / AAAA.2. */
  semestres?: string[] | null;
};

export type Conversao = {
  valida: boolean;
  /** Mensagem para o estudante quando a entrada não permite calcular. */
  erro?: string;
  horasConvertidas: number;
  /** Como mostrar o que foi realizado: "10h", "2 artigos", "8 meses". */
  realizado: { valor: string; rotulo: string };
  passos: string[];
};

export type AtividadeParaCalculo = EntradaAtividade & {
  id: string;
  categoria: string;
  status: "ativa" | "inativa";
  /** Ordem de registro: as registradas antes ocupam o limite primeiro. */
  criadaEm: string;
};

export type ResultadoAtividade = {
  id: string;
  categoria: string;
  horasConvertidas: number;
  horasContabilizadas: number;
  /** Horas que ficaram de fora pelo limite da categoria (ou por ser inativa). */
  horasDescartadas: number;
  passos: string[];
  valida: boolean;
};

export type ResumoCategoria = {
  codigo: string;
  horas: number;
  limite: number;
  livres: number;
  percentual: number;
  situacao: "normal" | "perto" | "completa";
  atividadesAtivas: number;
};

export type Resumo = {
  totalContabilizado: number;
  cargaExigida: number;
  /** Total limitado à carga exigida. */
  totalValido: number;
  restante: number;
  acimaDoExigido: number;
  percentual: number;
  porCategoria: Record<string, ResumoCategoria>;
  porAtividade: Record<string, ResultadoAtividade>;
};

/** A partir de quanto do limite a categoria é sinalizada como "perto do limite". */
export const LIMIAR_PERTO_DO_LIMITE = 0.8;
