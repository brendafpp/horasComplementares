"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { listarCursos, perfilAtual, usuarioAtual } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { EstadoForm } from "@/app/(auth)/acoes";

export async function salvarPerfil(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const user = await usuarioAtual();
  const cursos = await listarCursos();
  const d = z
    .object({
      nome: z.string().trim().min(2, "Digite seu nome completo.").max(120),
      curso: z.string().refine((c) => cursos.some((x) => x.codigo === c), "Escolha um curso da lista."),
      reduzirMovimento: z.boolean(),
    })
    .safeParse({ nome: form.get("nome"), curso: form.get("curso"), reduzirMovimento: form.get("reduzirMovimento") === "on" });
  if (!d.success) return { erros: Object.fromEntries(d.error.issues.map((i) => [String(i.path[0]), i.message])) };

  const supabase = await criarClienteServidor();
  const { error } = await supabase
    .from("perfis")
    .update({ nome_completo: d.data.nome, curso_codigo: d.data.curso, preferencias: { ...(await perfilAtual()).preferencias, reduzirMovimento: d.data.reduzirMovimento } })
    .eq("id", user.id);
  if (error) return { erro: "Não foi possível salvar agora. Tente de novo." };
  revalidatePath("/", "layout");
  redirect("/perfil?aviso=perfil");
}

export async function alterarSenha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const user = await usuarioAtual();
  const d = z
    .object({ atual: z.string().min(1, "Digite sua senha atual."), senha: z.string().min(8, "A nova senha precisa ter pelo menos 8 caracteres."), confirmar: z.string() })
    .refine((x) => x.senha === x.confirmar, { message: "As duas senhas precisam ser iguais.", path: ["confirmar"] })
    .safeParse({ atual: form.get("atual"), senha: form.get("senha"), confirmar: form.get("confirmar") });
  if (!d.success) return { erros: Object.fromEntries(d.error.issues.map((i) => [String(i.path[0]), i.message])) };

  const supabase = await criarClienteServidor();
  // Confirma a senha atual antes de trocar.
  const { error: e1 } = await supabase.auth.signInWithPassword({ email: user.email ?? "", password: d.data.atual });
  if (e1) return { erros: { atual: "A senha atual não confere." } };
  const { error } = await supabase.auth.updateUser({ password: d.data.senha });
  if (error) return { erro: error.message.toLowerCase().includes("different") ? "A nova senha precisa ser diferente da atual." : "Não foi possível alterar a senha agora." };
  redirect("/perfil?aviso=senha");
}
