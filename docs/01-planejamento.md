# Horas Complementares — Planejamento (etapa 1)

> Documento vivo. Nada aqui foi implementado ainda. A transcrição do regulamento
> (CESAR School, Manual do Estudante 2026.2) está em `02-regulamento.md`.

## 1. Escopo confirmado

- Ferramenta **pessoal e independente**: sem vínculo institucional, sem aprovação/reprovação.
- O sistema **estima** horas complementares aplicando as regras do regulamento.
- Telas: Login/Cadastro · Dashboard · Adicionar atividade · Minhas atividades (com certificados e painel de detalhe) · Regulamento · Meu perfil · Carregamento.
- **Não existe** página separada “Meus certificados”: o certificado vive dentro da atividade.

## 2. Arquitetura

| Camada | Escolha | Observação |
|---|---|---|
| App | Next.js (App Router) + React + TypeScript | Server Components para leitura, Server Actions para escrita |
| Estilo | Tailwind CSS com tokens da identidade em `tailwind.config` | Componentes próprios em `components/ui` |
| Auth | Supabase Auth (e-mail + senha, recuperação por e-mail) | `@supabase/ssr` com cookies; middleware protege `/(app)` |
| Dados | Postgres (Supabase) com **RLS em todas as tabelas do usuário** | |
| Arquivos | Supabase Storage, bucket **privado** `certificados` | Acesso só por URL assinada de curta duração |
| Deploy | Vercel | Variáveis: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |

### Estrutura de pastas (por funcionalidade)

```
src/
  app/
    (auth)/login, cadastro, recuperar-senha, nova-senha
    (app)/layout.tsx            ← navegação lateral (desktop) / inferior (mobile)
    (app)/painel                ← dashboard
    (app)/atividades            ← lista + filtros
    (app)/atividades/nova
    (app)/atividades/[id]       ← detalhe (painel lateral no desktop, página no mobile)
    (app)/regulamento
    (app)/regulamento/[categoria]
    (app)/perfil
  features/
    atividades/   (actions.ts, queries.ts, components/)
    certificados/ (upload, url assinada, substituição/exclusão)
    regulamento/  (leitura das categorias e regras)
    perfil/
  lib/
    regras/       ← MOTOR DE CÁLCULO (TypeScript puro, sem React/Supabase)
      tipos.ts, converter.ts, aplicar-limites.ts, resumo.ts, __tests__/
    supabase/     (client.ts, server.ts, middleware.ts)
  components/ui/  (Button, Field, Select, Tag, ProgressBar, Modal, Toast, Empty…)
supabase/
  migrations/     ← schema + RLS
  seed/           ← regulamento transcrito do PDF
```

## 3. Motor de cálculo (o coração do sistema)

Princípios:

1. **Regras são dados, não código.** Categorias, limites e conversões ficam no banco (tabela `categorias`), versionadas por `regulamento`. Atualizar o regulamento = nova versão + novo seed, sem reescrever a aplicação.
2. **Uma única implementação** em `lib/regras`, função pura e testada. A tela de cadastro usa essa mesma função para a prévia ao vivo; as telas de leitura usam para o resultado oficial. Não há uma segunda cópia da regra em SQL.
3. **Calculado na leitura, não gravado.** Gravamos apenas o que o estudante informou (horas realizadas, data, categoria). As horas contabilizadas são recalculadas a partir de todas as atividades do usuário. Motivo: ao editar ou excluir uma atividade antiga, o limite da categoria muda para as atividades seguintes — gravar o valor criaria dados inconsistentes. O volume por aluno (dezenas de registros) torna isso barato.

Pipeline:

```
horas_realizadas
  → converter(regra da categoria)      ex.: 1h de palestra do CESAR = 0,5h complementar
  → descartar atividades INATIVAS       (não entram em nenhuma soma)
  → aplicar limite da categoria         ex.: limite 20h, já usado 18h → conta 2h
  → aplicar teto global do curso        120h bacharelado / 90h tecnológico; o excedente aparece como “acima do exigido”
  → { horas_convertidas, horas_contabilizadas, horas_descartadas, justificativa[] }
```

A `justificativa` é uma lista de frases geradas a partir da regra (“Cada 1h de evento conta 0,5h → 8h viram 4h”, “Restavam 2h no limite da categoria”), exibida na tela de cadastro e no detalhe.

Tipos de regra encontrados no regulamento (ver `02-regulamento.md`). Os parâmetros ficam em `regra jsonb`:

| tipo | parâmetros | entrada do estudante | exemplos |
|---|---|---|---|
| `proporcional` | `fator` | horas | congressos (1), palestras CESAR (0,5) |
| `por_unidade` | `horas_por_unidade`, `unidade`, `variavel?` | quantidade | artigo com referee (25 por artigo), monitoria (15 por semestre) |
| `por_periodo` | `meses`, `horas_por_periodo` | início e fim | estágio (50 a cada 6 meses), IC (25 a cada 6 meses) |
| `fixa` | `horas` | só o registro | portfólio (15), Portal de Carreiras (10) |

O formulário de cadastro lê o `tipo_regra` da categoria para decidir qual campo mostrar: horas, quantidade ou período.

### Limite estourado: o estudante decide (decisão de 11/12/2026)

- Quando uma atividade nova faz a categoria passar do limite, o sistema mostra quanto sobra e oferece duas saídas:
  1. **Manter assim.** A atividade nova conta só o que resta no limite.
  2. **Escolher quais atividades inativar.** O estudante marca as que não quer mais contar.
- **Inativar não exclui.** A atividade e o certificado continuam guardados, com o status `inativa`. Ela não entra em nenhuma soma e pode ser **reativada** depois.
- A exclusão definitiva continua existindo como ação separada, com confirmação.
- Entre as atividades ativas, o limite é ocupado pela **ordem de registro**: as cadastradas antes contam primeiro. Assim, “Manter assim” nunca altera as atividades já existentes, e quem decide o que sai é o estudante, inativando. (Ajustado em 12/12/2026 na implementação. A proposta anterior era a data de realização, mas ela fazia uma atividade nova com data antiga “roubar” horas das outras.)

## 4. Modelo de dados

```
regulamentos   id, nome, versao, vigente_desde, fonte (texto), ativo
cursos         id, nome, tipo_graduacao (bacharelado|licenciatura|tecnologo),
               carga_exigida_horas, regulamento_id → regulamentos
categorias     id, regulamento_id, codigo, nome, descricao, limite_horas,
               tipo_regra, regra jsonb, comprovacao (texto), observacoes (texto), ordem
perfis         id = auth.users.id, nome_completo, curso_id → cursos, preferencias jsonb
atividades     id, user_id, categoria_id, nome, data_inicio, data_fim (opcional),
               horas_realizadas numeric(6,2)   ← regra proporcional
               quantidade int                  ← regra por_unidade
               detalhes jsonb                  ← ex.: modalidade do Summer Job
               status (ativa|inativa) default ativa, inativada_em,
               observacoes, created_at, updated_at
               (check: o campo exigido pelo tipo_regra da categoria está preenchido)
certificados   id, atividade_id (único), user_id, caminho_storage, nome_original,
               mime, tamanho_bytes, enviado_em
```

Segurança:

- `perfis`, `atividades`, `certificados`: RLS `user_id = auth.uid()` em select/insert/update/delete.
- `regulamentos`, `cursos`, `categorias`: somente leitura para usuários autenticados; escrita só via migração/seed.
- Storage: caminho `{user_id}/{atividade_id}/{arquivo}`; política exige que a 1ª pasta seja `auth.uid()`. PDF, JPG ou PNG até 10 MB (a confirmar). Downloads por URL assinada.
- Excluir atividade exclui o certificado (registro + arquivo).

## 5. Navegação

- **Desktop**: barra lateral fixa — Painel, Minhas atividades, Regulamento, Perfil; botão “Adicionar atividade” sempre visível no topo da barra.
- **Mobile**: barra inferior com 4 destinos e botão central “+” para adicionar.
- Detalhe da atividade: painel lateral sobre a lista no desktop; página própria no mobile.

## 6. Ordem de trabalho proposta

1. ~~Marca~~: escolhida a direção **“O que conta”** (logotipo tipográfico; o “o” de *horas* é um gráfico de pizza e funciona sozinho como ícone). Aplicações no canvas. ✔
2. ~~Regulamento~~: transcrição validada em `02-regulamento.md`, versão 2027.1. ✔
3. ~~Design System~~: tokens e componentes em `03-design-system.md` e no canvas. ✔ (aguarda revisão)
4. ~~Navegação e Painel~~: computador e celular no canvas. ✔ (aguarda revisão)
5. ~~Projeto Next.js + Supabase~~: auth, schema, RLS, storage. ✔ (12/12/2026; falta ligar a um projeto Supabase real)
6. ~~Motor de cálculo~~ com testes (20 testes passando). ✔
7. ~~Telas~~ implementadas em código: login, cadastro, recuperação de senha, painel, nova/editar atividade, minhas atividades, detalhe, regulamento, perfil e carregamento. ✔ Os ajustes seguem direto no código.
8. Mobile, acessibilidade e estados (loading, vazio, sucesso, erro, desabilitado, confirmação).

## 7. Decisões tomadas

- **Marca:** direção 6, “O que conta”.
- **Regulamento:** versão registrada como 2027.1. As interpretações aprovadas estão em `02-regulamento.md`.
- **Vários cursos.** O curso é escolhido no cadastro e define a carga exigida: 8 cursos, 120 h nos bacharelados e 90 h nos tecnológicos. A tabela de categorias é a mesma para todos (o PDF não diferencia por curso).
- **Limite estourado:** o estudante escolhe o que inativar (ver seção 3).
- O regulamento não traz mínimo por categoria nem limite por atividade, com exceção da categoria “Concursos”, que vale até 25 h por participação.
- **Cores:** o violeta-tinta #544CC0 fica para texto, links e botões principais. O violeta #7770D8 fica para números grandes e superfícies.
