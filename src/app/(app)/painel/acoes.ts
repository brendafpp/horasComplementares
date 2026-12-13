"use server";

import { perfilAtual, usuarioAtual } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Marca que o bloco de primeiro acesso já foi mostrado; na próxima visita ao painel ele não aparece. */
export async function marcarBoasVindasVistas() {
  const user = await usuarioAtual();
  const perfil = await perfilAtual();
  if (perfil.preferencias.boasVindasVistas) return;
  const supabase = await criarClienteServidor();
  await supabase
    .from("perfis")
    .update({ preferencias: { ...perfil.preferencias, boasVindasVistas: true } })
    .eq("id", user.id);
}
