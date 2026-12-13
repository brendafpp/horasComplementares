import { describe, expect, it } from "vitest";
import { calcular, converter, mesesCompletos, simular } from "./calcular";
import { formatarHoras, lerNumero } from "./formato";
import { listarSemestres, periodoDosSemestres } from "./semestres";
import { REGULAMENTO_2027_1 } from "./regulamento-2027-1";
import type { AtividadeParaCalculo } from "./tipos";

const cats = REGULAMENTO_2027_1.categorias;
const cat = (codigo: string) => {
  const c = cats.find((x) => x.codigo === codigo);
  if (!c) throw new Error(`categoria ${codigo} não existe`);
  return c;
};

let seq = 0;
const atv = (categoria: string, dados: Partial<AtividadeParaCalculo> = {}): AtividadeParaCalculo => {
  seq += 1;
  return {
    id: `a${String(seq).padStart(3, "0")}`,
    categoria,
    status: "ativa",
    criadaEm: `2026-01-01T00:00:${String(seq % 60).padStart(2, "0")}.${String(seq).padStart(3, "0")}Z`,
    ...dados,
  };
};

describe("regulamento 2027.1", () => {
  it("tem 24 categorias com códigos únicos", () => {
    expect(cats).toHaveLength(24);
    expect(new Set(cats.map((c) => c.codigo)).size).toBe(24);
  });

  it("tem 8 cursos: bacharelados com 120h e tecnológicos com 90h", () => {
    const cursos = REGULAMENTO_2027_1.cursos;
    expect(cursos).toHaveLength(8);
    for (const c of cursos) expect(c.cargaExigidaHoras).toBe(c.tipoGraduacao === "bacharelado" ? 120 : 90);
  });
});

describe("formato", () => {
  it("usa vírgula decimal", () => {
    expect(formatarHoras(12.5)).toBe("12,5h");
    expect(formatarHoras(30)).toBe("30h");
  });
  it("lê números digitados com vírgula", () => {
    expect(lerNumero("1,5")).toBe(1.5);
    expect(lerNumero("")).toBeNull();
    expect(lerNumero("abc")).toBeNull();
  });
});

describe("converter", () => {
  it("proporcional 1:1", () => {
    expect(converter(cat("cursos-externos"), { horasRealizadas: 8 }).horasConvertidas).toBe(8);
  });

  it("palestras do CESAR: 1h de evento vale 30 min", () => {
    const r = converter(cat("eventos-cesar"), { horasRealizadas: 13 });
    expect(r.horasConvertidas).toBe(6.5);
    expect(r.passos[0]).toContain("30 min");
  });

  it("recusa horas zeradas", () => {
    const r = converter(cat("congressos"), { horasRealizadas: 0 });
    expect(r.valida).toBe(false);
    expect(r.erro).toBeTruthy();
  });

  it("monitoria: 15h por semestre marcado (e registros antigos por quantidade)", () => {
    expect(converter(cat("monitoria"), { semestres: ["2025.1", "2025.2"] }).horasConvertidas).toBe(30);
    expect(converter(cat("monitoria"), { quantidade: 2 }).horasConvertidas).toBe(30);
  });

  it("concursos: estimativa limitada a 25h por participação", () => {
    expect(converter(cat("concursos"), { quantidade: 1, horasEstimadasPorUnidade: 40 }).horasConvertidas).toBe(25);
    expect(converter(cat("concursos"), { quantidade: 2, horasEstimadasPorUnidade: 10 }).horasConvertidas).toBe(20);
    expect(converter(cat("concursos"), { quantidade: 1 }).valida).toBe(false);
  });

  it("summer jobs: oficineiro não conta nesta categoria", () => {
    const r = converter(cat("summer-jobs"), { quantidade: 1, modalidade: "oficineiro" });
    expect(r.valida).toBe(true);
    expect(r.horasConvertidas).toBe(0);
    expect(converter(cat("summer-jobs"), { quantidade: 1, modalidade: "mentor" }).horasConvertidas).toBe(50);
  });

  it("por período: só contam períodos completos de 6 meses", () => {
    const estagio = cat("estagios");
    expect(converter(estagio, { dataInicio: "2026-03-01", dataFim: "2026-08-31" }).horasConvertidas).toBe(50);
    expect(converter(estagio, { dataInicio: "2026-03-01", dataFim: "2026-08-30" }).horasConvertidas).toBe(0);
    expect(converter(cat("iniciacao-cientifica"), { dataInicio: "2025-01-10", dataFim: "2026-01-09" }).horasConvertidas).toBe(50);
    expect(converter(estagio, { dataInicio: "2026-05-01", dataFim: "2026-01-01" }).valida).toBe(false);
  });

  it("por semestre: representante de turma vale 10h por semestre marcado", () => {
    const rep = cat("representante-de-turma");
    expect(converter(rep, { semestres: ["2025.1", "2025.2"] }).horasConvertidas).toBe(20);
    expect(converter(rep, { semestres: ["2025.1", "2025.1"] }).horasConvertidas).toBe(10);
    expect(converter(rep, { semestres: [] }).valida).toBe(false);
  });

  it("fixa: portfólio vale 15h", () => {
    expect(converter(cat("portfolio"), {}).horasConvertidas).toBe(15);
  });
});

describe("semestres", () => {
  it("lista de 2023.1 até o semestre atual, do mais recente", () => {
    const l = listarSemestres("2026-12-13");
    expect(l[0]).toBe("2026.2");
    expect(l[l.length - 1]).toBe("2023.1");
    expect(l).toHaveLength(8);
    expect(listarSemestres("2026-03-01")[0]).toBe("2026.1");
  });
  it("converte semestres em datas", () => {
    expect(periodoDosSemestres(["2025.2", "2025.1"])).toEqual({ inicio: "2025-01-01", fim: "2025-12-31" });
  });
});

describe("mesesCompletos", () => {
  it("conta o dia final", () => {
    expect(mesesCompletos("2026-03-15", "2026-09-14")).toBe(6);
    expect(mesesCompletos("2026-01-31", "2026-07-30")).toBe(6);
    expect(mesesCompletos("2026-03-01", "2026-03-31")).toBe(1);
  });
});

describe("calcular", () => {
  it("aplica o limite da categoria pela ordem de registro (exemplo do regulamento: 18h + nova → só 2h)", () => {
    const a = atv("congressos", { horasRealizadas: 18 });
    const b = atv("congressos", { horasRealizadas: 10 });
    const r = calcular(cats, [a, b], 120);
    expect(r.porAtividade[a.id].horasContabilizadas).toBe(18);
    expect(r.porAtividade[b.id].horasContabilizadas).toBe(2);
    expect(r.porAtividade[b.id].horasDescartadas).toBe(8);
    expect(r.porCategoria["congressos"].situacao).toBe("completa");
  });

  it("atividade inativa não conta e libera o limite", () => {
    const a = atv("congressos", { horasRealizadas: 18, status: "inativa" });
    const b = atv("congressos", { horasRealizadas: 10 });
    const r = calcular(cats, [a, b], 120);
    expect(r.porAtividade[a.id].horasContabilizadas).toBe(0);
    expect(r.porAtividade[b.id].horasContabilizadas).toBe(10);
  });

  it("sinaliza perto do limite a partir de 80%", () => {
    const r = calcular(cats, [atv("cursos-externos", { horasRealizadas: 16 })], 120);
    expect(r.porCategoria["cursos-externos"].situacao).toBe("perto");
  });

  it("categoria fixa conta uma vez só", () => {
    const a = atv("portfolio");
    const b = atv("portfolio");
    const r = calcular(cats, [a, b], 120);
    expect(r.porAtividade[a.id].horasContabilizadas).toBe(15);
    expect(r.porAtividade[b.id].horasContabilizadas).toBe(0);
  });

  it("totaliza e informa o que passa da carga exigida", () => {
    const lista = [
      atv("estagios", { dataInicio: "2025-01-01", dataFim: "2025-12-31" }), // 100h → limite 50
      atv("artigos-com-referee", { quantidade: 2 }), // 50
      atv("monitoria", { quantidade: 1 }), // 15
    ];
    const r = calcular(cats, lista, 90);
    expect(r.totalContabilizado).toBe(115);
    expect(r.totalValido).toBe(90);
    expect(r.acimaDoExigido).toBe(25);
    expect(r.restante).toBe(0);
    expect(r.percentual).toBe(1);
  });
});

describe("simular", () => {
  it("mostra a parcial e o efeito de inativar atividades antigas", () => {
    const react = atv("cursos-externos", { horasRealizadas: 12 });
    const git = atv("cursos-externos", { horasRealizadas: 5 });
    const nova = atv("cursos-externos", { horasRealizadas: 10 });

    const manter = simular({ categorias: cats, atividades: [react, git], cargaExigida: 120, nova });
    expect(manter.resultado.horasContabilizadas).toBe(3);
    expect(manter.passouDoLimite).toBe(true);

    const inativando = simular({ categorias: cats, atividades: [react, git], cargaExigida: 120, nova, inativar: [git.id] });
    expect(inativando.resultado.horasContabilizadas).toBe(8);
  });

  it("ao editar, a atividade mantém sua posição na ordem de registro", () => {
    const a = atv("congressos", { horasRealizadas: 10 });
    const b = atv("congressos", { horasRealizadas: 10 });
    const editada = { ...a, horasRealizadas: 15 };
    const r = simular({ categorias: cats, atividades: [a, b], cargaExigida: 120, nova: editada });
    expect(r.resultado.horasContabilizadas).toBe(15);
    expect(r.depois.porAtividade[b.id].horasContabilizadas).toBe(5);
  });
});
