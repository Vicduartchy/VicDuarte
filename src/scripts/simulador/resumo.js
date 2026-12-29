// Resumo do ciclo: o que o aluno fez em cada etapa, quem conduz o quê e os termos do Guia do Scrum 2020.
import { el } from "./dom.js";
import { PAPEIS, NIVEL, ETAPAS, EQUIVALENCIAS } from "./roteiro.js";
import { linhaResumo } from "./acoes.js";

function statusChecagem(etapa, estado) {
  const i = estado.checagens[etapa.chave];
  if (i === undefined) return "não respondida";
  return etapa.checagem.opcoes[i].certa ? "certa" : "errada";
}

export function montarResumo(estado, aoRecomecar) {
  const secoes = ETAPAS.map((e, i) => el("section", { class: "resumo-etapa" },
    el("h3", { text: `${i + 1}. ${e.titulo}` }),
    el("p", { text: e.intro }),
    el("p", { class: "resumo-fez", text: linhaResumo(e.chave, estado) }),
    el("p", { class: "resumo-check", text: `Checagem: ${statusChecagem(e, estado)}` })));

  // Quem conduz o quê: papéis que conduzem cada etapa.
  const quadro = Object.entries(PAPEIS).map(([id, r]) => {
    const conduz = ETAPAS.filter((e) => e.papeis.some(([p, nivel]) => p === id && nivel === "lead")).map((e) => e.curto);
    return el("li", {}, el("strong", { text: `${r.nome}: ` }), conduz.length ? `${NIVEL.lead.toLowerCase()} ${conduz.join(", ")}.` : "apoia as etapas, sem conduzir nenhuma.");
  });

  const termos = EQUIVALENCIAS.map(([aqui, guia]) => el("li", { text: `${aqui} = ${guia}` }));

  const recomecar = el("button", { type: "button", id: "recomecar", class: "btn", text: "Recomeçar" });
  recomecar.addEventListener("click", aoRecomecar);

  return el("div", { id: "resumo", class: "resumo" },
    el("p", { class: "intro", text: "Este foi o seu ciclo de sprint, do backlog à retrospectiva." }),
    ...secoes,
    el("section", { class: "resumo-bloco" }, el("h3", { text: "Quem conduz o quê" }), el("ul", { class: "resumo-lista" }, quadro)),
    el("section", { class: "resumo-bloco" }, el("h3", { text: "Termos do Guia do Scrum 2020" }),
      el("p", { text: "Este simulador usa nomes mais comuns no mercado. No Guia, os termos são estes:" }), el("ul", { class: "resumo-lista" }, termos)),
    recomecar);
}
