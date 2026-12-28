// Simulador de ciclo de sprint. Tudo roda no navegador; nenhum dado é coletado.
// O HTML é montado com textContent (sem innerHTML), então o conteúdo abaixo nunca vira código.

const SVGNS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, ...filhos) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else n.setAttribute(k, v === true ? "" : v);
  }
  for (const f of filhos.flat()) if (f != null) n.append(f);
  return n;
}

function svg(tag, attrs = {}) {
  const n = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}

const ICONES = {
  backlog: "M4 6h16M4 12h16M4 18h11",
  planning: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  sprintBacklog: "M7.5 4.5h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3zM8.5 12l2.3 2.3L16 9",
  daily: "M4 5.5h16v10H8.5L4.5 19V5.5z",
  review: "M2.5 12s3.8-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.8 6.5-9.5 6.5S2.5 12 2.5 12zM12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z",
  retro: "M4.5 12a7.5 7.5 0 0 1 13-5M19.5 12a7.5 7.5 0 0 1-13 5M17 4v4h-4M7 20v-4h4",
  po: "M12 4.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6zM5 19c1.4-3.6 4-5.2 7-5.2s5.6 1.6 7 5.2",
  am: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM15.2 8.8l-2 4.4-4.4 2 2-4.4z",
  dev: "M8 6.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2zM16 6.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2zM3 19c1-2.7 2.8-4.1 5-4.1s4 1.4 5 4.1M11 19c1-2.7 2.8-4.1 5-4.1s4 1.4 5 4.1",
};

function icone(chave) {
  const s = svg("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" });
  s.append(svg("path", { d: ICONES[chave], stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" }));
  return s;
}

const PAPEIS = {
  po: { nome: "Product Owner", cor: "#D99789", resumo: "Dono do backlog: decide o quê e o porquê, não o como." },
  am: { nome: "Agile Master", cor: "#BF452A", resumo: "Facilita o processo e remove bloqueios, sem mandar no conteúdo." },
  dev: { nome: "Time de desenvolvimento", cor: "#092140", resumo: "Time multidisciplinar que estima, executa e entrega o incremento." },
};
const NIVEL = { lead: "Conduz", support: "Apoia", none: "Não participa" };
const TEXTO_FILTRO = "Filtre por papel para ver onde cada um entra no ciclo, ou escolha uma etapa para ver os três juntos.";

const prioridade = { alta: "Alta", media: "Média", baixa: "Baixa" };
const p = (t) => el("p", { text: t });
const muted = (t) => el("p", { class: "muted", text: t });
const tag = (n) => el("span", { class: `prio ${n}`, text: prioridade[n] });

const ETAPAS = [
  {
    tipo: "artefato", cor: "#D99789", curto: "Product backlog", icone: "backlog", titulo: "Product backlog",
    corpo() {
      const itens = [
        ["alta", "Reduzir turnover na equipe de vendas", true],
        ["alta", "Estruturar plano de carreira comercial"],
        ["media", "Aplicar pesquisa de clima organizacional"],
        ["media", "Criar trilha de onboarding para vendas"],
        ["media", "Revisar processo de avaliação de desempenho"],
        ["baixa", "Programa de reconhecimento entre pares"],
        ["baixa", "Mapear representatividade por cargo"],
      ];
      return [
        p("Toda demanda de gestão de pessoas entra aqui primeiro. Nada é urgente ao mesmo tempo: é o time que prioriza."),
        el("ul", { class: "backlog" }, itens.map(([pr, nome, sel]) =>
          el("li", { class: sel ? "sel" : "" }, tag(pr), el("span", { class: "nome", text: nome }), sel ? el("span", { class: "flag", text: "Este ciclo" }) : null))),
        muted("O item do topo é o que a liderança e o time concordam ser mais urgente agora. É ele que segue para a próxima etapa."),
      ];
    },
    papeis: [
      ["po", "lead", "Escreve, prioriza e reordena os itens. É quem decide o que vale mais a pena agora."],
      ["am", "support", "Facilita a conversa de priorização, sem interferir no conteúdo."],
      ["dev", "support", "Sugere itens técnicos e ajuda a estimar o impacto de cada um."],
    ],
  },
  {
    tipo: "cerimonia", cor: "#092140", curto: "Sprint planning", icone: "planning", titulo: "Sprint planning",
    corpo() {
      return [
        p("O time olha o backlog priorizado e decide o que cabe nas próximas 2 semanas."),
        el("div", { class: "fluxo" },
          el("div", { class: "mini" }, el("span", { class: "mini-t", text: "Backlog priorizado" }),
            el("div", { class: "linha pega" }, tag("alta"), "Reduzir turnover na equipe de vendas"),
            el("div", { class: "linha apaga" }, tag("alta"), "Plano de carreira comercial"),
            el("div", { class: "linha apaga" }, tag("media"), "Pesquisa de clima")),
          el("div", { class: "seta", "aria-hidden": "true", text: "→" }),
          el("div", { class: "mini sprint" }, el("span", { class: "mini-t", text: "Entra nesta sprint" }),
            el("div", { class: "pega-t", text: "Reduzir turnover na equipe de vendas" }))),
        el("p", {}, el("strong", { text: "Meta da sprint: " }), "mapear as causas do turnover entrevistando os últimos 10 colaboradores desligados."),
        muted("O resto do backlog continua esperando. Só entra o que cabe, com foco."),
      ];
    },
    papeis: [
      ["po", "lead", "Explica a meta e por que aquele item é o mais prioritário agora."],
      ["dev", "lead", "Decide o que cabe na sprint, com base na capacidade real do time."],
      ["am", "support", "Facilita a reunião e mantém o tempo combinado: a conversa não pode virar o dia todo."],
    ],
  },
  {
    tipo: "artefato", cor: "#D99789", curto: "Sprint backlog", icone: "sprintBacklog", titulo: "Sprint backlog",
    corpo() {
      const tarefas = [["Criar roteiro de entrevista", "2h"], ["Agendar 10 entrevistas", "3h"], ["Realizar entrevistas", "8h"], ["Consolidar respostas em planilha", "4h"]];
      return [
        p("A meta vira tarefas do tamanho de um dia de trabalho. Toque para marcar o que já foi feito."),
        el("ul", { class: "tarefas" }, tarefas.map(([nome, h]) => {
          const b = el("button", { type: "button", class: "tarefa", "aria-pressed": "false" },
            el("span", { class: "caixa", "aria-hidden": "true", text: "✓" }), el("span", { class: "nome", text: nome }), el("span", { class: "horas", text: h }));
          b.addEventListener("click", () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"));
          return el("li", {}, b);
        })),
      ];
    },
    papeis: [
      ["dev", "lead", "Quebra a meta em tarefas do tamanho de um dia e estima o esforço de cada uma."],
      ["am", "support", "Ajuda a destravar dependências que aparecem no detalhamento."],
      ["po", "support", "Fica disponível para esclarecer dúvidas de prioridade, sem definir o como."],
    ],
  },
  {
    tipo: "execucao", cor: "#BF452A", curto: "Daily", icone: "daily", titulo: "Daily ao longo da sprint",
    corpo(estado) {
      const dias = [
        ["Dia 2", "Roteiro pronto, hoje começo a agendar as entrevistas."],
        ["Dia 5", "3 entrevistas remarcaram. Vou realocar o horário amanhã."],
        ["Dia 8", "Travado: preciso da agenda do RH para fechar as 2 últimas entrevistas."],
      ];
      const card = el("div", { class: "dia-card", id: "dia-card", role: "tabpanel", text: dias[estado.dia][1] });
      const abas = el("div", { class: "dia-abas", role: "tablist", "aria-label": "Dia da sprint" }, dias.map(([d], i) => {
        const b = el("button", { type: "button", role: "tab", class: "dia", "aria-selected": String(i === estado.dia), text: d });
        b.addEventListener("click", () => {
          estado.dia = i;
          abas.querySelectorAll(".dia").forEach((x, j) => x.setAttribute("aria-selected", String(i === j)));
          card.textContent = dias[i][1];
        });
        return b;
      }));
      return [p("15 minutos por dia. Não é relatório de status: é destravar o que está impedindo o time de entregar."), abas, card];
    },
    papeis: [
      ["dev", "lead", "Sincroniza o progresso do dia e expõe qualquer bloqueio para o grupo."],
      ["am", "support", "Facilita e vai atrás de remover o impedimento levantado."],
      ["po", "none", "Normalmente não participa: a daily é do time de desenvolvimento."],
    ],
  },
  {
    tipo: "cerimonia", cor: "#092140", curto: "Sprint review", icone: "review", titulo: "Sprint review",
    corpo() {
      return [
        p("O time mostra o que foi entregue, não uma lista de tarefas e sim um resultado real, para quem vai usar."),
        el("p", {}, el("strong", { text: "Apresentado à liderança: " }), "8 de 10 entrevistas concluídas. Principais causas identificadas: falta de plano de carreira, remuneração abaixo do mercado e gestor pouco presente."),
        el("div", { class: "destaque", text: "Feedback do stakeholder: aprofundar a causa “gestor pouco presente” na próxima sprint." }),
      ];
    },
    papeis: [
      ["po", "lead", "Valida a entrega com os stakeholders e recolhe o feedback que vira novo item."],
      ["dev", "lead", "Demonstra o que foi construído: dados, protótipo, o que for o incremento."],
      ["am", "support", "Facilita a apresentação e o tempo de discussão."],
    ],
  },
  {
    tipo: "cerimonia", cor: "#092140", curto: "Retrospectiva", icone: "retro", titulo: "Retrospectiva",
    corpo() {
      const l = (r, t) => el("p", {}, el("span", { class: "muted", text: r + " " }), t);
      return [
        l("Funcionou bem:", "entrevistas presenciais geraram respostas mais ricas do que um formulário teria."),
        l("Atrapalhou:", "a agenda do RH atrasou 2 entrevistas e quase estourou o prazo."),
        l("Ação para o próximo ciclo:", "alinhar a agenda com o RH antes de a sprint começar."),
        el("div", { class: "destaque", text: "O ciclo fecha aqui, e o que sobrou (ou surgiu) volta para o product backlog, repriorizado para a próxima sprint." }),
      ];
    },
    papeis: [
      ["am", "lead", "Conduz a dinâmica e garante que todo mundo fale com segurança."],
      ["dev", "lead", "Traz o que funcionou e o que travou no dia a dia da sprint."],
      ["po", "support", "Participa como parte do time: ouve tanto quanto fala."],
    ],
  },
];

const ROTULO = { artefato: "Artefato", cerimonia: "Cerimônia", execucao: "Execução" };

function iniciar() {
  const raiz = document.getElementById("simulador");
  if (!raiz) return;
  const n = ETAPAS.length;
  const estado = { atual: 0, dia: 0, papel: null };

  const filtro = document.getElementById("filtro-papeis");
  const resumo = document.getElementById("resumo-papel");
  const passos = document.getElementById("passos");
  const aneis = document.getElementById("anel");
  const pill = document.getElementById("pill");
  const titulo = document.getElementById("etapa-titulo");
  const corpo = document.getElementById("etapa-corpo");
  const prev = document.getElementById("voltar");
  const next = document.getElementById("avancar");
  const status = document.getElementById("status");

  // Anel (só aparece em telas largas; no celular os passos viram uma grade de botões)
  const cx = 240, cy = 240, rE = 150, rI = 100, gap = 8, fatia = 360 / n;
  const polar = (r, a) => ({ x: cx + r * Math.cos(((a - 90) * Math.PI) / 180), y: cy + r * Math.sin(((a - 90) * Math.PI) / 180) });
  const fatias = [];
  ETAPAS.forEach((e, i) => {
    const a0 = i * fatia + gap / 2, a1 = (i + 1) * fatia - gap / 2;
    const [p0, p1, p2, p3] = [polar(rE, a0), polar(rE, a1), polar(rI, a1), polar(rI, a0)];
    const d = `M ${p0.x} ${p0.y} A ${rE} ${rE} 0 0 1 ${p1.x} ${p1.y} L ${p2.x} ${p2.y} A ${rI} ${rI} 0 0 0 ${p3.x} ${p3.y} Z`;
    const path = svg("path", { d, fill: e.cor, class: "fatia" });
    const mid = (a0 + a1) / 2, rad = ((mid - 90) * Math.PI) / 180;
    path.dataset.dx = (Math.cos(rad) * 8).toFixed(1);
    path.dataset.dy = (Math.sin(rad) * 8).toFixed(1);
    path.addEventListener("click", () => ir(i));
    aneis.append(path);
    fatias.push(path);
    const pt = polar(206, mid);
    const b = el("button", { type: "button", class: "passo", "data-i": String(i) },
      el("span", { class: "passo-ico" }, icone(e.icone)), el("span", { class: "passo-txt", text: e.curto }));
    b.style.setProperty("--x", ((pt.x / 480) * 100).toFixed(2) + "%");
    b.style.setProperty("--y", ((pt.y / 480) * 100).toFixed(2) + "%");
    b.style.setProperty("--cor", e.cor);
    b.style.setProperty("--cor-ico", e.cor === "#D99789" ? "#092140" : "#fff");
    b.addEventListener("click", () => ir(i));
    passos.append(b);
  });
  const centro = svg("text", { x: cx, y: cy - 2, class: "centro-t", "text-anchor": "middle" });
  centro.textContent = "Sprint";
  const sub = svg("text", { x: cx, y: cy + 20, class: "centro-s", "text-anchor": "middle", id: "centro-sub" });
  aneis.append(centro, sub);

  function papeisHtml(e) {
    return el("div", { class: "papeis" }, el("div", { class: "papeis-t mono", text: "Quem conduz esta etapa" }),
      e.papeis.map(([id, nivel, nota]) => {
        const r = PAPEIS[id];
        const li = el("div", { class: `papel ${nivel === "none" ? "nao" : ""} ${estado.papel === id ? "foco" : ""}` },
          el("span", { class: "avatar", style: `--c:${r.cor};--ic:${id === "po" ? "#092140" : "#fff"}` }, icone(id)),
          el("div", { class: "papel-info" },
            el("div", { class: "papel-topo" }, el("span", { class: "papel-nome", text: r.nome }), el("span", { class: `nivel ${nivel}`, text: NIVEL[nivel] })),
            el("p", { class: "papel-nota", text: nota })));
        return li;
      }));
  }

  function envolve(e, i) {
    return !estado.papel || e.papeis.some(([id, nivel]) => id === estado.papel && nivel !== "none");
  }

  function desenhar() {
    const e = ETAPAS[estado.atual];
    pill.className = `pill ${e.tipo}`;
    pill.textContent = ROTULO[e.tipo];
    titulo.textContent = e.titulo;
    corpo.replaceChildren(...e.corpo(estado), papeisHtml(e));
    fatias.forEach((f, i) => {
      const ativa = i === estado.atual;
      f.classList.toggle("ativa", ativa);
      f.style.transform = ativa ? `translate(${f.dataset.dx}px, ${f.dataset.dy}px)` : "";
      f.style.opacity = envolve(ETAPAS[i], i) ? "1" : "0.2";
    });
    passos.querySelectorAll(".passo").forEach((b, i) => {
      b.classList.toggle("ativo", i === estado.atual);
      b.classList.toggle("fora", !envolve(ETAPAS[i], i));
      if (i === estado.atual) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    const cs = document.getElementById("centro-sub");
    cs.textContent = `passo ${estado.atual + 1} de ${n}`;
    cs.style.fill = e.cor;
    status.textContent = `Etapa ${estado.atual + 1} de ${n}: ${e.titulo}`;
    prev.disabled = estado.atual === 0;
    next.textContent = estado.atual === n - 1 ? "Reiniciar ciclo ↻" : "Avançar →";
  }

  const painel = document.querySelector(".painel");
  function ir(i) {
    estado.atual = i; estado.dia = 0; desenhar();
    // No celular o painel fica abaixo dos botões: leva a tela até o início dele.
    if (window.innerWidth < 960) {
      const topo = painel.getBoundingClientRect().top;
      if (topo < 60 || topo > window.innerHeight * 0.6) {
        const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        painel.scrollIntoView({ block: "start", behavior: calmo ? "auto" : "smooth" });
      }
    }
  }

  // Filtro por papel
  const botoes = [["", "Todos", null], ...Object.entries(PAPEIS).map(([id, r]) => [id, r.nome, id])].map(([id, nome, ic]) => {
    const b = el("button", { type: "button", class: "chip-papel", "aria-pressed": String(id === ""), "data-papel": id },
      ic ? icone(ic) : null, el("span", { text: nome }));
    if (id) b.style.setProperty("--c", PAPEIS[id].cor);
    b.addEventListener("click", () => {
      estado.papel = id || null;
      botoes.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      resumo.textContent = estado.papel ? PAPEIS[estado.papel].resumo : TEXTO_FILTRO;
      desenhar();
    });
    return b;
  });
  filtro.replaceChildren(...botoes);
  resumo.textContent = TEXTO_FILTRO;

  prev.addEventListener("click", () => { if (estado.atual > 0) ir(estado.atual - 1); });
  next.addEventListener("click", () => ir(estado.atual < n - 1 ? estado.atual + 1 : 0));
  document.addEventListener("keydown", (ev) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.target.closest?.("[role=tablist]")) return;
    if (ev.key === "ArrowRight") next.click();
    if (ev.key === "ArrowLeft") prev.click();
  });

  desenhar();
}

iniciar();
