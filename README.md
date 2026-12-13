# Horas Complementares

**by Brenda Paiva**

Ferramenta independente para estudantes organizarem suas atividades complementares, guardarem os certificados e acompanharem quanto falta para fechar a carga horária do curso. Não tem vínculo com a instituição: o sistema organiza e estima, e quem valida as horas é a faculdade.

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · Vercel.

## Como rodar

### 1. Criar o projeto no Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode todos os arquivos de `supabase/migrations/` **em ordem de nome** e, por último, `supabase/seed.sql`:
   1. `20261212000000_schema_inicial.sql`: tabelas, regras de acesso (RLS) e bucket privado de certificados;
   2. `20261212010000_permissoes.sql`: permissão do app para acessar as tabelas (sem ele, aparece “permission denied”);
   3. `20261213000000_semestres.sql`: registro por semestre (Representante de turma e Monitoria);
   4. `20261213010000_conta_e_formatura.sql`: previsão de formatura e exclusão de conta;
   5. `seed.sql`: regulamento 2027.1, os 8 cursos e as 24 categorias.
3. Em **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` (em produção, o endereço da Vercel);
   - **Redirect URLs**: adicione `http://localhost:3000/auth/confirmar` e, em produção, `https://SEU-DOMINIO/auth/confirmar`.

### 2. Configurar o app

```bash
cp .env.example .env.local   # preencha com Project Settings → API
npm install
npm run dev                  # http://localhost:3000
```

### 3. Publicar na Vercel

Importe o repositório na Vercel e cadastre as mesmas variáveis do `.env.local`. Em `NEXT_PUBLIC_SITE_URL`, use o endereço público do app.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm test` | testes do motor de cálculo (Vitest) |
| `npm run typecheck` | checagem de tipos |
| `npm run lint` | ESLint |
| `npm run gerar:seed` | gera `supabase/seed.sql` a partir do regulamento em TypeScript |

## Como o código está organizado

```
src/
  lib/regras/        motor de cálculo: TypeScript puro, sem React nem Supabase, com testes
    regulamento-2027-1.ts   fonte única das regras (texto fiel ao PDF)
    calcular.ts             conversão → limite da categoria → total do curso
  lib/dados.ts       todas as leituras do banco (confere o usuário no servidor)
  lib/supabase/      clientes do Supabase para servidor e navegador
  proxy.ts           renova a sessão e protege as rotas logadas
  app/(auth)/        entrar, cadastro, recuperar senha, nova senha
  app/(app)/         painel, atividades (lista, nova, detalhe, editar), regulamento, perfil
  components/ui/     Design System (botões, campos, etiquetas, barras, modal, avisos, marca)
supabase/            migration e seed
docs/                planejamento, regulamento transcrito e Design System
```

### Para mudar uma regra do regulamento

1. Edite `src/lib/regras/regulamento-2027-1.ts`. Para uma versão nova, crie outro arquivo.
2. Rode `npm test` e `npm run gerar:seed`.
3. Rode o novo `supabase/seed.sql` no SQL Editor. Ele faz *upsert*, então pode ser rodado de novo sem problema.

### Regras de cálculo (resumo)

- Cada categoria tem um tipo de regra:
  - `proporcional`: horas × fator;
  - `por_unidade`: valor por item;
  - `por_periodo`: valor a cada 6 meses completos;
  - `fixa`: vale uma vez.
- O limite da categoria é ocupado **pela ordem de registro**. Por isso, uma atividade nova só usa o que sobrou, e “Manter assim” nunca altera as atividades existentes.
- Atividades **inativas** ficam guardadas com o certificado, mas não entram em nenhuma soma.
- O total que passa da carga exigida aparece como “acima do exigido”.

### Segurança

- **Banco de dados:** RLS em todas as tabelas do estudante, e cada pessoa só lê e altera os próprios registros.
- **Certificados:** ficam num bucket privado, no caminho `{user_id}/{atividade_id}/arquivo`. Só são acessados por link temporário de 5 minutos. Os arquivos sobem direto do navegador para o Storage, com a mesma política de acesso.
- **Validação:** o servidor valida cada atividade com o próprio motor de cálculo, então nunca aceita algo que a tela recusaria.
