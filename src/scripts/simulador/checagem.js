// Pergunta de checagem de cada etapa. Errar nunca bloqueia nada: a devolutiva só explica.
import { el } from "./dom.js";

export function montarChecagem(etapa, estado, aoResponder) {
  const { pergunta, opcoes } = etapa.checagem;
  const devolutiva = el("div", { class: "devolutiva", role: "status", hidden: true });
  const botoes = opcoes.map((o, i) => {
    const b = el("button", { type: "button", class: "opcao", "aria-pressed": "false", text: o.texto });
    b.addEventListener("click", () => responder(i, true));
    return b;
  });

  function responder(i, nova) {
    estado.checagens[etapa.chave] = i;
    const escolhida = opcoes[i];
    botoes.forEach((b, j) => {
      b.classList.toggle("certa", opcoes[j].certa);
      b.classList.toggle("errada", j === i && !opcoes[j].certa);
      b.setAttribute("aria-pressed", String(j === i));
    });
    const certa = opcoes.find((o) => o.certa);
    devolutiva.replaceChildren(
      el("strong", { text: escolhida.certa ? "Certo. " : "Ainda não. " }),
      el("span", { text: escolhida.porque }),
      escolhida.certa ? null : el("p", {}, el("strong", { text: "Resposta certa: " }), `${certa.texto}. ${certa.porque}`),
    );
    devolutiva.hidden = false;
    if (nova) aoResponder();
  }

  const caixa = el("section", { class: "checagem", "aria-label": "Checagem de entendimento" },
    el("div", { class: "papeis-t mono", text: "Cheque o que entendeu" }),
    el("p", { class: "pergunta", text: pergunta }),
    botoes, devolutiva);
  const anterior = estado.checagens[etapa.chave];
  if (anterior !== undefined) responder(anterior, false);
  return caixa;
}
