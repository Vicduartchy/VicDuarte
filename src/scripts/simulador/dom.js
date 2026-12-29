// Utilitários de DOM do simulador. O HTML é montado com textContent e createElement (sem innerHTML).

const SVGNS = "http://www.w3.org/2000/svg";

export function el(tag, attrs = {}, ...filhos) {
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

export function svg(tag, attrs = {}) {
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

export function icone(chave) {
  const s = svg("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" });
  s.append(svg("path", { d: ICONES[chave], stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" }));
  return s;
}
