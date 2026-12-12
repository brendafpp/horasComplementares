# Design System — Horas Complementares

Referência visual: canvas *Horas Complementares — explorações de logotipo*, pranchas “Design System — fundamentos” e “Design System — componentes”.
Este arquivo é a fonte dos tokens que vão para `tailwind.config.ts` e para `src/components/ui`.

## Marca

- Logotipo: direção 6, **“O que conta”**. É uma assinatura tipográfica em Space Grotesk; o “o” de *horas* é um gráfico de pizza violeta com um ponteiro lima.
- Versões: principal (horas / complementares / by Brenda Paiva), sobre grafite, compacta (ícone + nome) e ícone isolado (“o”).
- Assinatura “by Brenda Paiva”: aparece no login, na tela de carregamento, no rodapé e na base da navegação lateral. Não aparece no cabeçalho do dia a dia.
- Tamanho mínimo: assinatura completa a partir de 120 px; abaixo disso, versão compacta; abaixo de 24 px, só o “o”.

## Cores

| Token | Hex | Uso |
|---|---|---|
| `grafite` | #20202B | texto principal, bordas, estrutura |
| `grafite-700` | #3B3946 | parágrafos |
| `grafite-500` | #55525F | texto auxiliar (6,7:1 sobre off-white) |
| `grafite-300` | #8A8794 | bordas desabilitadas, hachuras |
| `areia` | #E7E3DA | trilhos de progresso, desabilitado |
| `off-white` | #F4F0E8 | fundo da aplicação |
| `papel` | #FBF9F4 | superfície de cards e campos |
| `violeta-tinta` | #544CC0 | botão primário, links, foco (6,1:1 com branco) |
| `violeta-tinta-hover` | #463FAA | hover e pressionado do primário |
| `violeta` | #7770D8 | números grandes, preenchimento de progresso, superfícies |
| `lavanda` | #B9B5F3 | etiquetas, gráficos, halo de foco de campo |
| `lavanda-claro` | #E6E4FB | linha selecionada, hover de lista |
| `lima` | #D6E65B | destaque, último registro, sucesso, categoria completa |
| `lima-hover` | #C7D84A | hover do botão de destaque |
| `lima-claro` | #EEF4C2 | fundo de sucesso |
| `alerta` | #F2A93B | categoria a partir de 80% do limite |
| `alerta-claro` | #FCE8C4 | fundo de alerta |
| `alerta-texto` | #7A4A05 | texto sobre alerta-claro |
| `erro` | #D8464B | marcador de erro |
| `erro-claro` | #FBDCDC | fundo de erro |
| `erro-texto` | #A8262B | mensagem de erro, botão de perigo |

Regras:
- **Nunca usar texto branco sobre lima.** O texto sobre lima é sempre grafite (12:1).
- **O violeta #7770D8 não leva texto pequeno.** Sobre off-white o contraste é de 3,6:1; para texto, use `violeta-tinta`.
- **Ordem das cores nos gráficos:** violeta-tinta, lavanda, lima, grafite e, por último, “Demais”, em hachurado. As 4 categorias com mais horas aparecem com nome; as outras entram agrupadas em “Demais”.

## Tipografia

| Token | Fonte | Tamanho / altura de linha |
|---|---|---|
| `display` | Space Grotesk 700, tracking −3 px | 80 / 76 (celular: 56 / 54) |
| `h1` | Space Grotesk 700 | 40 / 42 (celular: 30 / 34) |
| `h2` | Space Grotesk 700 | 28 / 32 |
| `h3` | Space Grotesk 500 | 20 / 24 |
| `body` | DM Sans 400 | 16 / 25 |
| `small` | DM Sans 400 | 14 / 21 |
| `caption` | DM Sans 400 | 13 / 18 (mínimo absoluto) |

- **Números:** `tabular-nums`, com vírgula decimal e “h” colado ao número: `12,5h`.
- **Campos:** fonte de 16 px, para o iOS não aplicar zoom ao tocar.

## Espaço, forma, profundidade e movimento

- **Espaçamento (base 4):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- **Cantos:** `sm` 4 (etiquetas), `md` 8 (botões, campos), `lg` 12 (cards, modais).
- **Bordas:** 2 px nos componentes, 3 px nos blocos de destaque. Tracejada indica desabilitado, inativo ou área de envio de arquivo.
- **Sombras:** sólidas, sem desfoque, sempre em grafite:
  - `sm` 2 2 0;
  - `md` 4 4 0;
  - `lg` 6 6 0.
  
  Ao pressionar, o elemento usa `translate(2px, 2px)` e passa para a sombra `sm`.
- **Movimento:**
  - rápido 120 ms (hover);
  - base 200 ms (menus, toasts);
  - lento 400 ms (painéis, modais);
  - progresso 700 ms (barras e contadores).
  
  A curva padrão é `cubic-bezier(.2,.8,.2,1)`. Com `prefers-reduced-motion`, as transições ficam instantâneas.
- **Foco:**
  - em botões e links: `outline` de 3 px em violeta-tinta, afastado 4 px;
  - em campos: borda violeta-tinta com halo lavanda de 3 px.

## Pontos de quebra

`sm` 640, `md` 768, `lg` 1024 (a navegação lateral aparece a partir daqui), `xl` 1280.

## Componentes (`src/components/ui`)

| Componente | Variantes e estados |
|---|---|
| `Button` | primário, destaque (lima, um por tela), secundário, perigo, texto · padrão, hover, pressionado, foco, desabilitado, carregando · altura mínima de 46 px (48 no celular); só ícone: 44 × 44 com `aria-label` |
| `Field` | texto, número, data, área de texto · rótulo sempre visível, ajuda, erro com `aria-invalid` e `aria-describedby` |
| `CategorySelect` | seletor com busca; cada opção mostra as horas livres no limite (âmbar se ≥ 80%, “completa” se cheia) |
| `RuleInput` | muda conforme `tipo_regra`: horas, quantidade (− / +), período (início e fim) ou nenhum campo (fixa) |
| `FileDrop` | vazio, arrastando, enviando (com progresso), enviado, erro · PDF, JPG ou PNG até 10 MB |
| `CalcResult` | realizado (grafite-500) → contabilizado (violeta-tinta), justificativa em passos numerados, barra da categoria depois do registro |
| `ProgressBar` | geral (segmentada a cada 10%) e por categoria: normal, perto do limite (≥ 80%, âmbar listrado), completa (lima) |
| `Tag` | categoria, com/sem comprovante, inativa, estimativa, sujeita ao NDE |
| `Modal` | título que diz o que acontece, consequência em números, ação segura pré-selecionada · Esc fecha · o foco fica preso no modal e volta ao botão que o abriu |
| `Toast` | sucesso (some em 5 s), erro (fica até fechar) · `role="status"` / `role="alert"` |
| `Notice` | alerta e informação, fixos na página |
| `Nav` | lateral no desktop (página atual em off-white, “Nova atividade” no topo) · barra inferior no celular com “+” central |
| `Skeleton` | brilho animado em areia; estático com movimento reduzido |
| `Loader` | o “o” se preenchendo (tela de carregamento e botões) |
| `EmptyState` | grade tracejada com uma célula lima, número grande, título, convite e botão de destaque |

## Tom das mensagens

- **Direto e com números:** “+4h na conta! Faltam 32,5h para fechar o curso.”
- **Os erros dizem o que aconteceu e o que fazer:** “A conexão caiu no meio do envio. A atividade foi salva, então é só tentar anexar o arquivo de novo.”
- **Limite atingido não é tratado como erro:** a categoria aparece como “completa”.
- **Sempre que fizer sentido, lembrar que é uma estimativa:** quem valida as horas é a instituição.
