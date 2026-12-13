"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { criarClienteServidor } from "@/lib/supabase/server";

export type EstadoForm = { erro?: string; erros?: Record<string, string>; ok?: string; valores?: Record<string, string> };

async function origem() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

function traduzir(mensagem: string): string {
  const m = mensagem.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou senha não conferem. Confira e tente de novo.";
  if (m.includes("email not confirmed")) return "Falta confirmar seu e-mail. Procure a mensagem que enviamos (veja também o spam).";
  if (m.includes("already registered") || m.includes("already been registered")) return "Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.";
  if (m.includes("password should be") || m.includes("weak")) return "Escolha uma senha mais forte: pelo menos 8 caracteres, misturando letras e números.";
  if (m.includes("rate limit") || m.includes("too many")) return "Muitas tentativas seguidas. Espere um minuto e tente de novo.";
  if (m.includes("same password") || m.includes("different from the old")) return "A nova senha precisa ser diferente da atual.";
  return "Não deu certo agora. Verifique sua conexão e tente de novo.";
}

const emailSchema = z.string().trim().toLowerCase().email("Digite um e-mail válido, como nome@exemplo.com.");
const senhaSchema = z.string().min(8, "A senha precisa ter pelo menos 8 caracteres.");

function caminhoSeguro(valor: FormDataEntryValue | null) {
  const v = typeof valor === "string" ? valor : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/painel";
}

export async function entrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const email = String(form.get("email") ?? "");
  const dados = z.object({ email: emailSchema, senha: z.string().min(1, "Digite sua senha.") }).safeParse({ email, senha: form.get("senha") });
  if (!dados.success) {
    return { erros: Object.fromEntries(dados.error.issues.map((i) => [String(i.path[0]), i.message])), valores: { email } };
  }
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email: dados.data.email, password: dados.data.senha });
  if (error) return { erro: traduzir(error.message), valores: { email } };
  redirect(caminhoSeguro(form.get("voltar")));
}

export async function cadastrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const valores = {
    nome: String(form.get("nome") ?? ""),
    email: String(form.get("email") ?? ""),
    curso: String(form.get("curso") ?? ""),
    formatura: String(form.get("formatura") ?? ""),
  };
  const dados = z
    .object({
      nome: z.string().trim().min(2, "Digite seu nome completo.").max(120),
      email: emailSchema,
      curso: z.string().min(1, "Escolha seu curso: é ele que define quantas horas você precisa."),
      formatura: z.string().regex(/^\d{4}\.[12]$/, "Escolha o semestre em que você pretende se formar."),
      senha: senhaSchema,
    })
    .safeParse({ ...valores, senha: form.get("senha") });
  if (!dados.success) {
    return { erros: Object.fromEntries(dados.error.issues.map((i) => [String(i.path[0]), i.message])), valores };
  }
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email: dados.data.email,
    password: dados.data.senha,
    options: {
      data: { nome_completo: dados.data.nome, curso_codigo: dados.data.curso, formatura: dados.data.formatura },
      emailRedirectTo: `${await origem()}/auth/confirmar?proximo=/painel`,
    },
  });
  if (error) return { erro: traduzir(error.message), valores };
  if (data.session) redirect("/painel");
  return { ok: `Enviamos um link de confirmação para ${dados.data.email}. Abra o e-mail para ativar sua conta.` };
}

export async function recuperarSenha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const email = String(form.get("email") ?? "");
  const dados = emailSchema.safeParse(email);
  if (!dados.success) return { erros: { email: dados.error.issues[0].message }, valores: { email } };
  const supabase = await criarClienteServidor();
  await supabase.auth.resetPasswordForEmail(dados.data, { redirectTo: `${await origem()}/auth/confirmar?proximo=/nova-senha` });
  // A resposta é a mesma exista ou não a conta, para não revelar quem está cadastrado.
  return { ok: `Se houver uma conta com ${dados.data}, um link para criar nova senha chega em instantes.` };
}

export async function definirNovaSenha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const dados = z
    .object({ senha: senhaSchema, confirmar: z.string() })
    .refine((d) => d.senha === d.confirmar, { message: "As duas senhas precisam ser iguais.", path: ["confirmar"] })
    .safeParse({ senha: form.get("senha"), confirmar: form.get("confirmar") });
  if (!dados.success) return { erros: Object.fromEntries(dados.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: dados.data.senha });
  if (error) return { erro: traduzir(error.message) };
  redirect("/painel?aviso=senha");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  redirect("/entrar");
}
