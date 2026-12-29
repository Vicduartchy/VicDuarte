// Roteiro do simulador: todo o texto e os dados ficam aqui, separados do desenho.
// Base: Guia do Scrum 2020 (scrumguides.org). O exemplo (turnover em vendas) é ilustrativo.

export const PAPEIS = {
  po: { nome: "Product Owner", cor: "#D99789" },
  am: { nome: "Agile Master", cor: "#BF452A" },
  dev: { nome: "Time de desenvolvimento", cor: "#092140" },
};

export const NIVEL = { lead: "Conduz", support: "Apoia", none: "Não participa" };

export const ROTULO = { artefato: "Artefato", cerimonia: "Cerimônia", execucao: "Execução" };

// Termos do Guia do Scrum 2020 para cada papel usado na tela.
export const EQUIVALENCIAS = [
  ["Product Owner", "Product Owner"],
  ["Agile Master", "Scrum Master"],
  ["Time de desenvolvimento", "Developers"],
];

const opc = (texto, certa, porque) => ({ texto, certa, porque });

export const ETAPAS = [
  {
    chave: "backlog", tipo: "artefato", cor: "#D99789", curto: "Product backlog", icone: "backlog", titulo: "Product backlog",
    intro: "Toda demanda entra aqui primeiro. O Product Backlog é uma lista ordenada do que o produto precisa, e quem cuida dessa ordem é o Product Owner.",
    papeis: [
      ["po", "lead", "Escreve, prioriza e reordena os itens. É quem decide o que vale mais a pena agora."],
      ["am", "support", "Ajuda o Product Owner com técnicas de gestão do backlog, sem interferir no conteúdo."],
      ["dev", "support", "Sugere itens técnicos e dimensiona o esforço de cada um."],
    ],
    checagem: {
      pergunta: "Quem decide a ordem do Product Backlog?",
      opcoes: [
        opc("Time de desenvolvimento", false, "Os Developers dimensionam os itens, mas a ordem é responsabilidade do Product Owner."),
        opc("Product Owner", true, "O Product Owner responde por ordenar os itens do Product Backlog. Ele pode delegar o trabalho, mas continua responsável."),
        opc("Agile Master", false, "O Agile Master (Scrum Master, no Guia) ajuda o Product Owner com técnicas de gestão do backlog, mas não decide a ordem."),
      ],
    },
  },
  {
    chave: "planning", tipo: "cerimonia", cor: "#092140", curto: "Sprint planning", icone: "planning", titulo: "Sprint planning",
    intro: "O time define por que a sprint vale a pena, escolhe o que cabe nas próximas 2 semanas e planeja como fazer o trabalho.",
    papeis: [
      ["po", "lead", "Explica a meta e por que aquele item é o mais prioritário agora."],
      ["dev", "lead", "Decide o que cabe na sprint, com base na capacidade real do time."],
      ["am", "support", "Facilita a reunião e mantém o tempo combinado: a conversa não pode virar o dia todo."],
    ],
    checagem: {
      pergunta: "Quem decide quantos itens cabem na sprint?",
      opcoes: [
        opc("Time de desenvolvimento", true, "Os Developers selecionam os itens do Product Backlog para a sprint, em conversa com o Product Owner, com base no desempenho passado, na capacidade e na Definition of Done."),
        opc("Product Owner", false, "O Product Owner propõe como o produto pode ganhar valor e conversa com o time, mas quem seleciona o que cabe são os Developers."),
        opc("Agile Master", false, "O Agile Master facilita a reunião e cuida do tempo combinado, mas não escolhe os itens."),
      ],
    },
  },
  {
    chave: "sprintBacklog", tipo: "artefato", cor: "#D99789", curto: "Sprint backlog", icone: "sprintBacklog", titulo: "Sprint backlog",
    intro: "O Sprint backlog reúne a meta da sprint (por quê), os itens escolhidos (o quê) e um plano para entregar (como). É um plano dos Developers e muda ao longo da sprint.",
    papeis: [
      ["dev", "lead", "Quebra a meta em tarefas do tamanho de um dia e estima o esforço de cada uma."],
      ["am", "support", "Ajuda a destravar dependências que aparecem no detalhamento."],
      ["po", "support", "Fica disponível para esclarecer dúvidas de prioridade, sem definir o como."],
    ],
    checagem: {
      pergunta: "O Sprint backlog pode mudar durante a sprint?",
      opcoes: [
        opc("Só o Product Owner pode mudar", false, "O Sprint Backlog é um plano de e para os Developers: são eles que o ajustam."),
        opc("Não: depois do planning ele fica congelado", false, "A meta da sprint se mantém, mas o plano de como alcançá-la é ajustado durante a sprint."),
        opc("Sim: os Developers o atualizam conforme aprendem", true, "O Sprint Backlog é atualizado ao longo da sprint, conforme o time aprende, e é a base para olhar o progresso no Daily."),
      ],
    },
  },
  {
    chave: "daily", tipo: "execucao", cor: "#BF452A", curto: "Daily", icone: "daily", titulo: "Daily ao longo da sprint",
    intro: "Todo dia útil da sprint, no mesmo horário e lugar, os Developers se reúnem por 15 minutos para olhar o progresso rumo à Sprint Goal e ajustar o plano do próximo dia de trabalho.",
    papeis: [
      ["dev", "lead", "Sincroniza o progresso do dia e expõe qualquer bloqueio para o grupo."],
      ["am", "support", "Garante que o Daily aconteça e ajuda a remover o impedimento levantado."],
      ["po", "none", "Normalmente não participa: o Daily é dos Developers. Se estiver trabalhando em itens da sprint, participa como Developer."],
    ],
    checagem: {
      pergunta: "Qual é o objetivo do Daily?",
      opcoes: [
        opc("Inspecionar o progresso rumo à Sprint Goal e adaptar o plano", true, "É o propósito do Daily Scrum no Guia de 2020: olhar o progresso rumo à Sprint Goal e ajustar o Sprint Backlog, saindo com um plano para o próximo dia."),
        opc("Relatar o status de cada pessoa ao gerente", false, "O Daily é dos Developers, para o próprio time, e não uma reunião de relato a um gerente."),
        opc("Substituir a Sprint Review", false, "A Review é outro evento, com os stakeholders, para avaliar o resultado da sprint. O Daily acompanha o caminho até a meta."),
      ],
    },
  },
  {
    chave: "review", tipo: "cerimonia", cor: "#092140", curto: "Sprint review", icone: "review", titulo: "Sprint review",
    intro: "Perto do fim da sprint, o time e os stakeholders olham o que foi entregue e o que mudou no ambiente, e decidem juntos o que fazer a seguir. É uma sessão de trabalho, não apenas uma apresentação.",
    papeis: [
      ["po", "lead", "Valida a entrega com os stakeholders e recolhe o feedback que vira novo item."],
      ["dev", "lead", "Demonstra o que foi construído: dados, protótipo, o que for o incremento."],
      ["am", "support", "Facilita a sessão e o tempo de discussão."],
    ],
    checagem: {
      pergunta: "O que sai da Sprint Review?",
      opcoes: [
        opc("A avaliação de desempenho de cada pessoa", false, "A Review olha o resultado do trabalho e o que fazer a seguir, e não a avaliação individual de pessoas."),
        opc("Adaptações para o futuro, como ajustes no Product Backlog", true, "A Review inspeciona o resultado da sprint e define adaptações. O Product Backlog pode ser ajustado para aproveitar novas oportunidades."),
        opc("Só a lista de tarefas concluídas", false, "A Review é uma sessão de trabalho: vai além de listar o que foi feito, e discute o que mudou e o que fazer a seguir."),
      ],
    },
  },
  {
    chave: "retro", tipo: "cerimonia", cor: "#092140", curto: "Retrospectiva", icone: "retro", titulo: "Retrospectiva",
    intro: "A Retrospectiva encerra a sprint. O time olha como ela foi, quanto a pessoas, interações, processos, ferramentas e Definition of Done, e planeja formas de melhorar.",
    papeis: [
      ["am", "lead", "Conduz a dinâmica e garante que todo mundo fale com segurança."],
      ["dev", "lead", "Traz o que funcionou e o que travou no dia a dia da sprint."],
      ["po", "support", "Participa como parte do time: ouve tanto quanto fala."],
    ],
    checagem: {
      pergunta: "Qual é o foco da Retrospectiva?",
      opcoes: [
        opc("Mostrar o resultado aos stakeholders", false, "Isso é a Sprint Review. A Retrospectiva é do próprio time."),
        opc("Definir o escopo da próxima sprint", false, "O escopo da próxima sprint se define na Sprint Planning. A Retrospectiva pode gerar melhorias que entram no Sprint Backlog."),
        opc("Melhorar a qualidade e a eficácia do time", true, "O propósito da Retrospectiva é planejar formas de aumentar a qualidade e a eficácia do time."),
      ],
    },
  },
];

// Dados das ações. Exemplo ilustrativo; capacidade e esforço são fictícios.
export const ACOES = {
  backlog: {
    titulo: "Sua vez: ordene o backlog",
    contexto: "Você faz o papel do Product Owner. Product Goal do exemplo: reduzir a saída de vendedores neste semestre. Suba o item que mais se liga a esse objetivo.",
    itens: [
      "Estruturar plano de carreira comercial",
      "Aplicar pesquisa de clima organizacional",
      "Programa de reconhecimento entre pares",
      "Reduzir turnover na equipe de vendas",
      "Criar trilha de onboarding para vendas",
    ],
    alvo: "Reduzir turnover na equipe de vendas",
    fecho: "Ordenar o Product Backlog é responsabilidade do Product Owner.",
  },
  planning: {
    titulo: "Sua vez: planeje a sprint",
    capacidade: 18,
    contexto: "Exemplo ilustrativo: a sprint anterior entregou 18 pontos, então essa é a capacidade do time. Marque os itens que cabem nesta sprint.",
    itens: [
      ["Reduzir turnover na equipe de vendas", 8],
      ["Estruturar plano de carreira comercial", 8],
      ["Aplicar pesquisa de clima organizacional", 5],
      ["Criar trilha de onboarding para vendas", 5],
    ],
    aviso: "Passou da capacidade: com mais do que o time costuma entregar, a sprint perde foco.",
    pergMeta: "Agora escolha a meta da sprint (Sprint Goal):",
    metas: [
      { texto: "Mapear as causas do turnover entrevistando os últimos 10 colaboradores desligados.", certa: true, porque: "É um objetivo único, que explica por que a sprint vale a pena." },
      { texto: "Agendar entrevistas, realizar entrevistas e montar a planilha.", certa: false, porque: "Isso é uma lista de tarefas. A Sprint Goal explica o porquê da sprint, e as tarefas vêm depois, no Sprint Backlog." },
      { texto: "Fazer tudo o que está no backlog.", certa: false, porque: "Uma meta sem foco não orienta o time. A Sprint Goal é um único objetivo para a sprint." },
    ],
    fecho: "Quem seleciona o que cabe na sprint são os Developers, em conversa com o Product Owner. A Sprint Goal explica por que a sprint vale a pena, e o desempenho passado e a capacidade dão confiança à previsão.",
  },
  sprintBacklog: {
    titulo: "Sua vez: monte o Sprint backlog",
    contexto: "Sprint Goal do exemplo: mapear as causas do turnover entrevistando os últimos 10 colaboradores desligados. Marque as tarefas que ajudam a atingir essa meta.",
    tarefas: [
      ["Criar roteiro de entrevista", 2, true],
      ["Agendar 10 entrevistas", 3, true],
      ["Realizar entrevistas", 8, true],
      ["Consolidar respostas em planilha", 4, true],
      ["Aplicar pesquisa de clima organizacional", 6, false],
      ["Redesenhar o plano de carreira comercial", 12, false],
    ],
    passo2: "Agora acompanhe o trabalho: marque as tarefas conforme ficam prontas. O Sprint backlog é atualizado durante toda a sprint.",
    fecho: "Sprint backlog = Sprint Goal + itens escolhidos + plano para entregar. O plano é dos Developers e muda conforme eles aprendem.",
  },
  daily: {
    titulo: "Sua vez: conduza o Daily",
    contexto: "Escolha um dia da sprint e decida o que o time faz a seguir.",
    dias: [
      { dia: "2", situacao: "Roteiro pronto. Começo a agendar as entrevistas hoje.", opcoes: [
        { texto: "Manter o plano e agendar as entrevistas hoje", certa: true, porque: "O progresso está alinhado à Sprint Goal, então o plano segue." },
        { texto: "Parar para refazer o roteiro", certa: false, porque: "O roteiro já está pronto. Refazer sem motivo atrasa o caminho até a Sprint Goal." },
        { texto: "Cancelar os próximos Dailys", certa: false, porque: "O Daily é a chance diária de inspecionar o progresso e adaptar o plano. Ele continua." },
      ] },
      { dia: "5", situacao: "3 entrevistas foram remarcadas.", opcoes: [
        { texto: "Reagendar nas próximas 24 horas e antecipar a consolidação do que já foi feito", certa: true, porque: "O time adapta o Sprint Backlog para proteger a Sprint Goal, sem esperar." },
        { texto: "Esperar o fim da sprint para ver o que acontece", certa: false, porque: "Esperar tira a chance de adaptar o plano enquanto ainda há tempo." },
        { texto: "Reduzir a meta sem conversar com o Product Owner", certa: false, porque: "Se a meta precisar mudar, a conversa é com o Product Owner. Antes disso, o time ajusta o plano." },
      ] },
      { dia: "8", situacao: "Travado: falta a agenda do RH para fechar as 2 últimas entrevistas.", opcoes: [
        { texto: "Pedir a agenda hoje e reordenar as tarefas para avançar no que não depende dela", certa: true, porque: "O impedimento aparece, alguém age sobre ele e o time continua avançando rumo à Sprint Goal." },
        { texto: "Esperar a agenda chegar", certa: false, porque: "Parar o trabalho por causa de um impedimento sem agir sobre ele ameaça a Sprint Goal." },
        { texto: "Adiar a meta para a próxima sprint", certa: false, porque: "É cedo para desistir: ainda há como adaptar o plano dentro da sprint." },
      ] },
    ],
    fecho: "O Daily tem 15 minutos, é dos Developers, olha o progresso rumo à Sprint Goal e termina com um plano para o próximo dia de trabalho. O Guia do Scrum 2020 não prescreve perguntas fixas: o time escolhe a técnica.",
  },
  review: {
    titulo: "Sua vez: escute os stakeholders",
    contexto: "Entrega do exemplo: 8 de 10 entrevistas concluídas. Causas encontradas: falta de plano de carreira, remuneração abaixo do mercado e gestor pouco presente. Marque os comentários que viram item no Product Backlog.",
    comentarios: [
      { texto: "Aprofundar a causa 'gestor pouco presente' na próxima sprint.", porque: "Liga-se direto ao Product Goal (reduzir a saída de vendedores) e nasce do que a sprint descobriu. Bom candidato a item." },
      { texto: "Trocar o relatório por um painel de acompanhamento.", porque: "Pode virar item, provavelmente com prioridade menor: ajuda a acompanhar o tema, mas não ataca as causas." },
      { texto: "Contratar mais 5 vendedores já.", porque: "Foge do Product Goal atual e do que a sprint tratou. Pode entrar no backlog para o Product Owner avaliar, sem passar na frente do resto." },
    ],
    fecho: "A Review é uma sessão de trabalho, não só uma apresentação, e o resultado pode ajustar o Product Backlog.",
  },
  retro: {
    titulo: "Sua vez: faça a retrospectiva",
    contexto: "Classifique cada cartão como algo que funcionou ou que atrapalhou. Depois escolha a melhoria.",
    cartoes: [
      ["Entrevistas presenciais deram respostas mais ricas que um formulário", "funcionou"],
      ["Roteiro pronto já no dia 2", "funcionou"],
      ["O Daily curto ajudou a reagendar rápido", "funcionou"],
      ["A agenda do RH atrasou 2 entrevistas", "atrapalhou"],
      ["3 entrevistas foram remarcadas", "atrapalhou"],
      ["Consolidar a planilha levou mais do que as 4h estimadas", "atrapalhou"],
    ],
    pergMelhoria: "Qual melhoria o time leva para a próxima sprint?",
    melhorias: [
      { texto: "Alinhar a agenda com o RH antes de a sprint começar.", certa: true, porque: "Liga-se ao problema que mais atrasou a sprint." },
      { texto: "Fazer mais reuniões de acompanhamento.", certa: false, porque: "Mais reuniões não resolvem a causa do atraso, que foi a agenda do RH." },
      { texto: "Aumentar a meta da próxima sprint.", certa: false, porque: "Aumentar a meta sem tratar o que travou repete o problema." },
    ],
    fecho: "As melhorias de maior impacto podem entrar já no Sprint Backlog da próxima sprint.",
  },
};
