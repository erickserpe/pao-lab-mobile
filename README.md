# PaoLab Mobile

> Diário pessoal e laboratório de panificação — a versão mobile (Android/iOS) do PaoLab, feita com React Native e Expo, com foco em uma experiência **offline-first** para uso direto na cozinha durante o preparo dos pães.

## Sobre o app

O **PaoLab** é um aplicativo mobile voltado para padeiros artesanais que praticam panificação com fermentação natural (sourdough) e outras técnicas artesanais. O objetivo é servir como um "diário de bordo" digital para cada fornada, permitindo registrar as condições de produção, acompanhar o clima do ambiente (que afeta diretamente a fermentação) e avaliar os resultados de cada receita ao longo do tempo — tudo funcionando offline, já que o padeiro nem sempre está com internet disponível na cozinha ou na padaria.

Com o PaoLab, o usuário consegue comparar fornadas diferentes, identificar padrões (por exemplo, se uma hidratação mais alta em dias mais quentes rendeu um miolo melhor) e evoluir suas receitas com base em dados reais, em vez de depender só da memória ou de anotações soltas em papel.

### Funcionalidades básicas (prioritárias)

- [x] Cadastro de um novo experimento/fornada (nome, categoria de pão, farinha, hidratação, tempo de fermentação, inoculação de levain)
- [x] Validação de hidratação dentro de uma faixa realista (50% a 100%)
- [x] Armazenamento local dos experimentos via SQLite (funciona offline)
- [x] Listagem do histórico de experimentos (Laboratório)
- [x] Marcar/desmarcar experimentos como favoritos
- [x] Painel com estatísticas gerais (total de fornadas, nota média)
- [x] Captura automática do clima atual (temperatura e umidade) via Open-Meteo
- [x] Avaliação sensorial detalhada por experimento (miolo, crosta, geral) — feita dentro do formulário da fornada, com estrelas de 1 a 5 (ver justificativa nas sprints)
- [x] Edição e exclusão de experimentos já cadastrados
- [x] Cadastro e seleção de farinhas específicas (marca, % de proteína) por experimento
- [x] **Nova:** busca e filtros no Laboratório (Todos, Favoritos e por categoria)
- [x] **Nova:** validação de todos os campos numéricos e obrigatórios, com a mensagem no próprio campo

### Funcionalidades adicionais (trabalhos futuros)

Nenhuma das funcionalidades adicionais entrou nesta versão. A prioridade foi fechar o MVP completo (todas as operações sobre a modelagem de dados) e aproximar o visual dos protótipos. As justificativas estão na seção "Planejamento de sprints".

- [ ] Conta de usuário (login, cadastro, recuperação de senha)
- [ ] Perfil do usuário (visualizar e editar)
- [ ] Tela de Configurações (unidades de medida, notificações, tema visual, sobre o app)
- [ ] Cálculo automático de sugestão de hidratação com base no clima do dia
- [ ] Gráficos de evolução (nota média ao longo do tempo, por categoria de pão)
- [ ] Fotos anexadas a cada experimento (registro visual do miolo/crosta)
- [ ] Exportação do histórico (PDF ou CSV) para compartilhar receitas
- [ ] Modo comparação entre dois experimentos lado a lado
- [ ] Notificações/lembretes de etapas da fermentação (ex: hora de dobrar a massa)

## Protótipos de tela

Os protótipos foram feitos em conjunto no **Figma** e no **Google Stitch**: o Stitch foi usado para gerar rapidamente as variações de tela em cima do design system próprio ("Tactile Editorial Craft" — paleta em tons terrosos, tipografia serifada Fraunces para títulos e monoespaçada Jetbrains Mono para medições técnicas), e o Figma para organizar, refinar e publicar o protótipo final.

Veja os protótipos interativos nos links abaixo:

- **Figma:** https://www.figma.com/design/cpvoitQcVrBi2hYD4pNeCO/pao-lab-moblie?node-id=0-1&t=B25dZncB7XvBx49H-1
- **Stitch (com interação entre as telas):** https://stitch.withgoogle.com/projects/12962388773360608146

**Bloco A — Autenticação**

1. Splash / Boas-vindas — onboarding explicando o app na primeira abertura
2. Login
3. Cadastro de Conta
4. Recuperar Senha

**Bloco B — Fluxo principal**

5. Painel — visão geral com clima da bancada, estatísticas e experimento favorito
6. Novo Experimento — formulário de cadastro de uma nova fornada
7. Sucesso ao Salvar — feedback de confirmação após o cadastro
8. Laboratório — histórico de experimentos com busca e filtros
9. Laboratório (vazio) — estado inicial, antes do primeiro cadastro
10. Detalhes do Experimento — ficha técnica completa de uma fornada específica
11. Confirmar Exclusão — diálogo de confirmação antes de apagar um registro
12. Aviso: Clima Indisponível — estado de erro quando o sensor de clima falha

**Bloco C — Farinhas e avaliação sensorial**

13. Lista de Farinhas
14. Cadastro de Farinha
15. Avaliação Sensorial detalhada (notas de geral, miolo e crosta)

**Bloco D — Perfil e configurações**

16. Ver Perfil
17. Editar Perfil
18. Configurações
19. Unidades de Medida
20. Notificações
21. Tema Visual
22. Sobre o App

## Modelagem do banco

O banco é **local**, implementado com **SQLite** através da biblioteca `expo-sqlite`, já que o app precisa funcionar offline (o padeiro registra fornadas na cozinha, nem sempre com internet disponível). Não há backend remoto nem sincronização em nuvem nesta fase do projeto.

O banco tem duas tabelas relacionais (`farinhas` e `experimentos`). Os dados de **clima** e de **avaliação sensorial** são armazenados como colunas `TEXT` em formato JSON dentro da própria tabela `experimentos`, em vez de tabelas separadas — a decisão foi por simplicidade, já que cada experimento tem exatamente um registro de clima e uma avaliação (relação 1:1), sem necessidade de consultas ou filtros por esses campos isoladamente.

```mermaid
erDiagram
    FARINHAS ||--o{ EXPERIMENTOS : "é usada em"

    FARINHAS {
        int id PK
        text nome
        text marca
        real proteina_pct
        text observacoes
    }

    EXPERIMENTOS {
        int id PK
        text nome
        text categoria
        text data
        int farinha_id FK
        int farinha_g
        int hidratacao_pct
        real fermentacao_horas
        real inoculacao_levain_pct
        text clima_json "JSON: { temperatura, umidade }"
        text avaliacao_json "JSON: { geral, miolo, crosta }"
        text observacoes
        int favorito
    }
```

### Evolução planejada

Conforme o app cresce (ver checklist e sprints abaixo), duas mudanças de modelagem estão previstas:

- Extrair `avaliacao_json` para uma tabela própria `avaliacoes` (1:1 com `experimentos`), quando a tela de avaliação sensorial detalhada for implementada — facilita consultas como "experimentos com nota de miolo acima de 4".
- Permitir múltiplas farinhas por experimento (blends), o que exigiria uma tabela associativa `experimento_farinhas` (N:N) no lugar da FK simples `farinha_id`.

## Planejamento de sprints

Situação final de cada sprint. As tarefas marcadas como **nova** não estavam previstas no Checkpoint 1 e surgiram durante o desenvolvimento.

| Sprint | Entregas | Status |
| ------ | -------- | ------ |
| CP1 | Documentação: README, protótipos, modelagem do banco e cronograma | ✅ Concluído |
| 1a | **Nova:** componentes reutilizáveis e dados fictícios (mocks) — PR #1 | ✅ Concluído |
| 1b | **Nova:** migração da navegação para Expo Router — PR #2 | ✅ Concluído |
| 1c | **Nova:** correções no `npm install` (versão do `react-dom`) e na umidade do clima — PRs #3 e #4 | ✅ Concluído |
| CP2 | Entrega parcial: telas navegáveis e README atualizado — PR #5 | ✅ Concluído |
| 2 | CRUD completo de fornadas: tela "Detalhes do Experimento", edição (reaproveitando o formulário) e exclusão com a tela "Confirmar Exclusão" | ✅ Concluído |
| 3 | Avaliação sensorial: notas de geral, miolo e crosta com estrelas de 1 a 5 | ✅ Concluído, com ajuste (ver abaixo) |
| 4 | Despensa de farinhas: listar, cadastrar, editar e excluir; escolha da farinha, da categoria e do levain no formulário; clima salvo na fornada | ✅ Concluído |
| 5 | Visual alinhado aos protótipos: fontes Fraunces e JetBrains Mono, "Experimento em Destaque" no Painel, busca e filtros no Laboratório | ✅ Concluído (parcial em relação ao Figma, ver abaixo) |
| 6 | Estados de borda: laboratório vazio, aviso de clima indisponível, farinha em uso, mensagens de erro nos campos | ✅ Concluído |
| 7 | Uma funcionalidade adicional (sugestão de hidratação por clima ou gráficos de evolução) | ❌ Não implementado (ver abaixo) |
| 8 | Build do APK com EAS, Release no GitHub, revisão do README | ✅ Concluído |
| — | Telas de conta (login, cadastro, recuperar senha), perfil e configurações (blocos A e D dos protótipos) | ❌ Não implementado (ver abaixo) |

### Justificativas

- **Avaliação sensorial sem tela própria e sem tabela `avaliacoes`:** as três notas ficaram dentro do formulário da fornada, em vez de uma tela separada como no protótipo C3. Assim o padeiro avalia tudo num passo só, o que fez mais sentido no uso real, na cozinha. Por isso a avaliação continua salva como JSON na própria tabela `experimentos` (relação 1:1), e a migração para a tabela `avaliacoes`, prevista no Checkpoint 1, não foi necessária. Os perfis aromáticos (chips de "acidez lática", "amendoado"...) do protótipo ficaram para uma versão futura.
- **Blends de farinhas (tabela N:N `experimento_farinhas`):** não implementado. Cada fornada continua com uma farinha base (`farinha_id`), o que cobre a maior parte dos pães registrados até agora; os blends ficam como evolução futura.
- **Login, perfil e configurações (blocos A e D):** o app é offline-first e guarda tudo num banco local do aparelho, sem servidor. Uma conta de usuário só faria sentido com sincronização em nuvem, que está fora do escopo do semestre. Por isso essas telas ficaram só no protótipo.
- **Funcionalidade adicional da sprint 7:** o tempo da sprint foi usado para completar o CRUD de farinhas e de fornadas, que eram requisitos do MVP e não estavam prontos no Checkpoint 2. A sugestão de hidratação por clima e os gráficos ficam como próximos passos.
- **Diferenças visuais em relação ao Figma:** as telas usam a paleta, as fontes e a estrutura dos protótipos, mas alguns detalhes ficaram mais simples, como as fotos das fornadas (o app não tem câmera nesta versão), o botão central flutuante da barra de abas e a tela de sucesso separada (substituída por um alerta com atalhos).

## Modelagem de dados: previsto x implementado

O esquema do banco é o mesmo previsto no Checkpoint 1: as tabelas `farinhas` e `experimentos`, com clima e avaliação em JSON. O que mudou foi o uso: no Checkpoint 2 a tabela `farinhas` não tinha telas e toda fornada usava a farinha nº 1. Agora as duas tabelas têm todas as operações.

| Operação | `experimentos` | `farinhas` |
| -------- | -------------- | ---------- |
| Criar | Novo Pão | Nova Farinha |
| Listar | Laboratório (com busca e filtros) e Painel | Despensa de Farinhas (com o total de fornadas de cada uma, via `LEFT JOIN`) |
| Ver | Ficha técnica (com a farinha da fornada) | Edição da farinha |
| Editar | Editar Registro (mesmo formulário do cadastro) | Toque na farinha da despensa |
| Excluir | Excluir Experimento, com confirmação | Ícone de lixeira, com confirmação; bloqueado se a farinha estiver em uso |
| Atualizar um campo | Favoritar/desfavoritar no Laboratório | — |

### Validações

| Campo | Regra |
| ----- | ----- |
| Nome da fornada | Obrigatório, mínimo 2 letras |
| Farinha base | Obrigatória (escolhida da despensa) |
| Farinha (g) | De 50 g a 5000 g |
| Hidratação | De 50% a 100% |
| Fermentação | De 1 h a 96 h |
| Levain | De 0% a 50% |
| Notas de geral, miolo e crosta | Obrigatórias, de 1 a 5 estrelas |
| Nome e marca da farinha | Obrigatórios |
| Proteína da farinha | De 5% a 20% (aceita vírgula, ex.: 13,5) |
| Excluir farinha | Bloqueado enquanto alguma fornada usar a farinha |

## Como executar

```bash
npm install
npx expo start
```

Depois é só abrir no Expo Go (Android/iOS) lendo o QR code, ou pressionar `a` para abrir no emulador Android. Na primeira execução o banco SQLite é criado e populado com fornadas e farinhas fictícias (`src/mocks/experimentos.ts`); para começar com o banco vazio, troque `SEED_MOCKS` para `false`.

## Build do APK

O APK de Android está disponível na página de [Releases](https://github.com/erickserpe/pao-lab-mobile/releases) do repositório. Para gerar de novo:

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

O perfil `preview` do `eas.json` gera um `.apk` que pode ser instalado direto no celular.

## Entrega final: o que mudou desde o Checkpoint 2

### Novas telas

| Rota | Arquivo | Tela |
| ---- | ------- | ---- |
| `/farinhas` | `app/farinhas/index.tsx` | **Despensa de Farinhas** — lista com proteína e uso em fornadas |
| `/farinhas/cadastro` | `app/farinhas/cadastro.tsx` | **Nova Farinha / Editar Farinha** — mesmo formulário, com `?id=` para editar |
| `/experimento/editar/[id]` | `app/experimento/editar/[id].tsx` | **Editar Fornada** — reaproveita o formulário do cadastro |

### Novos componentes

| Componente | O que faz | Onde é usado |
| ---------- | --------- | ------------ |
| `ExperimentoForm` | Formulário completo da fornada, com validação | Novo Pão, Editar Fornada |
| `ChipSelect` | Escolha de uma opção em chips (genérico em TypeScript) | Categoria e farinha no formulário, filtros do Laboratório |
| `ConfirmarModal` | Folha de confirmação para ações destrutivas | Excluir fornada, excluir farinha |
| `FarinhaCard` | Cartão de uma farinha na despensa | Despensa de Farinhas |

Componentes que ganharam recursos: `Estrelas` aceita `onChange` e vira campo de nota; `FormField` mostra `dica` e `erro`; `BotaoPrimario` ganhou as variantes `secundario` e `perigo`.

### Fluxo de trabalho no Git

Cada funcionalidade entrou na `main` por Pull Request, a partir de uma branch própria:

- `feat/farinhas` — despensa de farinhas
- `feat/formulario-completo` — formulário completo e validações
- `feat/editar-excluir-fornada` — edição e exclusão de fornadas
- `feat/visual-figma` — fontes e ajustes de visual
- `chore/build-apk` — configuração do build com EAS
- `docs/readme-final` — esta atualização do README

## Atualizações do Checkpoint 2

### Telas e navegação

O app usa **Expo Router** com roteamento baseado em arquivos:

| Rota                   | Arquivo                      | Tela                                                                    |
| ---------------------- | ---------------------------- | ----------------------------------------------------------------------- |
| `/`                    | `app/(tabs)/index.tsx`       | **Painel** — clima da bancada, estatísticas e fornadas recentes         |
| `/novo`                | `app/(tabs)/novo.tsx`        | **Novo Pão** — formulário de cadastro com validação de hidratação       |
| `/laboratorio`         | `app/(tabs)/laboratorio.tsx` | **Laboratório** — histórico completo, com favoritar                     |
| `/experimento/[id]`    | `app/experimento/[id].tsx`   | **Detalhes do Experimento** — ficha técnica e avaliação sensorial       |

- `app/_layout.tsx` (layout raiz): prepara o banco SQLite antes de montar a navegação e define um `Stack`; as abas ficam em `(tabs)` sem header próprio e os detalhes abrem por cima delas com o título "Detalhes do Experimento".
- `app/(tabs)/_layout.tsx`: define as `Tabs`, com `title` (título do header e rótulo da aba), ícones do Ionicons e as cores do tema.
- Navegação entre telas: pelas abas; com `router.push('/experimento/' + id)` ao tocar em um card (Painel e Laboratório); e com `router.navigate('/novo')` e `router.navigate('/laboratorio')` a partir de botões e do alerta de sucesso.

### Recursos dos módulos anteriores aplicados

- **Expo Router:** grupo de rotas `(tabs)`, `Stack` e `Tabs` nos `_layout.tsx`, rota dinâmica `[id]` lida com `useLocalSearchParams` e `useFocusEffect` para recarregar Painel e Laboratório sempre que a aba ganha foco (os números atualizam logo depois de cadastrar uma fornada).
- **Estilização com `StyleSheet`** e um tema centralizado em `src/constants/theme.ts` (paleta de tons terrosos do design system), usado por todas as telas e componentes.
- **Componentes do React Native:** `FlatList` para o histórico do Laboratório, `ScrollView` com `RefreshControl` (puxar para atualizar) no Painel, `Pressable` com feedback de toque, `Alert` para validação e confirmação.
- **Dados:** banco local com `expo-sqlite` (tabelas `farinhas` e `experimentos`) populado na primeira execução com dados fictícios de `src/mocks/experimentos.ts`; clima atual buscado na API **Open-Meteo** com `fetch` e timeout via `AbortController`.
- **TypeScript:** tipos do domínio em `src/types/bread.ts` (`Experimento`, `Farinha`, `ClimaData`, `AvaliacaoSensorial`) e `ExperimentoInput` derivado com `Omit<Experimento, 'id'>`.

### Boas práticas para componentes reutilizáveis

Os componentes ficam na pasta `components/`:

| Componente        | O que faz                                    | Onde é usado                         |
| ----------------- | -------------------------------------------- | ------------------------------------ |
| `BotaoPrimario`   | Botão de ação principal com estado desabilitado | Painel, Novo Pão                  |
| `ClimaCard`       | Temperatura e umidade, ou aviso de indisponível | Painel, Detalhes                  |
| `Estrelas`        | Nota exibida como estrelas                   | Detalhes                             |
| `ExperimentoCard` | Cartão de uma fornada na lista               | Painel, Laboratório                  |
| `FormField`       | Rótulo + campo de texto                      | Novo Pão (6 campos)                  |
| `StatCard`        | Métrica com valor grande e legenda           | Painel, Detalhes                     |

Conceitos aplicados:

- **Responsabilidade única:** cada componente faz uma coisa só (exibir uma métrica, um cartão, um campo). Eles não acessam o banco nem a API; recebem tudo por props, e quem busca os dados são as telas.
- **Props tipadas com TypeScript:** cada componente declara o tipo das suas props (ex.: `ExperimentoCardProps`, `StatCardProps`), então o editor avisa quando uma prop obrigatória falta ou tem o tipo errado.
- **Valores padrão para props opcionais:** `ClimaCard` (`titulo = 'Ambiente Atual'`), `Estrelas` (`total = 5`, `tamanho = 16`) e `BotaoPrimario` (`desabilitado = false`).
- **Comportamento configurável por props / callbacks:** `ExperimentoCard` recebe `onPress` e, opcionalmente, `onToggleFavorito`; no Laboratório a estrela favorita e desfavorita, no Painel ela é só informativa. O mesmo componente serve aos dois casos.
- **Estender as props nativas:** `FormField` aceita todas as props de um `TextInput` (`TextInputProps` + `...inputProps`) e mescla o `style` recebido com o padrão, então funciona tanto para campo numérico quanto para área de texto multilinha.
- **Composição:** as telas são montadas combinando componentes pequenos (ex.: a tela de Detalhes usa `StatCard`, `ClimaCard` e `Estrelas`).
- **Reaproveitamento (DRY) e estilo consistente:** antes, Painel e Laboratório repetiam o mesmo JSX e estilos do cartão e do clima; agora usam os mesmos componentes, e todos leem as cores de `COLORS`.

### Fluxo de trabalho no Git

Cada funcionalidade foi feita em uma branch própria e entrou na `main` por Pull Request:

- `feat/componentes-e-mocks` — componentes reutilizáveis e dados fictícios (PR #1)
- `feat/expo-router` — migração para Expo Router, layouts, abas e tela de detalhes
- `fix/instalacao-react-dom` — corrige o `npm install` em um clone novo
- `fix/umidade-clima-atual` — usa a umidade do momento atual no clima da bancada
- `docs/readme-checkpoint-2` — esta atualização do README
