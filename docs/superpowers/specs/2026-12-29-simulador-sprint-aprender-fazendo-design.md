# Simulador de Sprint: aprender fazendo

Data: 29/12/2026. Status: roteiro aguardando aprovação da Vic. Nada foi construído.

## Intenção e por quê

O simulador existe para que um aluno entenda o ciclo da sprint. Hoje ele é uma leitura guiada: seis telas de texto, com interação só no Sprint backlog (marcar tarefas) e no Daily (trocar de dia). A Vic acha que a interface e a experiência podem melhorar. O ganho de aprendizagem vem de dar ao aluno uma decisão curta em cada etapa e uma checagem de entendimento, e o ganho de interface vem de corrigir os problemas encontrados na auditoria de 29/12/2026.

Quem usa: o aluno, no celular ou no computador, sozinho ou na aula. A Vic não especificou se projeta na sala; o desenho vale para os dois e nada nele depende de projetor.

Saída esperada do aluno: conseguir explicar, com as próprias palavras, o que acontece em cada etapa, quem conduz e como uma etapa alimenta a seguinte.

## Metas, não metas e antimetas

Metas
- Cada uma das 6 etapas tem uma ação curta (menos de 1 minuto) e uma pergunta de checagem com devolutiva.
- Interface que funciona no celular de 390 px sem rolagem lateral e sem precisar rolar a página inteira para achar "Avançar".
- Conteúdo fiel ao Guia do Scrum 2020, com um exemplo ilustrativo identificado como tal.
- Fim do ciclo com um resumo do que o aluno viu e decidiu.

Não metas
- Sem login, sem coleta de dados, sem placar, sem ranking, sem salvar progresso (tudo na memória da página).
- Sem biblioteca nova (nenhum pacote npm novo, nenhum CDN).
- Sem cenário com consequências nem papéis jogáveis (isso seria a abordagem C, adiada).

Antimetas (seria falha mesmo que "funcione")
- Ensinar algo que o Guia do Scrum não diz, como se fosse regra do Scrum.
- Tom de prova: o aluno errar uma checagem nunca bloqueia o avanço.
- Perder o que já funciona: teclado (setas), leitor de tela, CSP rígida.

## Restrições

- Plano gratuito, tudo no navegador (já é assim).
- CSP rígida do site: sem script inline, sem `onclick`, sem CDN. `tests/seguranca.spec.js` falha se houver.
- Mobile first: CSS começa no celular (390 px), alvos de toque de 44 px ou mais, sem rolagem lateral.
- Paleta e fonte do site (navy `#092140`, coral `#BF452A`, `#D99789`, `#F2C5BB`, fundo `#F2F2F2`; Bricolage Grotesque).
- Arquivos envolvidos: `src/pages/simulador-sprint/index.astro`, `src/scripts/simulador.js`, `src/styles/simulador.css`. A página `/simulador-sprint/` já está em `tests/paginas.js` (navegação, mobile, segurança).
- Alteração só por branch, PR e testes; o merge depende da aprovação da Vic.

## Abordagens consideradas

| | Resumo | Escolha |
|---|---|---|
| A. Polimento | Só corrige a interface; o aprendizado não muda. | Não |
| B. Aprender fazendo | A + uma ação e uma checagem por etapa + resumo final. | **Escolhida pela Vic em 29/12/2026** |
| C. Cenário com decisões | O aluno assume papéis e sofre consequências. É projeto novo e grande. | Adiada |

## Mudanças de interface (B)

Problemas encontrados no site no ar e a resposta de cada um.

| Problema | Mudança |
|---|---|
| Botão "Agile Master" do filtro cortado no celular | O filtro global de papéis sai. "Quem faz o quê" fica dentro de cada etapa, que já existe, sem rolagem lateral. |
| Bloco 3×2 de etapas antes do conteúdo no celular | Indicador compacto "Etapa 2 de 6" com 6 marcadores numerados que cabem na largura de 390 px, mais o nome da etapa atual. |
| "Avançar" só aparece depois de ~2.000 px de rolagem | Barra de navegação fixa na base da tela no celular (Voltar, Avançar). No computador continua no painel. |
| Anel pequeno, rótulos de 11 px, separado do painel | No computador, anel maior com rótulos de pelo menos 14 px, ligado ao painel; na etapa atual o anel e o painel usam a mesma cor. |
| "Todos" em cinza fora da paleta | Some junto com o filtro. |
| Última etapa volta direto ao começo | Última etapa leva ao resumo final, com "Recomeçar". |

Acessibilidade mantida: setas do teclado, `aria-live` para devolutiva, foco visível, `prefers-reduced-motion` respeitado.

## Roteiro das 6 etapas (para a Vic aprovar)

O exemplo é o já existente (reduzir turnover na equipe de vendas) e continua rotulado "Exemplo ilustrativo". Números de capacidade e esforço são fictícios e declarados assim na tela. As frases de checagem parafraseiam o Guia do Scrum 2020 (scrumguides.org); nenhuma é regra inventada.

**1. Product backlog**
- Ação: o aluno faz o papel do PO. Lê o Product Goal do exemplo ("reduzir a saída de vendedores neste semestre") e sobe, com botões ↑ ↓ (sem arrastar), o item que mais se liga a esse objetivo.
- Devolutiva: não há ordem única certa. Mostra qual item se liga ao Product Goal e por quê. Reforça que ordenar o backlog é responsabilidade do PO.
- Checagem: "Quem decide a ordem do Product Backlog?" PO (certa); o Time de desenvolvimento; o Agile Master.

**2. Sprint planning**
- Ação: o time tem uma capacidade fictícia (ex.: 18 pontos, baseada na sprint anterior). O aluno marca itens do backlog com esforço relativo; passou da capacidade, aparece o aviso. Depois escolhe a Sprint Goal entre 3 frases (uma é objetivo, duas são listas de tarefas).
- Devolutiva: quem seleciona o que cabe são os Developers, em conversa com o PO; a Sprint Goal explica por que a sprint vale a pena. Capacidade e desempenho passado dão confiança à previsão.
- Checagem: "Quem decide quantos itens cabem na sprint?" Os Developers (certa); o PO; o Agile Master.

**3. Sprint backlog**
- Ação: o aluno marca, entre 6 tarefas, as 4 que ajudam a atingir a Sprint Goal (2 são distratoras e vêm de outra frente). Depois, mantém a interação atual de marcar tarefas como feitas.
- Devolutiva: Sprint backlog = Sprint Goal + itens escolhidos + plano para entregar. É dos Developers e muda ao longo da sprint.
- Checagem: "O Sprint backlog pode mudar durante a sprint?" Sim, os Developers o ajustam conforme aprendem (certa); não, fica congelado; só o PO muda.

**4. Daily**
- Ação: três dias do exemplo (dias 2, 5 e 8) com a situação do time. Em cada um, o aluno escolhe, entre 3 opções, o ajuste do plano que mais ajuda a Sprint Goal (ex.: no dia 8, travado pela agenda do RH, escolher "pedir a agenda hoje e reordenar as tarefas" em vez de "esperar" ou "adiar a meta").
- Devolutiva: o Daily tem 15 minutos, é para os Developers, olha o progresso rumo à Sprint Goal e termina com plano para o próximo dia. O Guia de 2020 não impõe um roteiro de perguntas: o time escolhe a técnica.
- Checagem: "Qual é o objetivo do Daily?" Inspecionar o progresso rumo à Sprint Goal e adaptar o plano (certa); relatar status ao gerente; substituir a Review.

**5. Sprint review**
- Ação: chegam 3 comentários dos stakeholders ao ver a entrega (ex.: aprofundar "gestor pouco presente"; mudar o formato do relatório; um pedido fora do escopo). O aluno decide quais viram item no Product Backlog.
- Devolutiva: a Review é sessão de trabalho, não só apresentação; o resultado pode ajustar o Product Backlog.
- Checagem: "O que sai da Review?" Adaptações para o futuro, como ajustes no Product Backlog (certa); a aprovação do desempenho de cada pessoa; só a lista de tarefas concluídas.

**6. Retrospectiva**
- Ação: 6 cartões do exemplo. O aluno toca em cada um para classificar como "Funcionou" ou "Atrapalhou" e, ao fim, escolhe a melhoria mais impactante para levar à próxima sprint.
- Devolutiva: a Retrospectiva olha pessoas, interações, processos, ferramentas e Definition of Done; as melhorias de maior impacto podem entrar já no Sprint Backlog seguinte. Ela encerra a sprint.
- Checagem: "Qual é o foco da Retrospectiva?" Melhorar qualidade e eficácia do time (certa); avaliar a entrega com os stakeholders; planejar o escopo da próxima sprint.

**Resumo final**
- Mostra, para cada etapa, o que o aluno escolheu (só na tela, sem gravar) e uma frase do que a etapa faz no ciclo. Botão "Recomeçar". Os três papéis aparecem num quadro final de "quem conduz o quê".

## Pontos que a Vic decide

1. **Nome do papel.** O simulador usa "Agile Master" e "Time de desenvolvimento". O Guia do Scrum 2020 usa "Scrum Master" e "Developers". Proposta: manter os nomes dela e acrescentar, no resumo final, uma linha de equivalência com os termos do Guia, para o aluno reconhecer o vocabulário da certificação. Pedir confirmação.
2. Checagens com 3 opções cada e devolutiva imediata. Pedir confirmação do formato.

## Deixado para quem constrói

- Estrutura de componentes e nomes de funções dentro de `simulador.js` (hoje 315 linhas, dados e desenho juntos): pode reorganizar para separar dados do roteiro e lógica, se facilitar o teste.
- Valores exatos de capacidade e esforço do exemplo, desde que sejam coerentes entre si e rotulados como fictícios.
- Textos finais das devolutivas, fiéis ao Guia do Scrum 2020 e à voz do site (frases diretas, sem moldes de IA).
- Testes novos em `tests/` para: avanço entre as 6 etapas e o resumo, checagem certa e errada (sem bloquear), alvos de toque, ausência de rolagem lateral em 390 px, nenhuma violação da CSP.

## Fonte

Schwaber, K.; Sutherland, J. *The Scrum Guide*, 2020. Disponível em scrumguides.org. Seções consultadas em 29/12/2026: Sprint Planning, Daily Scrum, Sprint Review, Sprint Retrospective e artefatos.
