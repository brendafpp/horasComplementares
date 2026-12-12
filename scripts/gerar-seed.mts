/**
 * Gera supabase/seed.sql a partir de src/lib/regras/regulamento-2027-1.ts.
 * Uso: npm run gerar:seed
 * O SQL é idempotente (upsert): pode ser rodado de novo depois de corrigir o regulamento.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { REGULAMENTO_2027_1 as R } from "../src/lib/regras/regulamento-2027-1.ts";

const q = (s: string) => `'${s.replaceAll("'", "''")}'`;
const arr = (xs: string[]) => (xs.length ? `array[${xs.map(q).join(", ")}]::text[]` : `'{}'::text[]`);

const linhas: string[] = [];
linhas.push("-- Gerado por scripts/gerar-seed.ts — não edite à mão.");
linhas.push(`-- Fonte: ${R.fonte}`);
linhas.push("begin;");
linhas.push("update public.regulamentos set vigente = false where vigente and codigo <> " + q(R.codigo) + ";");
linhas.push(
  `insert into public.regulamentos (codigo, nome, fonte, vigente) values (${q(R.codigo)}, ${q(R.nome)}, ${q(R.fonte)}, true)\n` +
    "  on conflict (codigo) do update set nome = excluded.nome, fonte = excluded.fonte, vigente = true;",
);

for (const c of R.cursos) {
  linhas.push(
    `insert into public.cursos (codigo, nome, tipo_graduacao, carga_exigida_horas, regulamento_codigo) values (${q(c.codigo)}, ${q(c.nome)}, ${q(c.tipoGraduacao)}, ${c.cargaExigidaHoras}, ${q(R.codigo)})\n` +
      "  on conflict (codigo) do update set nome = excluded.nome, tipo_graduacao = excluded.tipo_graduacao, carga_exigida_horas = excluded.carga_exigida_horas, regulamento_codigo = excluded.regulamento_codigo;",
  );
}

for (const c of R.categorias) {
  linhas.push(
    "insert into public.categorias (regulamento_codigo, codigo, nome, nome_curto, limite_horas, tipo_regra, regra, comprovacao, observacoes, selos, ordem) values (" +
      [q(R.codigo), q(c.codigo), q(c.nome), q(c.nomeCurto), c.limiteHoras, q(c.regra.tipo), `${q(JSON.stringify(c.regra))}::jsonb`, q(c.comprovacao), q(c.observacoes), arr(c.selos), c.ordem].join(", ") +
      ")\n  on conflict (regulamento_codigo, codigo) do update set nome = excluded.nome, nome_curto = excluded.nome_curto, limite_horas = excluded.limite_horas, tipo_regra = excluded.tipo_regra, regra = excluded.regra, comprovacao = excluded.comprovacao, observacoes = excluded.observacoes, selos = excluded.selos, ordem = excluded.ordem;",
  );
}
linhas.push("commit;");

const destino = fileURLToPath(new URL("../supabase/seed.sql", import.meta.url));
writeFileSync(destino, linhas.join("\n") + "\n", "utf8");
console.log(`seed.sql gerado: ${R.cursos.length} cursos, ${R.categorias.length} categorias.`);
