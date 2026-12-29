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

const MONTADORES = { backlog: montarBacklog, planning: montarPlanning };

// Devolve o elemento .acao da etapa. Etapas ainda sem ação voltam um .acao vazio (escondido por CSS).
export function montarAcao(chave, estado, aoConcluir) {
  const montar = MONTADORES[chave];
  return montar ? montar(ACOES[chave], estado, aoConcluir) : el("div", { class: "acao", "data-acao": chave });
}

const RESUMIDORES = {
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
