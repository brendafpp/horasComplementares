import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { calcular } from "@/lib/regras/calcular";
import type { AtividadeParaCalculo, Categoria, Curso, Regra, Selo, TipoGraduacao } from "@/lib/regras/tipos";

/**
 * Camada de acesso a dados. Toda leitura do app passa por aqui:
 * confirma o usuário no servidor e depende do RLS do banco para isolar os dados.
 */

export type Atividade = AtividadeParaCalculo & {
  nome: string;
  categoriaId: string;
  observacoes: string | null;
  inativadaEm: string | null;
  certificado: Certificado | null;
};

export type Certificado = {
  id: string;
  caminho: string;
  nomeOriginal: string;
  mime: string;
  tamanhoBytes: number;
  enviadoEm: string;
};

export type Perfil = {
  id: string;
  email: string;
  nomeCompleto: string;
  primeiroNome: string;
  curso: Curso | null;
  /** Previsão de formatura, ex.: "2027.2". */
  formatura: string | null;
  preferencias: { reduzirMovimento?: boolean; boasVindasVistas?: boolean };
};

type LinhaCategoria = {
  id: string;
  codigo: string;
  nome: string;
  nome_curto: string;
  limite_horas: number;
  regra: Regra;
  comprovacao: string;
  observacoes: string;
  selos: Selo[];
  ordem: number;
};

const CATEGORIA_OUTRAS = "outras-atividades";

export type CategoriaComId = Categoria & { id: string };

export const usuarioAtual = cache(async () => {
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/entrar");
  return data.user;
});

export const listarCursos = cache(async (): Promise<Curso[]> => {
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("cursos")
    .select("codigo, nome, tipo_graduacao, carga_exigida_horas")
    .order("tipo_graduacao")
    .order("nome");
  if (error) throw new Error(`Não foi possível carregar os cursos: ${error.message}`);
  return (data ?? []).map((c) => ({
    codigo: c.codigo,
    nome: c.nome,
    tipoGraduacao: c.tipo_graduacao as TipoGraduacao,
    cargaExigidaHoras: Number(c.carga_exigida_horas),
  }));
});

export const listarCategorias = cache(async (): Promise<CategoriaComId[]> => {
  const supabase = await criarClienteServidor();
  const { data: reg, error: e1 } = await supabase.from("regulamentos").select("codigo").eq("vigente", true).maybeSingle();
  if (e1) throw new Error(`Não foi possível carregar o regulamento: ${e1.message}`);
  if (!reg) throw new Error("Nenhum regulamento vigente no banco. Rode o seed (supabase/seed.sql).");
  const { data, error } = await supabase
    .from("categorias")
    .select("id, codigo, nome, nome_curto, limite_horas, regra, comprovacao, observacoes, selos, ordem")
    .eq("regulamento_codigo", reg.codigo)
    .order("ordem");
  if (error) throw new Error(`Não foi possível carregar as categorias: ${error.message}`);
  const lista = ((data ?? []) as LinhaCategoria[]).map((c) => ({
    id: c.id,
    codigo: c.codigo,
    nome: c.nome,
    nomeCurto: c.nome_curto,
    limiteHoras: Number(c.limite_horas),
    regra: c.regra,
    comprovacao: c.comprovacao,
    observacoes: c.observacoes,
    selos: c.selos ?? [],
    ordem: c.ordem,
  }));
  // Ordem alfabética pelo nome curto; "Outras atividades" sempre por último.
  return lista.sort((a, b) => {
    if (a.codigo === CATEGORIA_OUTRAS) return 1;
    if (b.codigo === CATEGORIA_OUTRAS) return -1;
    return a.nomeCurto.localeCompare(b.nomeCurto, "pt-BR");
  });
});

export const perfilAtual = cache(async (): Promise<Perfil> => {
  const user = await usuarioAtual();
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("perfis")
    .select("id, nome_completo, formatura, preferencias, cursos(codigo, nome, tipo_graduacao, carga_exigida_horas)")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error(`Não foi possível carregar seu perfil: ${error.message}`);

  const nome = data?.nome_completo?.trim() || "";
  const c = (data?.cursos ?? null) as unknown as {
    codigo: string;
    nome: string;
    tipo_graduacao: TipoGraduacao;
    carga_exigida_horas: number;
  } | null;

  return {
    id: user.id,
    email: user.email ?? "",
    nomeCompleto: nome,
    primeiroNome: nome.split(/\s+/)[0] || "",
    curso: c
      ? { codigo: c.codigo, nome: c.nome, tipoGraduacao: c.tipo_graduacao, cargaExigidaHoras: Number(c.carga_exigida_horas) }
      : null,
    formatura: (data?.formatura as string | null) ?? null,
    preferencias: (data?.preferencias as Perfil["preferencias"]) ?? {},
  };
});

type LinhaAtividade = {
  id: string;
  nome: string;
  categoria_id: string;
  data_inicio: string;
  data_fim: string | null;
  horas_realizadas: number | null;
  quantidade: number | null;
  horas_estimadas_unidade: number | null;
  modalidade: string | null;
  semestres: string[] | null;
  observacoes: string | null;
  status: "ativa" | "inativa";
  inativada_em: string | null;
  criado_em: string;
  categorias: { codigo: string } | null;
  certificados:
    | { id: string; caminho: string; nome_original: string; mime: string; tamanho_bytes: number; enviado_em: string }
    | null;
};

export const listarAtividades = cache(async (): Promise<Atividade[]> => {
  await usuarioAtual();
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("atividades")
    .select(
      "id, nome, categoria_id, data_inicio, data_fim, horas_realizadas, quantidade, horas_estimadas_unidade, modalidade, semestres, observacoes, status, inativada_em, criado_em, categorias(codigo), certificados(id, caminho, nome_original, mime, tamanho_bytes, enviado_em)",
    )
    .order("criado_em");
  if (error) throw new Error(`Não foi possível carregar suas atividades: ${error.message}`);

  return ((data ?? []) as unknown as LinhaAtividade[]).map((a) => {
    const cert = Array.isArray(a.certificados) ? a.certificados[0] : a.certificados;
    return {
      id: a.id,
      nome: a.nome,
      categoria: a.categorias?.codigo ?? "",
      categoriaId: a.categoria_id,
      status: a.status,
      criadaEm: a.criado_em,
      dataInicio: a.data_inicio,
      dataFim: a.data_fim,
      horasRealizadas: a.horas_realizadas === null ? null : Number(a.horas_realizadas),
      quantidade: a.quantidade,
      horasEstimadasPorUnidade: a.horas_estimadas_unidade === null ? null : Number(a.horas_estimadas_unidade),
      modalidade: a.modalidade,
      semestres: a.semestres,
      observacoes: a.observacoes,
      inativadaEm: a.inativada_em,
      certificado: cert
        ? {
            id: cert.id,
            caminho: cert.caminho,
            nomeOriginal: cert.nome_original,
            mime: cert.mime,
            tamanhoBytes: Number(cert.tamanho_bytes),
            enviadoEm: cert.enviado_em,
          }
        : null,
    };
  });
});

/** Tudo que as telas do estudante precisam, já calculado. */
export const contexto = cache(async () => {
  const [perfil, categorias, atividades] = await Promise.all([perfilAtual(), listarCategorias(), listarAtividades()]);
  const carga = perfil.curso?.cargaExigidaHoras ?? 0;
  const resumo = calcular(categorias, atividades, carga);
  return { perfil, categorias, atividades, resumo };
});

/** URL temporária (5 min) para ver ou baixar um certificado. */
export async function urlCertificado(caminho: string, baixar?: string) {
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.storage
    .from("certificados")
    .createSignedUrl(caminho, 300, baixar ? { download: baixar } : undefined);
  if (error) return null;
  return data.signedUrl;
}
