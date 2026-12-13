import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

/** Cliente Supabase para Server Components, Server Actions e Route Handlers. Usa a sessão do usuário (RLS). */
export async function criarClienteServidor() {
  // cookies() primeiro: marca a página como dinâmica antes de qualquer outra coisa,
  // então o build nunca tenta pré-renderizar telas que dependem do usuário.
  const cookieStore = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Chamado de um Server Component: o proxy já renova a sessão, então pode ignorar.
        }
      },
    },
  });
}
