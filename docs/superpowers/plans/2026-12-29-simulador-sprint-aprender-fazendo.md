# Simulador de Sprint: aprender fazendo. Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar a cada uma das 6 etapas do simulador uma ação curta, uma pergunta de checagem e um resumo final, e corrigir os problemas de interface do celular e do computador.

**Architecture:** O `simulador.js` atual (315 linhas, dados e desenho juntos) vira um conjunto de módulos pequenos em `src/scripts/simulador/`: dados do roteiro, ações, checagem e resumo. O arquivo `simulador.js` fica só com a casca (indicador de etapas, navegação, anel, teclado). Tudo continua montado com `textContent` e `createElement` (sem `innerHTML`), sem pacote novo.

**Tech Stack:** Astro estático, JS de navegador em módulos ES, CSS próprio mobile first, Playwright (`npm test`).

**Spec:** `docs/superpowers/specs/2026-12-29-simulador-sprint-aprender-fazendo-design.md`

## Global Constraints

- Plano gratuito, tudo no navegador. Sem login, sem coleta de dados, sem placar, sem ranking, sem salvar nada (estado só na memória da página).
- Nenhum pacote npm novo, nenhum CDN. CSP rígida: sem script inline, sem `onclick` (`tests/seguranca.spec.js` falha se houver).
- Mobile first: CSS base é o do celular (390 px); só acrescenta com `@media(min-width:...)`. Alvos de toque de pelo menos 44 px. Sem rolagem lateral em 390 px (e em 320 px).
- Paleta e fonte do site: navy `#092140`, coral `#BF452A`, `#D99789`, `#F2C5BB`, fundo `#F2F2F2`; Bricolage Grotesque.
- Conteúdo fiel ao Guia do Scrum 2020. O exemplo (reduzir turnover na equipe de vendas) fica rotulado "Exemplo ilustrativo"; capacidade e esforço são fictícios e declarados assim.
- No Daily não há "3 perguntas". Na Retrospectiva as categorias são "Funcionou" e "Atrapalhou".
- Errar uma checagem nunca bloqueia o avanço.
- Nomes de papéis na tela: "Product Owner", "Agile Master", "Time de desenvolvimento". O resumo final traz a equivalência com o Guia ("Scrum Master", "Developers").
- Acessibilidade mantida: setas do teclado entre etapas, `aria-live` na devolutiva, foco visível, `prefers-reduced-motion`.
- Textos em português do Brasil, frases diretas, sem moldes de IA ("não é X, é Y", listas de três por efeito).
- Só branch, PR e testes; nada vai para a `main` sem a aprovação da Vic para aquele PR.
- Commits terminam com `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; o corpo do PR termina com `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.

## Review Focus

1. Teclado: seta direita/esquerda com o foco numa opção de checagem ou numa ação não pode avançar de etapa sozinha.
2. Voltar a uma etapa já respondida: as escolhas anteriores aparecem marcadas, sem apagar.
3. Estouro de capacidade no Planning (marcar tudo = 26 pontos contra 18): aviso claro e o aluno ainda pode seguir.
4. Tela de 320 px: nenhuma rolagem lateral em nenhuma etapa nem no resumo.
5. "Recomeçar" no resumo limpa todas as escolhas e volta à etapa 1; clique duplo rápido em "Avançar" não pula etapa.

---

## Mapa de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `src/scripts/simulador/dom.js` | `el`, `svg`, `icone` (movidos do `simulador.js`). |
| `src/scripts/simulador/roteiro.js` | Todo o texto e os dados: papéis, 6 etapas, ações, checagens, equivalências. |
| `src/scripts/simulador/checagem.js` | Monta a pergunta de checagem e a devolutiva. |
| `src/scripts/simulador/acoes.js` | Monta a ação de cada etapa e gera a linha do resumo. |
| `src/scripts/simulador/resumo.js` | Monta a tela de resumo final. |
| `src/scripts/simulador.js` | Casca: indicador, anel, navegação, teclado, estado. |
| `src/pages/simulador-sprint/index.astro` | Tira o filtro; atualiza textos que citavam o filtro. |
| `src/styles/simulador.css` | Indicador, barra de navegação fixa, anel maior, componentes novos. |
| `tests/simulador.spec.js` | Testes novos do simulador. |

## Contrato do DOM (os testes dependem disto)

- `#indicador`: texto `Etapa N de 6 · <nome da etapa>`; na tela de resumo, `Resumo do ciclo`.
- `#passos` contém 6 botões `.passo` com `data-i` de 0 a 5; o atual tem `aria-current="step"`.
- `#etapa-corpo` contém, nesta ordem: `.acao[data-acao="<chave>"]`, `.checagem`, `.papeis`. As chaves são `backlog`, `planning`, `sprintBacklog`, `daily`, `review`, `retro`.
- `.checagem` contém `.pergunta` e botões `.opcao` (3); ao clicar, o botão ganha `.certa` ou `.errada`, a certa é sempre destacada e aparece `.devolutiva[role="status"]`.
- `.acao` contém `.devolutiva[role="status"]` que aparece quando a ação é concluída (texto muda por ação).
- `#voltar` e `#avancar` ficam dentro de `.nav`. Na etapa 6, `#avancar` diz `Ver resumo →`. No resumo, `#recomecar`.
- `#resumo` existe só na tela final.
- Estado: `estado = { atual: number, escolhas: Record<string, unknown>, checagens: Record<string, number> }`. `atual === 6` é o resumo.

---

### Task 1: Casca nova (indicador, navegação fixa, anel maior, sem filtro)

**Files:**
- Create: `src/scripts/simulador/dom.js`, `tests/simulador.spec.js`
- Modify: `src/scripts/simulador.js`, `src/pages/simulador-sprint/index.astro`, `src/styles/simulador.css`
- Commit também: `docs/superpowers/specs/2026-12-29-simulador-sprint-aprender-fazendo-design.md` e este plano.

**Interfaces:**
- Produces: `dom.js` exporta `el(tag: string, attrs?: object, ...filhos): HTMLElement`, `svg(tag: string, attrs?: object): SVGElement`, `icone(chave: string): SVGElement` (mesmos corpos de hoje). `simulador.js` expõe o estado `estado` e a função `desenhar()` internamente; as tarefas seguintes encaixam `.acao`, `.checagem` e o resumo dentro de `desenhar()`.

- [ ] **Step 1: Criar a branch** `feat/simulador-aprender-fazendo` a partir da `main` atualizada.
- [ ] **Step 2: Escrever os testes que falham** em `tests/simulador.spec.js` (viewport de 390 px, depois 1280 px):
  - `sem rolagem lateral em 390 px e 320 px`: `document.documentElement.scrollWidth <= innerWidth` em cada uma das 6 etapas (clicando em cada `.passo`).
  - `filtro de papéis não existe`: `#filtro-papeis` e `.chip-papel` com contagem 0.
  - `indicador mostra a etapa atual`: abre a página e espera `#indicador` com `Etapa 1 de 6 · Product backlog`; depois de `#avancar`, `Etapa 2 de 6 · Sprint planning`.
  - `6 marcadores cabem em 390 px`: os 6 `.passo` visíveis, cada um com largura e altura de pelo menos 44 px, todos com `right <= 390`.
  - `Avançar aparece sem rolar a página inteira em 390 px`: depois de `scrollTo(0, 0)`, rola até o fim do painel e confere que `#avancar` está dentro da janela (`boundingClientRect.bottom <= innerHeight`) com a barra sticky (`position: sticky` em `.nav` abaixo de 960 px).
  - `rótulos do anel têm pelo menos 14 px em 1280 px`: `getComputedStyle(.passo-txt).fontSize >= 14` e `.anel-box` com largura de 520 px.
  - `setas do teclado trocam de etapa`: `ArrowRight` leva de 1 a 2; `ArrowLeft` volta.
- [ ] **Step 3: Rodar `npx playwright test simulador` e ver falhar** (esperado: falhas em filtro, indicador e marcadores).
- [ ] **Step 4: Extrair** `el`, `svg` e `icone` (e o objeto `ICONES`) para `simulador/dom.js` e importar no `simulador.js`. Sem mudar comportamento.
- [ ] **Step 5: Reestruturar** `index.astro`: remover `.filtro-bloco`; acrescentar `<p id="indicador" class="indicador">` acima de `#passos`; trocar os três cartões "Papéis claros" para falar de "quem faz o quê em cada etapa" (sem citar filtro) e o primeiro/terceiro para citar ação e checagem em cada etapa. Atualizar a `descricao` da página só se citar o filtro.
- [ ] **Step 6: Reescrever em `simulador.js`** a função `desenhar()` e o estado para o novo `estado = { atual, escolhas: {}, checagens: {} }`; remover `estado.papel`, `envolve()`, o bloco do filtro e `TEXTO_FILTRO`. `#passos` vira lista de 6 botões numerados (número dentro do círculo, nome acessível = nome da etapa); atualizar `#indicador` e `#status` a cada `desenhar()`. Manter anel e `fatias` só ≥ 960 px; rótulos do anel com 14 px.
- [ ] **Step 7: CSS** (mobile first): `.passos` em linha com 6 marcadores de 44 px que cabem em 320 px (reduzir `gap`), `.nav` com `position: sticky; bottom: 0; background: #fff; box-shadow` abaixo de 960 px e estática a partir de 960; ≥ 960 px `.layout` com `grid-template-columns: 520px minmax(0,1fr)` e `.passo-txt` de 14 px com largura de 120 px; remover regras de `.filtro-*` e `.chip-papel`.
- [ ] **Step 8: Rodar `npx playwright test simulador navegacao mobile seguranca` e ver passar.**
- [ ] **Step 9: Commit** `feat: nova casca do simulador (indicador, navegação fixa, anel maior, sem filtro)`.

---

### Task 2: Roteiro em dados e componente de checagem

**Files:**
- Create: `src/scripts/simulador/roteiro.js`, `src/scripts/simulador/checagem.js`
- Modify: `src/scripts/simulador.js`, `src/styles/simulador.css`, `tests/simulador.spec.js`

**Interfaces:**
- Consumes: `el`, `icone` de `dom.js`; `estado` de Task 1.
- Produces: `roteiro.js` exporta `PAPEIS`, `NIVEL`, `ROTULO`, `EQUIVALENCIAS: [string, string][]` (`["Agile Master", "Scrum Master"]`, `["Time de desenvolvimento", "Developers"]`, `["Product Owner", "Product Owner"]`) e `ETAPAS: Etapa[]`, com `Etapa = { chave, tipo, cor, curto, icone, titulo, intro: string, papeis: [id, nivel, nota][], checagem: Checagem }` e `Checagem = { pergunta: string, opcoes: { texto: string, certa: boolean, porque: string }[] }` (3 opções, exatamente 1 certa). `checagem.js` exporta `montarChecagem(etapa: Etapa, estado: Estado, aoResponder: () => void): HTMLElement`.
- Os 6 textos de pergunta e a opção certa vêm do roteiro aprovado do spec: Product backlog → "Quem decide a ordem do Product Backlog?" (certa: Product Owner); Planning → "Quem decide quantos itens cabem na sprint?" (Time de desenvolvimento); Sprint backlog → "O Sprint backlog pode mudar durante a sprint?" (Sim, o time ajusta conforme aprende); Daily → "Qual é o objetivo do Daily?" (inspecionar o progresso rumo à Sprint Goal e adaptar o plano); Review → "O que sai da Review?" (adaptações para o futuro, como ajustes no Product Backlog); Retrospectiva → "Qual é o foco da Retrospectiva?" (melhorar qualidade e eficácia do time). As duas erradas de cada uma são as do spec; o campo `porque` de cada opção explica em uma frase, apoiada no Guia do Scrum 2020.

- [ ] **Step 1: Escrever os testes que falham:**
  - `cada etapa tem uma checagem com 3 opções`: em cada uma das 6 etapas, `.checagem .opcao` tem contagem 3.
  - `resposta certa destaca e explica`: clica na opção certa da etapa 1 (lê pelo texto "Product Owner") e espera `.opcao.certa` e `.devolutiva` visível com texto não vazio.
  - `resposta errada explica e mostra a certa`: clica numa errada da etapa 1; a clicada ganha `.errada`, a certa ganha `.certa`, `.devolutiva` visível; `#avancar` continua habilitado e clicar leva à etapa 2.
  - `resposta é mantida ao voltar`: responde na etapa 1, avança, volta; a mesma opção continua com a classe e a devolutiva aparece (Review Focus 2).
  - `teclas de seta não trocam de etapa com foco numa opção`: foca `.opcao`, pressiona `ArrowRight`; `#indicador` continua na mesma etapa (Review Focus 1).
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Criar `roteiro.js`** movendo `PAPEIS`, `NIVEL`, `ROTULO` e a lista `ETAPAS` atual (texto de introdução em `intro`, o `corpo()` antigo sai: os conteúdos dele são reaproveitados pelas ações na Task 3 a 5), e acrescentar `EQUIVALENCIAS` e `checagem` de cada etapa.
- [ ] **Step 4: Implementar `montarChecagem`**: botões `.opcao` (min-height 44 px) com `aria-pressed`; ao clicar, grava `estado.checagens[etapa.chave] = indice`, marca `.certa`/`.errada`, mostra `.devolutiva` com `porque` da opção clicada e, se errou, o texto da certa; chama `aoResponder`. Ao montar com resposta já gravada, restaura o visual.
- [ ] **Step 5: Em `simulador.js`**, `desenhar()` monta `.checagem` abaixo da ação (a ação vem na Task 3) e ajusta o ouvinte de teclado: ignora `ArrowLeft/ArrowRight` quando `ev.target.closest(".acao, .checagem")`.
- [ ] **Step 6: CSS** de `.checagem`, `.pergunta`, `.opcao` (borda, 44 px, estados `.certa` em navy com marca e `.errada` em coral claro, ambos com texto e ícone além de cor), `.devolutiva` (fundo `#F2F2F2`, borda à esquerda navy).
- [ ] **Step 7: Rodar `npx playwright test simulador seguranca` e ver passar.**
- [ ] **Step 8: Commit** `feat: roteiro em dados e checagem com devolutiva`.

---

### Task 3: Ações das etapas 1 e 2 (ordenar backlog; capacidade e meta)

**Files:**
- Create: `src/scripts/simulador/acoes.js`
- Modify: `src/scripts/simulador/roteiro.js` (dados das ações), `src/scripts/simulador.js`, `src/styles/simulador.css`, `tests/simulador.spec.js`

**Interfaces:**
- Consumes: `el` de `dom.js`; `estado` de Task 1.
- Produces: `acoes.js` exporta `montarAcao(chave: string, estado: Estado, aoConcluir: () => void): HTMLElement` (devolve `.acao[data-acao=chave]`) e `linhaResumo(chave: string, estado: Estado): string` (frase curta sobre o que o aluno fez, ou "Você não fez esta ação." se vazio). Estruturas gravadas: `estado.escolhas.backlog = { topo: string }`; `estado.escolhas.planning = { itens: string[], meta: string }`.
- `roteiro.js` ganha `ACOES: Record<chave, dados>`. Valores:
  - `backlog`: contexto "Product Goal do exemplo: reduzir a saída de vendedores neste semestre."; 5 itens fora de ordem (o item "Reduzir turnover na equipe de vendas" em 4º lugar): Reduzir turnover na equipe de vendas; Estruturar plano de carreira comercial; Aplicar pesquisa de clima organizacional; Criar trilha de onboarding para vendas; Programa de reconhecimento entre pares. Cada item sobe e desce com botões `.sobe` e `.desce` (aria-label "Subir <nome>" / "Descer <nome>"); botão `.confirmar` "Confirmar ordem". A devolutiva diz qual item está no topo e por que o item ligado ao Product Goal é "Reduzir turnover na equipe de vendas"; se o topo for outro, diz que o item ajuda, mas o ligado diretamente ao objetivo é o de turnover. Texto fixo: "Ordenar o Product Backlog é responsabilidade do Product Owner."
  - `planning`: capacidade 18 pontos ("Exemplo ilustrativo: a sprint anterior entregou 18 pontos"); itens com esforço: Reduzir turnover na equipe de vendas 8; Estruturar plano de carreira comercial 8; Aplicar pesquisa de clima organizacional 5; Criar trilha de onboarding para vendas 5. Os itens são botões `aria-pressed`; a soma aparece em `.soma` ("Selecionado: N de 18 pontos"); acima de 18 aparece `.aviso` ("Passou da capacidade: o time não consegue entregar tudo com qualidade."), mas nada é bloqueado (Review Focus 3). Depois, escolha da Sprint Goal em 3 botões de rádio-visual (`.meta-opcao`): "Mapear as causas do turnover entrevistando os últimos 10 colaboradores desligados." (certa), "Agendar entrevistas, realizar entrevistas e montar a planilha." (lista de tarefas), "Fazer tudo o que está no backlog." (sem foco). Devolutiva ao confirmar: quem seleciona são os Developers em conversa com o PO; a Sprint Goal explica por que a sprint vale a pena.

- [ ] **Step 1: Escrever os testes que falham:**
  - `backlog: botões sobem e descem itens`: em `[data-acao="backlog"]`, clica `.sobe` do 4º item três vezes; o primeiro `li` passa a ser "Reduzir turnover…". O primeiro item não tem `.sobe` habilitado; o último não tem `.desce` habilitado.
  - `backlog: confirmar mostra devolutiva`: com turnover no topo, `.confirmar` mostra `.devolutiva` mencionando "Product Goal"; com outro item no topo, a devolutiva contém "ajuda" e continua dizendo qual item se liga ao objetivo.
  - `planning: soma e aviso`: marca os 4 itens: `.soma` diz "26 de 18" e `.aviso` visível (Review Focus 3); desmarca para 8: `.aviso` some; `#avancar` está sempre habilitado.
  - `planning: escolha de meta`: escolhe a opção da lista de tarefas; `.devolutiva` explica que lista de tarefas não é meta.
  - `escolhas persistem ao voltar` para as duas ações.
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Implementar `montarAcao` para `backlog` e `planning`** em `acoes.js` (reordenar trocando posições no array e redesenhando a lista, devolvendo o foco ao botão que o aluno acabou de usar) e `linhaResumo` para as duas chaves. Gravar em `estado.escolhas` a cada mudança.
- [ ] **Step 4: Encaixar** em `desenhar()`: `corpo.replaceChildren(intro, montarAcao(...), montarChecagem(...), papeisHtml(...))`. A `intro` é o parágrafo de abertura de cada etapa.
- [ ] **Step 5: CSS** de `.acao`, `.ordem` (linha com nome e dois botões de 44 px), `.soma`, `.aviso` (fundo `#F2C5BB`, texto navy), `.meta-opcao`.
- [ ] **Step 6: Rodar `npx playwright test simulador mobile seguranca` e ver passar.**
- [ ] **Step 7: Commit** `feat: ações das etapas Product backlog e Sprint planning`.

---

### Task 4: Ações das etapas 3 e 4 (tarefas da meta; ajuste no Daily)

**Files:**
- Modify: `src/scripts/simulador/acoes.js`, `src/scripts/simulador/roteiro.js`, `src/styles/simulador.css`, `tests/simulador.spec.js`

**Interfaces:**
- Consumes: `montarAcao`, `linhaResumo` e o formato de `ACOES` da Task 3.
- Produces: `estado.escolhas.sprintBacklog = { vinculadas: string[], feitas: string[] }`; `estado.escolhas.daily = { [dia: string]: number }` (índice da opção escolhida por dia).
- Dados em `ACOES`:
  - `sprintBacklog`: 6 tarefas; as 4 da meta (com horas, como hoje): Criar roteiro de entrevista 2h; Agendar 10 entrevistas 3h; Realizar entrevistas 8h; Consolidar respostas em planilha 4h; 2 distratoras: Aplicar pesquisa de clima organizacional 6h; Redesenhar o plano de carreira comercial 12h. Passo 1: o aluno marca quais ajudam a atingir a Sprint Goal "Mapear as causas do turnover…"; botão `.confirmar`; devolutiva diz quais marcou certo e quais ficaram fora, e que "Sprint backlog = Sprint Goal + itens escolhidos + plano para entregar". Passo 2 (depois de confirmar): lista das 4 tarefas certas para marcar como feitas, como hoje, com `aria-pressed`.
  - `daily`: três situações com 3 opções cada (uma melhor, com `porque`). Dia 2: "Roteiro pronto. Começo a agendar as entrevistas hoje." (melhor: manter o plano e agendar hoje; outras: parar para refazer o roteiro; cancelar os próximos Dailys). Dia 5: "3 entrevistas foram remarcadas." (melhor: reagendar nas próximas 24 horas e antecipar a consolidação do que já foi feito; outras: esperar o fim da sprint; reduzir a meta sem conversar com o Product Owner). Dia 8: "Travado: falta a agenda do RH para fechar as 2 últimas entrevistas." (melhor: pedir a agenda hoje e reordenar as tarefas para avançar no que não depende dela; outras: esperar a agenda chegar; adiar a meta para a próxima sprint). Texto fixo da devolutiva do Daily: "O Daily tem 15 minutos, é dos Developers, olha o progresso rumo à Sprint Goal e termina com um plano para o próximo dia de trabalho. O Guia do Scrum 2020 não prescreve perguntas fixas: o time escolhe a técnica." Abas de dia mantêm `role="tablist"` como hoje.

- [ ] **Step 1: Escrever os testes que falham:**
  - `sprint backlog: separa tarefas da meta`: marca as 2 distratoras e 2 certas, confirma; devolutiva menciona as certas e as que ficaram fora; depois de confirmar aparecem as 4 tarefas certas e clicar numa muda `aria-pressed` para `true`.
  - `sprint backlog: confirmar sem marcar nada` não quebra e mostra devolutiva.
  - `daily: três dias com 3 opções`: ao trocar de aba `Dia 2`, `Dia 5`, `Dia 8`, cada painel mostra 3 `.opcao-dia`; escolher a melhor mostra devolutiva com "Sprint Goal"; escolher outra mostra o `porque` e destaca a melhor.
  - `daily: setas dentro da tablist não trocam de etapa` (já existia a exceção `[role=tablist]`; manter).
  - `daily: não cita 3 perguntas`: o texto da etapa não contém "o que fiz ontem".
  - `escolhas persistem ao voltar` para as duas ações.
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Implementar `montarAcao` e `linhaResumo` para `sprintBacklog` e `daily`.**
- [ ] **Step 4: CSS** de `.tarefa-escolha` (caixa de seleção visível, 52 px), `.opcao-dia` (mesmo estilo de `.opcao`).
- [ ] **Step 5: Rodar `npx playwright test simulador mobile seguranca` e ver passar.**
- [ ] **Step 6: Commit** `feat: ações das etapas Sprint backlog e Daily`.

---

### Task 5: Ações das etapas 5 e 6 (comentários na Review; cartões na Retrospectiva)

**Files:**
- Modify: `src/scripts/simulador/acoes.js`, `src/scripts/simulador/roteiro.js`, `src/styles/simulador.css`, `tests/simulador.spec.js`

**Interfaces:**
- Consumes: formato de `ACOES`, `montarAcao`, `linhaResumo`.
- Produces: `estado.escolhas.review = { viram: string[] }`; `estado.escolhas.retro = { cartoes: Record<string, "funcionou" | "atrapalhou">, melhoria: string }`.
- Dados:
  - `review`: texto de abertura com a entrega do exemplo ("8 de 10 entrevistas concluídas. Causas encontradas: falta de plano de carreira, remuneração abaixo do mercado e gestor pouco presente."). 3 comentários dos stakeholders: "Aprofundar a causa 'gestor pouco presente' na próxima sprint."; "Trocar o relatório por um painel de acompanhamento."; "Contratar mais 5 vendedores já." O aluno marca quais viram item no Product Backlog (botões `aria-pressed`) e confirma. Devolutiva por comentário (não há gabarito único): o 1º liga-se ao Product Goal; o 2º pode virar item de menor prioridade; o 3º foge do Product Goal atual e do que a sprint tratou. Fecho: "A Review é uma sessão de trabalho, não só uma apresentação, e o resultado pode ajustar o Product Backlog."
  - `retro`: 6 cartões, 3 "funcionou" e 3 "atrapalhou": Entrevistas presenciais deram respostas mais ricas que um formulário (funcionou); Roteiro pronto já no dia 2 (funcionou); O Daily curto ajudou a reagendar rápido (funcionou); A agenda do RH atrasou 2 entrevistas (atrapalhou); 3 entrevistas foram remarcadas (atrapalhou); Consolidar a planilha levou mais do que as 4h estimadas (atrapalhou). Cada cartão tem dois botões `.cat[data-cat="funcionou"]` e `.cat[data-cat="atrapalhou"]` (44 px) e mostra a escolha do aluno; ao classificar os 6, aparece a escolha da melhoria entre 3: "Alinhar a agenda com o RH antes de a sprint começar." (melhor), "Fazer mais reuniões de acompanhamento.", "Aumentar a meta da próxima sprint." Devolutiva: a melhor se liga ao problema que mais atrasou a sprint; e "As melhorias de maior impacto podem entrar já no Sprint Backlog da próxima sprint."

- [ ] **Step 1: Escrever os testes que falham:**
  - `review: marcar e confirmar`: marca o 1º e o 2º comentário, confirma; `.devolutiva` menciona "Product Goal" e "sessão de trabalho".
  - `review: confirmar sem marcar nada` mostra devolutiva e não quebra.
  - `retro: 6 cartões`: classifica os 6 (clique em `.cat`); só então aparece a escolha de melhoria (3 opções); escolher a melhor mostra devolutiva mencionando "Sprint Backlog".
  - `retro: reclassificar um cartão` troca a escolha sem duplicar.
  - `escolhas persistem ao voltar` para as duas ações.
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Implementar `montarAcao` e `linhaResumo` para `review` e `retro`.**
- [ ] **Step 4: CSS** de `.cartao` (linha com texto e dois botões `.cat`, selecionado em navy ou coral com texto).
- [ ] **Step 5: Rodar `npx playwright test simulador mobile seguranca` e ver passar.**
- [ ] **Step 6: Commit** `feat: ações das etapas Sprint review e Retrospectiva`.

---

### Task 6: Resumo final, recomeço e fechamento

**Files:**
- Create: `src/scripts/simulador/resumo.js`
- Modify: `src/scripts/simulador.js`, `src/styles/simulador.css`, `tests/simulador.spec.js`, `CLAUDE.md` (uma linha na lista de arquivos com `src/scripts/simulador/`)

**Interfaces:**
- Consumes: `ETAPAS`, `EQUIVALENCIAS`, `PAPEIS` de `roteiro.js`; `linhaResumo` de `acoes.js`; `estado`.
- Produces: `montarResumo(estado: Estado, aoRecomecar: () => void): HTMLElement` (elemento `#resumo`). Seção por etapa com o nome, a frase "o que a etapa faz no ciclo" (do `intro`), a linha `linhaResumo` e "Checagem: certa/errada/não respondida"; quadro "Quem conduz o quê" com os três papéis; bloco "Termos do Guia do Scrum 2020" com `EQUIVALENCIAS`; botão `#recomecar`.

- [ ] **Step 1: Escrever os testes que falham:**
  - `última etapa leva ao resumo`: na etapa 6 `#avancar` diz "Ver resumo →"; ao clicar, `#resumo` aparece, `#indicador` diz "Resumo do ciclo" e `#avancar` não existe mais (ou fica oculto).
  - `resumo traz as 6 etapas e a equivalência de termos`: 6 seções e o texto "Scrum Master" e "Developers" presentes.
  - `resumo reflete o que o aluno fez`: responde uma checagem certa na etapa 1 e confere "certa" no resumo; etapas sem resposta dizem "não respondida".
  - `recomeçar limpa tudo` (Review Focus 5): clica `#recomecar`; `#indicador` volta a "Etapa 1 de 6"; as opções da etapa 1 estão sem `.certa`/`.errada`; a ordem do backlog volta à original.
  - `clique duplo em Avançar não pula etapa`: `dblclick` em `#avancar` na etapa 1 deixa o indicador em exatamente `Etapa 2 de 6` (a segunda ativação é ignorada por 250 ms após cada mudança).
  - `sem rolagem lateral no resumo em 390 px e 320 px` (Review Focus 4).
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Implementar `resumo.js` e o passo "resumo" em `simulador.js`** (`estado.atual === 6`), com o recomeço zerando `estado.escolhas` e `estado.checagens`, e a proteção contra ativação dupla de `#avancar` (ignora cliques repetidos por 250 ms).
- [ ] **Step 4: Remover do `simulador.js`** qualquer resto do filtro e do `corpo()` antigo; conferir que o arquivo ficou só com a casca.
- [ ] **Step 5: Rodar a suíte completa** (`npx playwright test`): tudo verde, incluindo `navigation`, `mobile`, `seguranca` e o novo `simulador`.
- [ ] **Step 6: Conferir no navegador, em 390 px e 1280 px, as 6 etapas e o resumo**, com capturas de tela para a Vic revisar (Chrome via Playwright, a partir de `dist/`).
- [ ] **Step 7: Commit** `feat: resumo final do simulador e recomeço`; **abrir o PR** `feat: simulador de sprint com ação e checagem em cada etapa` e esperar o CI. Não fazer merge: pedir a aprovação da Vic para aquele PR.

---

## Auto-revisão

- **Cobertura do spec:** indicador, navegação fixa, anel maior, remoção do filtro e das cores fora da paleta (Task 1); checagem em todas as etapas e devolutiva sem bloquear (Task 2); as 6 ações (Tasks 3 a 5); resumo, equivalência de termos e recomeço (Task 6); acessibilidade, CSP e mobile nas restrições globais e nos testes.
- **Consistência de tipos:** `estado`, `montarAcao`, `linhaResumo`, `montarChecagem` e `montarResumo` têm a mesma assinatura em todas as tarefas; `estado.atual === 6` é o resumo em Task 1 e Task 6.
- **Proporção:** o plano descreve contratos, dados exatos do roteiro e testes; os corpos das funções ficam com quem implementa.
