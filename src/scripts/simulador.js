// Simulador de ciclo de sprint. Tudo roda no navegador; nenhum dado é coletado.
// O HTML é montado com textContent (sem innerHTML), então o conteúdo abaixo nunca vira código.

import { el, svg, icone } from "./simulador/dom.js";
import { PAPEIS, NIVEL, ROTULO, ETAPAS } from "./simulador/roteiro.js";
import { montarChecagem } from "./simulador/checagem.js";
import { montarAcao } from "./simulador/acoes.js";
import { montarResumo } from "./simulador/resumo.js";

function iniciar() {
  const raiz = document.getElementById("simulador");
  if (!raiz) return;
  const n = ETAPAS.length;
  const estado = { atual: 0, escolhas: {}, checagens: {} };

  const indicador = document.getElementById("indicador");
  const passos = document.getElementById("passos");
  const aneis = document.getElementById("anel");
  const pill = document.getElementById("pill");
  const titulo = document.getElementById("etapa-titulo");
  const corpo = document.getElementById("etapa-corpo");
  const prev = document.getElementById("voltar");
  const next = document.getElementById("avancar");
  const status = document.getElementById("status");

  // Anel (só aparece em telas largas; no celular os passos viram 6 marcadores numerados)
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
    const b = el("button", { type: "button", class: "passo", "data-i": String(i), "aria-label": e.curto },
      el("span", { class: "passo-n", "aria-hidden": "true", text: String(i + 1) }),
      el("span", { class: "passo-ico", "aria-hidden": "true" }, icone(e.icone)),
      el("span", { class: "passo-txt", "aria-hidden": "true", text: e.curto }));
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
        return el("div", { class: `papel ${nivel === "none" ? "nao" : ""}` },
          el("span", { class: "avatar", style: `--c:${r.cor};--ic:${id === "po" ? "#092140" : "#fff"}` }, icone(id)),
          el("div", { class: "papel-info" },
            el("div", { class: "papel-topo" }, el("span", { class: "papel-nome", text: r.nome }), el("span", { class: `nivel ${nivel}`, text: NIVEL[nivel] })),
            el("p", { class: "papel-nota", text: nota })));
      }));
  }

  function desenhar() {
    const resumo = estado.atual === n;
    const e = ETAPAS[Math.min(estado.atual, n - 1)];
    pill.className = resumo ? "pill" : `pill ${e.tipo}`;
    pill.textContent = resumo ? "Resumo" : ROTULO[e.tipo];
    titulo.textContent = resumo ? "Resumo do ciclo" : e.titulo;
    if (resumo) corpo.replaceChildren(montarResumo(estado, recomecar));
    else corpo.replaceChildren(el("p", { class: "intro", text: e.intro }), montarAcao(e.chave, estado, () => {}), montarChecagem(e, estado, () => {}), papeisHtml(e));
    fatias.forEach((f, i) => {
      const ativa = i === estado.atual;
      f.classList.toggle("ativa", ativa);
      f.style.transform = ativa ? `translate(${f.dataset.dx}px, ${f.dataset.dy}px)` : "";
    });
    passos.querySelectorAll(".passo").forEach((b, i) => {
      b.classList.toggle("ativo", i === estado.atual);
      if (i === estado.atual) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    const cs = document.getElementById("centro-sub");
    cs.textContent = resumo ? "ciclo completo" : `passo ${estado.atual + 1} de ${n}`;
    cs.style.fill = e.cor;
    indicador.textContent = resumo ? "Resumo do ciclo" : `Etapa ${estado.atual + 1} de ${n} · ${e.curto}`;
    status.textContent = resumo ? "Resumo do ciclo" : `Etapa ${estado.atual + 1} de ${n}: ${e.titulo}`;
    prev.disabled = estado.atual === 0;
    next.hidden = resumo;
    next.textContent = estado.atual === n - 1 ? "Ver resumo →" : "Avançar →";
  }

  function recomecar() {
    estado.escolhas = {}; estado.checagens = {};
    ir(0);
  }

  let ultimoAvanco = -Infinity;
  const painel = document.querySelector(".painel");
  // Só Avançar repetido em sequência é barrado; qualquer outra navegação libera a trava.
  function ir(i, doAvancar = false) {
    if (!doAvancar) ultimoAvanco = -Infinity;
    estado.atual = i; desenhar();
    // No celular o painel fica abaixo dos marcadores: leva a tela até o início dele.
    if (window.innerWidth < 960) {
      const topo = painel.getBoundingClientRect().top;
      if (topo < 60 || topo > window.innerHeight * 0.6) {
        const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        painel.scrollIntoView({ block: "start", behavior: calmo ? "auto" : "smooth" });
      }
    }
  }

  prev.addEventListener("click", () => { if (estado.atual > 0) ir(estado.atual - 1); });
  // Ignora a segunda ativação de Avançar em até 250 ms (clique duplo não pula etapa).
  next.addEventListener("click", () => {
    const agora = performance.now();
    if (agora - ultimoAvanco < 250) return;
    ultimoAvanco = agora;
    if (estado.atual < n) ir(estado.atual + 1, true);
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.target.closest?.("[role=tablist], .acao, .checagem")) return;
    if (ev.key === "ArrowRight") next.click();
    if (ev.key === "ArrowLeft") prev.click();
  });

  desenhar();
}

iniciar();
