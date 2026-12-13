"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { listarAtividades, listarCategorias, perfilAtual, usuarioAtual } from "@/lib/dados";
import { calcular, converter } from "@/lib/regras/calcular";
import { periodoDosSemestres } from "@/lib/regras/semestres";
import { criarClienteServidor } from "@/lib/supabase/server";

const TIPOS_ACEITOS = ["application/pdf", "image/jpeg", "image/png"] as const;
const TAMANHO_MAXIMO = 10 * 1024 * 1024;

const esquemaAtividade = z.object({
  id: z.string().uuid().optional(),
  nome: z.string().trim().min(1, "Dê um nome à atividade.").max(200, "Use no máximo 200 caracteres."),
  categoria: z.string().min(1, "Escolha a categoria."),
  dataInicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data."),
  dataFim: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  horasRealizadas: z.number().positive().max(10000).nullable().optional(),
  quantidade: z.number().int().positive().max(100).nullable().optional(),
  horasEstimadasPorUnidade: z.number().positive().max(1000).nullable().optional(),
  modalidade: z.string().max(40).nullable().optional(),
  semestres: z.array(z.string().regex(/^\d{4}\.[12]$/, "Semestre inválido.")).max(30).nullable().optional(),
  observacoes: z.string().max(2000, "Use no máximo 2.000 caracteres.").nullable().optional(),
  inativar: z.array(z.string().uuid()).max(100).default([]),
});

export type DadosAtividade = z.input<typeof esquemaAtividade>;

export type ResultadoSalvar =
  | { ok: true; id: string; contabilizadas: number; faltam: number; inativadas: number }
  | { ok: false; erro: string; erros?: Record<string, string> };

export async function salvarAtividade(dados: DadosAtividade): Promise<ResultadoSalvar> {
  const user = await usuarioAtual();
  const v = esquemaAtividade.safeParse(dados);
  if (!v.success) {
    return {
      ok: false,
      erro: "Confira os campos destacados.",
      erros: Object.fromEntries(v.error.issues.map((i) => [String(i.path[0]), i.message])),
    };
  }
  const d = v.data;

  const categorias = await listarCategorias();
  const categoria = categorias.find((c) => c.codigo === d.categoria);
  if (!categoria) return { ok: false, erro: "Essa categoria não existe no regulamento atual." };

  // Valida a entrada com o próprio motor de cálculo, para o servidor nunca aceitar algo que a tela recusaria.
  const conversao = converter(categoria, d);
  if (!conversao.valida) return { ok: false, erro: conversao.erro ?? "Confira os dados da atividade." };

  if (d.dataFim && d.dataFim < d.dataInicio) {
    return { ok: false, erro: "A data final precisa ser igual ou depois da inicial.", erros: { dataFim: "Precisa ser igual ou depois da data inicial." } };
  }

  const regra = categoria.regra;
  // Por semestre: as datas vêm dos semestres marcados, não do que o navegador mandou.
  const semestres = regra.tipo === "por_semestre" ? [...new Set(d.semestres ?? [])].sort() : null;
  const periodoSem = semestres ? periodoDosSemestres(semestres) : null;
  // Grava só os campos que a regra da categoria usa.
  const linha = {
    nome: d.nome,
    categoria_id: categoria.id,
    data_inicio: periodoSem?.inicio ?? d.dataInicio,
    data_fim: periodoSem ? periodoSem.fim : d.dataFim || null,
    semestres,
    horas_realizadas: regra.tipo === "proporcional" ? d.horasRealizadas : null,
    quantidade: regra.tipo === "por_unidade" ? d.quantidade : null,
    horas_estimadas_unidade: regra.tipo === "por_unidade" && regra.variavel ? d.horasEstimadasPorUnidade : null,
    modalidade: regra.tipo === "por_unidade" && regra.modalidades ? d.modalidade : null,
    observacoes: d.observacoes?.trim() || null,
  };

  const supabase = await criarClienteServidor();

  const paraInativar = d.inativar.filter((x) => x !== d.id);
  if (paraInativar.length) {
    const { error } = await supabase.from("atividades").update({ status: "inativa" }).in("id", paraInativar).eq("user_id", user.id);
    if (error) return { ok: false, erro: "Não foi possível inativar as atividades escolhidas. Nada foi salvo." };
  }

  let id = d.id;
  if (id) {
    const { error } = await supabase.from("atividades").update(linha).eq("id", id).eq("user_id", user.id);
    if (error) return { ok: false, erro: "Não foi possível salvar as alterações. Tente de novo." };
  } else {
    const { data, error } = await supabase.from("atividades").insert({ ...linha, user_id: user.id }).select("id").single();
    if (error || !data) return { ok: false, erro: "Não foi possível salvar a atividade. Verifique sua conexão e tente de novo." };
    id = data.id as string;
  }

  revalidatePath("/", "layout");

  const [perfil, atividades] = await Promise.all([perfilAtual(), listarAtividades()]);
  const resumo = calcular(categorias, atividades, perfil.curso?.cargaExigidaHoras ?? 0);
  return {
    ok: true,
    id: id!,
    contabilizadas: resumo.porAtividade[id!]?.horasContabilizadas ?? 0,
    faltam: resumo.restante,
    inativadas: paraInativar.length,
  };
}

/** Registra o certificado depois que o navegador envia o arquivo ao Storage. Substitui o anterior, se houver. */
export async function registrarCertificado(params: {
  atividadeId: string;
  caminho: string;
  nomeOriginal: string;
  mime: string;
  tamanhoBytes: number;
}): Promise<{ ok: true } | { ok: false; erro: string }> {
  const user = await usuarioAtual();
  const p = z
    .object({
      atividadeId: z.string().uuid(),
      caminho: z.string().min(1).max(400),
      nomeOriginal: z.string().min(1).max(255),
      mime: z.enum(TIPOS_ACEITOS),
      tamanhoBytes: z.number().int().positive().max(TAMANHO_MAXIMO),
    })
    .safeParse(params);
  if (!p.success) return { ok: false, erro: "Arquivo inválido. Envie PDF, JPG ou PNG de até 10 MB." };
  if (!p.data.caminho.startsWith(`${user.id}/${p.data.atividadeId}/`)) return { ok: false, erro: "Caminho de arquivo inválido." };

  const supabase = await criarClienteServidor();
  const { data: anterior } = await supabase.from("certificados").select("caminho").eq("atividade_id", p.data.atividadeId).maybeSingle();

  const { error } = await supabase.from("certificados").upsert(
    {
      atividade_id: p.data.atividadeId,
      user_id: user.id,
      caminho: p.data.caminho,
      nome_original: p.data.nomeOriginal,
      mime: p.data.mime,
      tamanho_bytes: p.data.tamanhoBytes,
      enviado_em: new Date().toISOString(),
    },
    { onConflict: "atividade_id" },
  );
  if (error) return { ok: false, erro: "O arquivo subiu, mas não conseguimos ligá-lo à atividade. Tente anexar de novo." };

  if (anterior?.caminho && anterior.caminho !== p.data.caminho) {
    await supabase.storage.from("certificados").remove([anterior.caminho]);
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removerCertificado(atividadeId: string) {
  const user = await usuarioAtual();
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("certificados").select("caminho").eq("atividade_id", atividadeId).eq("user_id", user.id).maybeSingle();
  if (data?.caminho) {
    await supabase.storage.from("certificados").remove([data.caminho]);
    await supabase.from("certificados").delete().eq("atividade_id", atividadeId).eq("user_id", user.id);
  }
  revalidatePath("/", "layout");
}

export async function alterarStatus(id: string, status: "ativa" | "inativa") {
  const user = await usuarioAtual();
  const supabase = await criarClienteServidor();
  await supabase.from("atividades").update({ status }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/", "layout");
  redirect(`/atividades/${id}?aviso=${status === "inativa" ? "inativada" : "reativada"}`);
}

export async function excluirAtividade(id: string) {
  const user = await usuarioAtual();
  const supabase = await criarClienteServidor();
  const { data: arquivos } = await supabase.storage.from("certificados").list(`${user.id}/${id}`);
  if (arquivos?.length) {
    await supabase.storage.from("certificados").remove(arquivos.map((a) => `${user.id}/${id}/${a.name}`));
  }
  await supabase.from("atividades").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/", "layout");
  redirect("/atividades?aviso=excluida");
}
