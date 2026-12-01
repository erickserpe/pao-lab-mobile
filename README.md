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
- [ ] Avaliação sensorial detalhada por experimento (miolo, crosta, geral) com formulário próprio
- [ ] Edição e exclusão de experimentos já cadastrados
- [ ] Cadastro e seleção de farinhas específicas (marca, % de proteína) por experimento

### Funcionalidades adicionais (trabalhos futuros)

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

Cronograma em sprints semanais, revisado no Checkpoint 2. As prioridades seguem a checklist de "Funcionalidades básicas" acima; as funcionalidades adicionais só entram depois que o MVP estiver fechado e alinhado aos protótipos.

Durante o desenvolvimento surgiram tarefas que não estavam previstas no Checkpoint 1 (marcadas como **nova**): a extração de componentes reutilizáveis, o uso de dados fictícios para popular as telas e a migração da navegação para o Expo Router.

| Sprint | Semana(s)    | Entregas                                                                                                                                        | Status          |
| ------ | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| CP1    | —            | Documentação: README, protótipos, modelagem do banco e cronograma                                                                               | ✅ Concluído    |
| 1a     | —            | **Nova:** componentes reutilizáveis (`BotaoPrimario`, `ClimaCard`, `Estrelas`, `ExperimentoCard`, `FormField`, `StatCard`) e mocks — PR #1     | ✅ Concluído    |
| 1b     | —            | **Nova:** migração da navegação para Expo Router (`_layout` raiz com Stack, grupo de abas `(tabs)` e rota dinâmica `experimento/[id]`)          | ✅ Concluído    |
| 1c     | —            | **Nova:** correções — umidade do momento atual no clima da bancada e versão do `react-dom` para o `npm install` funcionar em um clone novo      | ✅ Concluído    |
| CP2    | —            | Entrega parcial: 4 telas navegáveis e estilizadas, populadas com dados fictícios, e este README atualizado                                     | ✅ Concluído    |
| 2      | Próxima      | CRUD completo: tela "Detalhes do Experimento" ✅ (somente leitura); falta editar e excluir (tela "Confirmar Exclusão")                          | 🔄 Em andamento |
| 3      | +1 semana    | Avaliação sensorial detalhada (tela própria, notas de geral/miolo/crosta) + migração de `avaliacao_json` para tabela `avaliacoes`               | ⏳ Planejado    |
| 4      | +1 semana    | Cadastro e seleção de farinhas; no formulário de novo experimento, permitir escolher categoria, farinha e % de levain e salvar o clima do dia | ⏳ Planejado    |
| 5      | +2 semanas   | Redesign da UI para alinhar com os protótipos do Figma (fontes Fraunces e JetBrains Mono, Painel, Novo Experimento, Laboratório)               | ⏳ Planejado    |
| 6      | +1 semana    | Estados de borda: laboratório vazio, aviso de clima indisponível, tratamento de erros e mensagens de feedback                                   | ⏳ Planejado    |
| 7      | +1 semana    | Uma funcionalidade adicional (a definir entre sugestão automática de hidratação por clima ou gráficos de evolução)                              | ⏳ Planejado    |
| 8      | +1 semana    | Testes manuais em dispositivo real/emulador, correções de bugs, revisão final do README e da documentação                                       | ⏳ Planejado    |

> Cronograma sujeito a ajuste conforme o andamento real do semestre; será revisado a cada checkpoint da disciplina.

## Como executar

```bash
npm install
npx expo start
```

Depois é só abrir no Expo Go (Android/iOS) lendo o QR code, ou pressionar `a` para abrir no emulador Android. Na primeira execução o banco SQLite é criado e populado com fornadas e farinhas fictícias (`src/mocks/experimentos.ts`); para começar com o banco vazio, troque `SEED_MOCKS` para `false`.

## Atualizações desde o último checkpoint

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
