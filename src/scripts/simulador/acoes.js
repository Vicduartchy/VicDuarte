// Ação curta de cada etapa. O estado das escolhas vive em estado.escolhas[chave]
// e só existe na memória da página: nada é gravado.
import { el } from "./dom.js";
import { ACOES } from "./roteiro.js";

const NADA = "Você não fez esta ação.";

function devolutivaVazia() {
  return el("div", { class: "devolutiva", role: "status", hidden: true });
}

function montarBacklog(dados, estado, aoConcluir) {
  const e = (estado.escolhas.backlog ||= { ordem: dados.itens.slice(), topo: "", confirmado: false });
  const lista = el("ol", { class: "ordem" });
  const dev = devolutivaVazia();

  function mostrar() {
    e.topo = e.ordem[0];
    const ligado = e.topo === dados.alvo;
    dev.replaceChildren(
      el("p", {}, ligado
        ? `Boa escolha: "${dados.alvo}" é o item ligado diretamente ao Product Goal. Não existe uma única ordem certa: o que importa é o critério, e aqui o critério é o objetivo do produto.`
        : `"${e.topo}" ajuda, mas o item ligado diretamente ao Product Goal (reduzir a saída de vendedores) é "${dados.alvo}". Não existe uma única ordem certa: o que importa é o critério.`),
      el("p", { text: dados.fecho }));
    dev.hidden = false;
  }

  function mover(i, d, tipo) {
    const j = i + d;
    [e.ordem[i], e.ordem[j]] = [e.ordem[j], e.ordem[i]];
    e.confirmado = false;
    dev.hidden = true;
    desenhar(e.ordem[j], tipo);
  }

  function desenhar(foco, tipo) {
    lista.replaceChildren(...e.ordem.map((nome, i) => {
      const sobe = el("button", { type: "button", class: "sobe mover", "aria-label": `Subir ${nome}`, text: "↑", disabled: i === 0 });
      const desce = el("button", { type: "button", class: "desce mover", "aria-label": `Descer ${nome}`, text: "↓", disabled: i === e.ordem.length - 1 });
      sobe.addEventListener("click", () => mover(i, -1, "sobe"));
      desce.addEventListener("click", () => mover(i, 1, "desce"));
      return el("li", { "data-nome": nome }, el("span", { class: "pos", "aria-hidden": "true", text: String(i + 1) }), el("span", { class: "nome", text: nome }), sobe, desce);
    }));
    if (foco) {
      const li = [...lista.children].find((x) => x.dataset.nome === foco);
      const alvo = li.querySelector(`.${tipo}`);
      (alvo.disabled ? li.querySelector(".mover:not(:disabled)") : alvo)?.focus();
    }
  }

  const confirmar = el("button", { type: "button", class: "btn confirmar", text: "Confirmar ordem" });
  confirmar.addEventListener("click", () => { e.confirmado = true; mostrar(); aoConcluir(); });
  desenhar();
  if (e.confirmado) mostrar();
  return el("div", { class: "acao", "data-acao": "backlog" },
    el("div", { class: "papeis-t mono", text: dados.titulo }),
    el("p", { text: dados.contexto }), lista, confirmar, dev);
}

function montarPlanning(dados, estado, aoConcluir) {
  const e = (estado.escolhas.planning ||= { itens: [], meta: "", confirmado: false });
  const dev = devolutivaVazia();
  const soma = el("p", { class: "soma" });
  const aviso = el("p", { class: "aviso", hidden: true, text: dados.aviso });
  const pontos = () => dados.itens.filter(([nome]) => e.itens.includes(nome)).reduce((t, [, p]) => t + p, 0);

  function atualizar() {
    const t = pontos();
    soma.textContent = `Selecionado: ${t} de ${dados.capacidade} pontos`;
    aviso.hidden = t <= dados.capacidade;
    e.confirmado = false;
    dev.hidden = true;
  }

  function mostrar() {
    const t = pontos();
    const cap = t === 0 ? "Você não selecionou nenhum item."
      : t > dados.capacidade ? `Você selecionou ${t} pontos, acima da capacidade de ${dados.capacidade}.`
      : `Você selecionou ${t} pontos, dentro da capacidade de ${dados.capacidade}.`;
    const meta = dados.metas.find((m) => m.texto === e.meta);
    const sobreMeta = meta ? `${meta.certa ? "Certo. " : "Ainda não. "}${meta.porque}` : "Você ainda não escolheu a Sprint Goal.";
    dev.replaceChildren(el("p", { text: cap }), el("p", { text: sobreMeta }), el("p", { text: dados.fecho }));
    dev.hidden = false;
  }

  const itens = el("ul", { class: "escolhas" }, dados.itens.map(([nome, p]) => {
    const b = el("button", { type: "button", class: "escolha item-plan", "aria-pressed": String(e.itens.includes(nome)) },
      el("span", { class: "caixa", "aria-hidden": "true", text: "✓" }), el("span", { class: "nome", text: nome }), el("span", { class: "horas", text: `${p} pontos` }));
    b.addEventListener("click", () => {
      const marcado = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(marcado));
      e.itens = marcado ? [...e.itens, nome] : e.itens.filter((x) => x !== nome);
      atualizar();
    });
    return el("li", {}, b);
  }));

  const metaBotoes = dados.metas.map((m) => {
    const b = el("button", { type: "button", class: "escolha meta-opcao", "aria-pressed": String(e.meta === m.texto), text: m.texto });
    b.addEventListener("click", () => {
      e.meta = m.texto;
      metaBotoes.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      e.confirmado = false;
      dev.hidden = true;
    });
    return b;
  });

  const confirmar = el("button", { type: "button", class: "btn confirmar", text: "Confirmar planejamento" });
  confirmar.addEventListener("click", () => { e.confirmado = true; mostrar(); aoConcluir(); });
  const raiz = el("div", { class: "acao", "data-acao": "planning" },
    el("div", { class: "papeis-t mono", text: dados.titulo }),
    el("p", { text: dados.contexto }), itens, soma, aviso,
    el("p", { class: "pergunta", text: dados.pergMeta }), el("div", { class: "escolhas" }, metaBotoes),
    confirmar, dev);
  const t = pontos();
  soma.textContent = `Selecionado: ${t} de ${dados.capacidade} pontos`;
  aviso.hidden = t <= dados.capacidade;
  if (e.confirmado) mostrar();
  return raiz;
}

function montarSprintBacklog(dados, estado, aoConcluir) {
  const e = (estado.escolhas.sprintBacklog ||= { vinculadas: [], feitas: [], confirmado: false });
  const dev = devolutivaVazia();
  const area = el("div", { class: "passo2" });
  const certas = dados.tarefas.filter(([, , c]) => c).map(([n]) => n);

  const lista = el("ul", { class: "escolhas" }, dados.tarefas.map(([nome, h]) => {
    const b = el("button", { type: "button", class: "escolha tarefa-escolha", "aria-pressed": String(e.vinculadas.includes(nome)) },
      el("span", { class: "caixa", "aria-hidden": "true", text: "✓" }), el("span", { class: "nome", text: nome }), el("span", { class: "horas", text: `${h}h` }));
    b.addEventListener("click", () => {
      const marcado = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(marcado));
      e.vinculadas = marcado ? [...e.vinculadas, nome] : e.vinculadas.filter((x) => x !== nome);
      e.confirmado = false; e.feitas = [];
      dev.hidden = true; area.replaceChildren();
    });
    return el("li", {}, b);
  }));

  function mostrar() {
    const acertou = e.vinculadas.filter((n) => certas.includes(n));
    const faltou = certas.filter((n) => !e.vinculadas.includes(n));
    const sobrou = e.vinculadas.filter((n) => !certas.includes(n));
    const partes = [];
    partes.push(e.vinculadas.length === 0 ? "Você não marcou nenhuma tarefa." : `Ligadas à meta e marcadas por você: ${acertou.join("; ") || "nenhuma"}.`);
    if (faltou.length) partes.push(`Ficaram de fora, mas ajudam a meta: ${faltou.join("; ")}.`);
    if (sobrou.length) partes.push(`Não ajudam esta meta (podem ser outro item do backlog): ${sobrou.join("; ")}.`);
    dev.replaceChildren(...partes.map((t) => el("p", { text: t })), el("p", { text: dados.fecho }));
    dev.hidden = false;
    area.replaceChildren(el("p", { text: dados.passo2 }), el("ul", { class: "escolhas" }, certas.map((nome) => {
      const b = el("button", { type: "button", class: "escolha tarefa-feita", "aria-pressed": String(e.feitas.includes(nome)) },
        el("span", { class: "caixa", "aria-hidden": "true", text: "✓" }), el("span", { class: "nome", text: nome }));
      b.addEventListener("click", () => {
        const marcado = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(marcado));
        e.feitas = marcado ? [...e.feitas, nome] : e.feitas.filter((x) => x !== nome);
      });
      return el("li", {}, b);
    })));
  }

  const confirmar = el("button", { type: "button", class: "btn confirmar", text: "Confirmar tarefas" });
  confirmar.addEventListener("click", () => { e.confirmado = true; mostrar(); aoConcluir(); });
  if (e.confirmado) mostrar();
  return el("div", { class: "acao", "data-acao": "sprintBacklog" },
    el("div", { class: "papeis-t mono", text: dados.titulo }),
    el("p", { text: dados.contexto }), lista, confirmar, dev, area);
}

function montarDaily(dados, estado, aoConcluir) {
  const e = (estado.escolhas.daily ||= {});
  const dev = devolutivaVazia();
  const painel = el("div", { class: "dia-painel", role: "tabpanel" });
  let atual = dados.dias[0].dia;

  const abas = dados.dias.map((d) => {
    const b = el("button", { type: "button", role: "tab", class: "dia", "aria-selected": "false", text: `Dia ${d.dia}` });
    b.addEventListener("click", () => { atual = d.dia; desenhar(); });
    return b;
  });

  function desenhar() {
    abas.forEach((b, i) => b.setAttribute("aria-selected", String(dados.dias[i].dia === atual)));
    const d = dados.dias.find((x) => x.dia === atual);
    const escolhida = e[atual];
    const botoes = d.opcoes.map((o, i) => {
      const b = el("button", { type: "button", class: "opcao opcao-dia", text: o.texto });
      b.addEventListener("click", () => { e[atual] = i; desenhar(); aoConcluir(); });
      if (escolhida !== undefined) {
        b.classList.toggle("certa", o.certa);
        b.classList.toggle("errada", i === escolhida && !o.certa);
      }
      return b;
    });
    painel.replaceChildren(el("p", { class: "pergunta", text: `Dia ${d.dia}: "${d.situacao}" O que o time faz?` }), ...botoes);
    if (escolhida === undefined) { dev.hidden = true; return; }
    const o = d.opcoes[escolhida];
    const melhor = d.opcoes.find((x) => x.certa);
    dev.replaceChildren(
      el("p", {}, el("strong", { text: o.certa ? "Boa escolha. " : "Ainda não. " }), o.porque),
      o.certa ? null : el("p", {}, el("strong", { text: "Melhor caminho: " }), `${melhor.texto}. ${melhor.porque}`),
      el("p", { text: dados.fecho }));
    dev.hidden = false;
  }

  desenhar();
  return el("div", { class: "acao", "data-acao": "daily" },
    el("div", { class: "papeis-t mono", text: dados.titulo }),
    el("p", { text: dados.contexto }),
    el("div", { class: "dia-abas", role: "tablist", "aria-label": "Dias da sprint" }, abas), painel, dev);
}

function montarReview(dados, estado, aoConcluir) {
  const e = (estado.escolhas.review ||= { viram: [], confirmado: false });
  const dev = devolutivaVazia();
  const botoes = dados.comentarios.map((c) => {
    const b = el("button", { type: "button", class: "escolha comentario", "aria-pressed": String(e.viram.includes(c.texto)) },
      el("span", { class: "caixa", "aria-hidden": "true", text: "✓" }), el("span", { class: "nome", text: c.texto }));
    b.addEventListener("click", () => {
      const marcado = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(marcado));
      e.viram = marcado ? [...e.viram, c.texto] : e.viram.filter((x) => x !== c.texto);
      e.confirmado = false; dev.hidden = true;
    });
    return el("li", {}, b);
  });

  function mostrar() {
    const intro = e.viram.length === 0 ? "Você não marcou nenhum comentário para virar item." : `Você marcou ${e.viram.length} de ${dados.comentarios.length} comentários.`;
    dev.replaceChildren(el("p", { text: intro }),
      ...dados.comentarios.map((c) => el("p", {}, el("strong", { text: e.viram.includes(c.texto) ? "Marcado: " : "Não marcado: " }), `"${c.texto}" ${c.porque}`)),
      el("p", { text: dados.fecho }));
    dev.hidden = false;
  }

  const confirmar = el("button", { type: "button", class: "btn confirmar", text: "Confirmar" });
  confirmar.addEventListener("click", () => { e.confirmado = true; mostrar(); aoConcluir(); });
  if (e.confirmado) mostrar();
  return el("div", { class: "acao", "data-acao": "review" },
    el("div", { class: "papeis-t mono", text: dados.titulo }),
    el("p", { text: dados.contexto }), el("ul", { class: "escolhas" }, botoes), confirmar, dev);
}

function montarRetro(dados, estado, aoConcluir) {
  const e = (estado.escolhas.retro ||= { cartoes: {}, melhoria: "" });
  const dev = devolutivaVazia();
  const melhoria = el("div", { class: "melhoria", hidden: true });

  function desenharMelhoria() {
    const completos = dados.cartoes.every(([t]) => e.cartoes[t]);
    melhoria.hidden = !completos;
    if (!completos) { melhoria.replaceChildren(); dev.hidden = true; return; }
    const botoes = dados.melhorias.map((m) => {
      const b = el("button", { type: "button", class: "opcao", text: m.texto });
      if (e.melhoria) { b.classList.toggle("certa", m.certa); b.classList.toggle("errada", m.texto === e.melhoria && !m.certa); }
      b.addEventListener("click", () => { e.melhoria = m.texto; desenharMelhoria(); aoConcluir(); });
      return b;
    });
    melhoria.replaceChildren(el("p", { class: "pergunta", text: dados.pergMelhoria }), ...botoes);
    if (!e.melhoria) { dev.hidden = true; return; }
    const m = dados.melhorias.find((x) => x.texto === e.melhoria);
    const melhor = dados.melhorias.find((x) => x.certa);
    dev.replaceChildren(
      el("p", {}, el("strong", { text: m.certa ? "Boa escolha. " : "Ainda não. " }), m.porque),
      m.certa ? null : el("p", {}, el("strong", { text: "Melhor caminho: " }), `${melhor.texto} ${melhor.porque}`),
      el("p", { text: dados.fecho }));
    dev.hidden = false;
  }

  const cartoes = dados.cartoes.map(([texto]) => {
    const botao = (cat, rotulo) => {
      const b = el("button", { type: "button", class: "cat", "data-cat": cat, "aria-pressed": String(e.cartoes[texto] === cat), text: rotulo });
      b.addEventListener("click", () => {
        e.cartoes[texto] = cat;
        linha.querySelectorAll(".cat").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.cat === cat)));
        desenharMelhoria();
      });
      return b;
    };
    const linha = el("li", { class: "cartao" }, el("span", { class: "nome", text: texto }),
      el("span", { class: "cats" }, botao("funcionou", "Funcionou"), botao("atrapalhou", "Atrapalhou")));
    return linha;
  });

  desenharMelhoria();
  return el("div", { class: "acao", "data-acao": "retro" },
    el("div", { class: "papeis-t mono", text: dados.titulo }),
    el("p", { text: dados.contexto }), el("ul", { class: "cartoes" }, cartoes), melhoria, dev);
}

const MONTADORES = { backlog: montarBacklog, planning: montarPlanning, sprintBacklog: montarSprintBacklog, daily: montarDaily, review: montarReview, retro: montarRetro };

// Devolve o elemento .acao da etapa. Etapas ainda sem ação voltam um .acao vazio (escondido por CSS).
export function montarAcao(chave, estado, aoConcluir) {
  const montar = MONTADORES[chave];
  return montar ? montar(ACOES[chave], estado, aoConcluir) : el("div", { class: "acao", "data-acao": chave });
}

const RESUMIDORES = {
  review(estado) {
    const e = estado.escolhas.review;
    return e?.confirmado ? `Você marcou ${e.viram.length} de 3 comentários para virar item no Product Backlog.` : NADA;
  },
  retro(estado) {
    const e = estado.escolhas.retro;
    const n = Object.keys(e?.cartoes || {}).length;
    if (!n) return NADA;
    return e.melhoria ? `Você classificou ${n} de 6 cartões e escolheu a melhoria: ${e.melhoria}` : `Você classificou ${n} de 6 cartões e não escolheu a melhoria.`;
  },
  sprintBacklog(estado) {
    const e = estado.escolhas.sprintBacklog;
    return e?.confirmado ? `Você ligou ${e.vinculadas.length} tarefa(s) à Sprint Goal e marcou ${e.feitas.length} como feita(s).` : NADA;
  },
  daily(estado) {
    const n = Object.keys(estado.escolhas.daily || {}).length;
    return n ? `Você decidiu o que fazer em ${n} de 3 dias do Daily.` : NADA;
  },
  backlog(estado) {
    const e = estado.escolhas.backlog;
    return e?.confirmado ? `Você colocou "${e.topo}" no topo do backlog.` : NADA;
  },
  planning(estado) {
    const e = estado.escolhas.planning;
    if (!e?.confirmado) return NADA;
    const pts = ACOES.planning.itens.filter(([n]) => e.itens.includes(n)).reduce((t, [, p]) => t + p, 0);
    return `Você selecionou ${pts} de ${ACOES.planning.capacidade} pontos e escolheu a meta: ${e.meta || "nenhuma"}.`;
  },
};

// Frase curta do que o aluno fez na etapa, para o resumo final.
export function linhaResumo(chave, estado) {
  return RESUMIDORES[chave]?.(estado) ?? NADA;
}
