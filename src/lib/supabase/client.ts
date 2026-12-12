"use client";
import { createBrowserClient } from "@supabase/ssr";

/** Cliente Supabase no navegador. Usado só para enviar arquivos direto ao Storage (protegido por RLS). */
export function criarClienteNavegador() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
