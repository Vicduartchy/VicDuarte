/* Concursos CE 2026: quiz, resumos, leis e painel do índice.
   Mesma lógica e mesmas chaves do localStorage da versão anterior (o progresso salvo continua valendo). */

const DADOS = '/concursos/data/';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === false || v == null) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k === 'html') n.innerHTML = v; // só para o conteúdo dos resumos (arquivo do próprio site)
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null) n.append(c);
  return n;
}

const json = (nome) => fetch(DADOS + nome).then((r) => { if (!r.ok) throw new Error(nome); return r.json(); });
const unicos = (arr) => [...new Set(arr)];

/* ── Armazenamento (mesmas chaves de antes) ───────────────── */

const ler = (k, padrao) => { try { const v = localStorage.getItem(k); return v == null ? padrao : JSON.parse(v); } catch { return padrao; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem armazenamento */ } };

const chave = (c, nome) => `quiz_${c}_${nome}`;
const getPontos = (c) => parseInt(localStorage.getItem(chave(c, 'pontos')) || '0', 10) || 0;
const setPontos = (c, n) => { try { localStorage.setItem(chave(c, 'pontos'), String(Math.max(0, n))); } catch { /* ignora */ } };
const getBadges = (c) => ler(chave(c, 'badges'), []);
const leiLida = (id) => localStorage.getItem('lei_lida_' + id) === 'true';

const AVISO = 'concursos:mudou';
const avisar = (concurso) => document.dispatchEvent(new CustomEvent(AVISO, { detail: { concurso } }));

/* ── Níveis e conquistas ─────────────────────────────────── */

const NIVEIS = [
  { nome: 'Calouro', min: 0 },
  { nome: 'Candidato', min: 100 },
  { nome: 'Aprovado', min: 500 },
  { nome: 'Elite', min: 1500 },
];
const nivelDe = (pts) => NIVEIS.filter((n) => pts >= n.min).pop();

const CONQUISTAS = [
  { id: 'primeiro_acerto', label: 'Primeiro acerto', ok: (s) => s.sessao.acertos >= 1 },
  { id: 'streak_3', label: 'Sequência de 3', ok: (s) => s.streak >= 3 },
  { id: 'streak_10', label: '10 seguidas', ok: (s) => s.streak >= 10 },
  { id: 'questoes_25', label: '25 questões', ok: (s) => s.vistas.length >= 25 },
  { id: 'questoes_50', label: '50 questões', ok: (s) => s.vistas.length >= 50 },
  { id: 'questoes_100', label: '100 questões', ok: (s) => s.vistas.length >= 100 },
  { id: 'lei_primeira', label: 'Primeira lei lida' },
  { id: 'lei_materia', label: 'Mestre de uma matéria' },
  { id: 'lei_edital', label: 'Edital completo' },
];
const rotulo = (id) => (CONQUISTAS.find((c) => c.id === id) || {}).label || id;

let tempoAviso;
function aviso(texto) {
  const t = $('#aviso');
  if (!t) return;
  t.textContent = t.classList.contains('on') ? t.textContent + ' · ' + texto.replace('Conquista: ', '') : texto;
  t.classList.add('on');
  clearTimeout(tempoAviso);
  tempoAviso = setTimeout(() => t.classList.remove('on'), 3500);
}

function darConquista(concurso, id) {
  const tem = getBadges(concurso);
  if (tem.includes(id)) return false;
  gravar(chave(concurso, 'badges'), [...tem, id]);
  aviso('Conquista: ' + rotulo(id));
  return true;
}

/* ── Leis ────────────────────────────────────────────────── */

let LEIS = [];

function checarConquistasLeis(concurso) {
  const dele = LEIS.filter((l) => l.concursos.includes(concurso));
  const lidas = dele.filter((l) => leiLida(l.id)).map((l) => l.id);
  if (lidas.length >= 1) darConquista(concurso, 'lei_primeira');
  const grupos = {};
  dele.forEach((l) => { (grupos[l.materia_grupo] ||= []).push(l.id); });
  if (Object.values(grupos).some((ids) => ids.length && ids.every((id) => lidas.includes(id)))) darConquista(concurso, 'lei_materia');
  if (dele.length && lidas.length === dele.length) darConquista(concurso, 'lei_edital');
}

function progressoLeis(concurso) {
  const dele = LEIS.filter((l) => l.concursos.includes(concurso));
  return { lidas: dele.filter((l) => leiLida(l.id)).length, total: dele.length, pontos: getPontos(concurso) };
}

function textoBotaoLei(lei) {
  return leiLida(lei.id) ? 'Lida ✓' : `Marcar como lida (+${lei.pontos_leitura} pts)`;
}

function cartaLei(lei, concurso, mostrarConcursos) {
  const lida = leiLida(lei.id);
  const botao = el('button', { class: 'lei-btn' + (lida ? ' feita' : ''), type: 'button', 'aria-pressed': String(lida), text: textoBotaoLei(lei) });
  botao.addEventListener('click', () => marcarLida(lei.id, concurso));
  return el('article', { class: 'lei' + (lida ? ' lida' : ''), 'data-lei': lei.id },
    el('header', {},
      el('div', {},
        el('span', { class: 'sigla', text: lei.sigla }),
        el('span', { class: 'nome', text: lei.nome }),
        mostrarConcursos ? el('div', { class: 'pills' }, lei.concursos.map((c) => el('span', { text: c.toUpperCase() }))) : null),
      el('a', { class: 'ext', href: lei.url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Abrir ${lei.sigla} no site oficial`, text: 'Texto oficial ↗' })),
    el('ul', {}, lei.artigos_chave.map((a) => el('li', {}, el('b', { text: a.ref }), ' · ' + a.desc))),
    botao);
}

function atualizarCartasLei(id) {
  const lei = LEIS.find((l) => l.id === id);
  $$(`.lei[data-lei="${id}"]`).forEach((c) => {
    const lida = leiLida(id);
    c.classList.toggle('lida', lida);
    const b = $('.lei-btn', c);
    b.classList.toggle('feita', lida);
    b.setAttribute('aria-pressed', String(lida));
    b.textContent = textoBotaoLei(lei);
  });
}

function atualizarPlacarLeis() {
  ['alece', 'tjce', 'sefaz'].forEach((c) => {
    const p = progressoLeis(c);
    const placar = $('#leis-placar-' + c);
    if (placar) placar.textContent = `${p.lidas}/${p.total} leis lidas · ${p.pontos} pts acumulados`;
    const hub = $('#leis-prog-' + c);
    if (hub) hub.textContent = `${p.lidas}/${p.total} lidas`;
  });
}

function marcarLida(id, concurso) {
  const lei = LEIS.find((l) => l.id === id);
  if (!lei) return;
  const pts = getPontos(concurso);
  if (leiLida(id)) {
    localStorage.removeItem('lei_lida_' + id);
    setPontos(concurso, pts - lei.pontos_leitura);
  } else {
    localStorage.setItem('lei_lida_' + id, 'true');
    setPontos(concurso, pts + lei.pontos_leitura);
    checarConquistasLeis(concurso);
  }
  atualizarCartasLei(id);
  atualizarPlacarLeis();
  avisar(concurso);
}

/* ── Quiz ────────────────────────────────────────────────── */

function iniciarQuiz(raiz) {
  const concurso = raiz.dataset.concurso;
  const st = {
    questoes: [], resumos: [], atual: null, filtro: 'todas',
    vistas: ler(chave(concurso, 'seen'), []),
    revisao: ler(chave(concurso, 'revisao'), []),
    sessao: { acertos: 0, total: 0 }, streak: 0,
  };
  const salvar = () => { gravar(chave(concurso, 'seen'), st.vistas); gravar(chave(concurso, 'revisao'), st.revisao); };
  const area = $('#quiz-root');

  const embaralhar = (a) => {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  };

  function fila() {
    let pool = st.questoes;
    if (st.filtro !== 'todas') pool = pool.filter((q) => q.materia === st.filtro);
    const nova = pool.filter((q) => !st.vistas.includes(q.id));
    const rev = pool.filter((q) => st.revisao.includes(q.id) && st.vistas.includes(q.id));
    const resto = pool.filter((q) => st.vistas.includes(q.id) && !st.revisao.includes(q.id));
    return [...embaralhar(nova), ...embaralhar(rev), ...embaralhar(resto)];
  }

  function proxima() {
    const pool = fila();
    if (!pool.length) return vazio();
    if (!pool.some((q) => !st.vistas.includes(q.id)) && st.sessao.total > 0) return fimSessao();
    st.atual = pool[0];
    desenhar();
  }

  function desenhar() {
    const q = st.atual;
    const botaoRev = el('button', { class: 'btn-sec', type: 'button', id: 'btn-revisao', text: st.revisao.includes(q.id) ? 'Na revisão ✓' : 'Marcar para revisão' });
    botaoRev.addEventListener('click', marcarRevisao);
    const botaoProx = el('button', { class: 'btn', type: 'button', id: 'btn-proxima', hidden: true, text: 'Próxima →' });
    botaoProx.addEventListener('click', proxima);
    const alts = el('div', { class: 'alts', id: 'alternativas' }, Object.entries(q.alternativas).map(([letra, texto]) => {
      const b = el('button', { class: 'alt', type: 'button', 'data-letra': letra }, el('b', { text: letra + ')' }), ' ' + texto);
      b.addEventListener('click', () => responder(letra));
      return b;
    }));
    area.replaceChildren(el('article', { class: 'questao' },
      el('div', { class: 'topo' }, el('span', { class: 'materia', text: q.materia }), q.subtopico ? el('small', { text: q.subtopico }) : null),
      el('p', { class: 'enunciado', text: q.enunciado }),
      alts,
      el('div', { id: 'feedback', 'aria-live': 'polite' }),
      el('div', { class: 'acoes' }, botaoRev, botaoProx)));
  }

  function responder(letra) {
    const q = st.atual;
    if (!q || $('#alternativas').dataset.fechada) return;
    $('#alternativas').dataset.fechada = '1';
    if (!st.vistas.includes(q.id)) st.vistas.push(q.id);
    st.sessao.total++;
    const certo = letra === q.resposta;
    $$('.alt', area).forEach((b) => {
      b.disabled = true;
      if (b.dataset.letra === q.resposta) b.classList.add('certa');
      else if (b.dataset.letra === letra && !certo) b.classList.add('errada');
    });
    let pts = getPontos(concurso);
    if (certo) { st.sessao.acertos++; st.streak++; pts += 10 * (st.streak >= 3 ? 2 : 1); }
    else { st.streak = 0; pts += 5; if (!st.revisao.includes(q.id)) st.revisao.push(q.id); }
    setPontos(concurso, pts);
    $('#feedback').replaceChildren(
      el('div', { class: 'fb ' + (certo ? 'ok' : 'no') }, certo ? el('b', { text: 'Correto!' }) : [el('b', { text: 'Incorreto. ' }), `A resposta correta é ${q.resposta}.`]),
      el('div', { class: 'explicacao' }, el('b', { text: 'Por quê: ' }), q.explicacao));
    $('#btn-proxima').hidden = false;
    $('#btn-proxima').focus();
    conquistasQuiz();
    salvar();
    placar();
  }

  function conquistasQuiz() {
    CONQUISTAS.forEach((c) => { if (c.ok && c.ok(st)) darConquista(concurso, c.id); });
  }

  function marcarRevisao() {
    if (!st.atual) return;
    const id = st.atual.id;
    const i = st.revisao.indexOf(id);
    if (i >= 0) st.revisao.splice(i, 1); else st.revisao.push(id);
    salvar();
    $('#btn-revisao').textContent = st.revisao.includes(id) ? 'Na revisão ✓' : 'Marcar para revisão';
  }

  function recomecar() {
    if (st.filtro === 'todas') st.vistas = [];
    else {
      const ids = st.questoes.filter((q) => q.materia === st.filtro).map((q) => q.id);
      st.vistas = st.vistas.filter((id) => !ids.includes(id));
    }
    salvar();
    st.sessao = { acertos: 0, total: 0 };
    st.streak = 0;
    placar();
    proxima();
  }

  function vazio() {
    const mat = st.filtro === 'todas' ? 'todas as matérias' : st.filtro;
    const b = el('button', { class: 'btn', type: 'button', text: 'Recomeçar' });
    b.addEventListener('click', recomecar);
    area.replaceChildren(el('div', { class: 'vazio' }, el('h3', { text: `Você já respondeu todas as questões de ${mat}.` }), el('p', { text: 'Quer recomeçar do zero?' }), b));
  }

  function fimSessao() {
    const pct = st.sessao.total ? Math.round((st.sessao.acertos / st.sessao.total) * 100) : 0;
    const msg = pct >= 70 ? 'Excelente desempenho. Continue assim!' : pct >= 50 ? 'Bom progresso. Revise os temas errados.' : 'Revise o conteúdo e tente novamente.';
    const n = nivelDe(getPontos(concurso));
    $('#fim-corpo').replaceChildren(
      el('div', { class: 'pct', text: pct + '%' }),
      el('p', { class: 'res', text: `${st.sessao.acertos} acerto${st.sessao.acertos !== 1 ? 's' : ''} em ${st.sessao.total} questão${st.sessao.total !== 1 ? 'ões' : ''}` }),
      el('p', { text: msg }),
      el('p', { class: 'niv' }, el('b', { text: getPontos(concurso) }), ' pontos · nível ', el('b', { text: n.nome })));
    const d = $('#fim');
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  function filtros() {
    const materias = unicos(st.questoes.map((q) => q.materia));
    const box = $('#filtro-materias');
    box.replaceChildren(...['todas', ...materias].map((m) => {
      const b = el('button', { class: 'chip', type: 'button', 'aria-pressed': String(m === st.filtro), text: m === 'todas' ? 'Todas' : m });
      b.addEventListener('click', () => {
        st.filtro = m;
        st.sessao = { acertos: 0, total: 0 };
        st.streak = 0;
        $$('.chip', box).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
        placar();
        proxima();
      });
      return b;
    }));
  }

  function placar() {
    const pts = getPontos(concurso);
    $('#pontos').textContent = pts;
    $('#nivel').textContent = nivelDe(pts).nome;
    $('#streak').textContent = st.streak;
    $('#acertos').textContent = st.sessao.acertos;
    $('#respondidas').textContent = st.sessao.total;
    const materias = unicos(st.questoes.map((q) => q.materia));
    $('#progresso-materias').replaceChildren(...materias.map((m) => {
      const total = st.questoes.filter((q) => q.materia === m).length;
      const vistas = st.questoes.filter((q) => q.materia === m && st.vistas.includes(q.id)).length;
      const pct = total ? Math.round((vistas / total) * 100) : 0;
      const barra = el('div', { class: 'barra', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': m }, el('i'));
      barra.firstChild.style.width = pct + '%';
      return el('div', { class: 'prog' }, el('div', {}, el('span', { text: m }), el('b', { text: pct + '%' })), barra);
    }));
    const tem = getBadges(concurso);
    $('#conquistas').replaceChildren(...CONQUISTAS.map((c) => el('span', { class: 'selo' + (tem.includes(c.id) ? '' : ' trancado'), text: c.label })));
  }

  function resumos() {
    $('#resumos-root').replaceChildren(...st.resumos.map((r) => el('details', { class: 'resumo' },
      el('summary', { text: r.materia }),
      el('div', { class: 'conteudo' }, r.subtopicos.map((s) => el('div', {}, el('h4', { text: s.titulo }), el('div', { html: s.conteudo })))))));
  }

  /* abas */
  const abas = $$('[role=tab]', raiz);
  abas.forEach((a) => a.addEventListener('click', () => {
    abas.forEach((x) => { const on = x === a; x.setAttribute('aria-selected', String(on)); $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  }));

  $('#fim-recomecar').addEventListener('click', () => { $('#fim').close(); recomecar(); });
  $('#fim-fechar').addEventListener('click', () => $('#fim').close());
  document.addEventListener(AVISO, (e) => { if (e.detail.concurso === concurso) placar(); });

  Promise.all([json(`questoes-${concurso}.json`), json(`resumos-${concurso}.json`), json('leis.json')])
    .then(([q, r, l]) => {
      st.questoes = q.questoes;
      st.resumos = r.resumos;
      LEIS = l.leis;
      const lista = LEIS.filter((x) => x.concursos.includes(concurso));
      $('#leis-root').replaceChildren(...lista.map((x) => cartaLei(x, concurso, false)));
      filtros();
      resumos();
      atualizarPlacarLeis();
      placar();
      proxima();
    })
    .catch(() => { area.replaceChildren(el('p', { class: 'erro', role: 'alert', text: 'Não foi possível carregar as questões. Verifique a conexão e recarregue a página.' })); });
}

/* ── Índice: progresso por concurso e leis do edital ─────── */

function iniciarIndice(raiz) {
  const concursos = ['alece', 'tjce', 'sefaz'];
  const totais = JSON.parse($('#totais', raiz).textContent);
  const pintar = () => concursos.forEach((c) => {
    const vistas = ler(chave(c, 'seen'), []).length;
    const pct = Math.min(100, Math.round((vistas / totais[c]) * 100));
    const barra = $(`#hub-prog-${c}`);
    if (barra) barra.style.width = pct + '%';
    const rot = $(`#hub-prog-${c}-label`);
    if (rot) rot.textContent = `${pct}% respondidas`;
  });
  pintar();
  json('leis.json').then((d) => {
    LEIS = d.leis;
    concursos.forEach((c) => {
      const box = $('#leis-hub-' + c);
      if (box) box.replaceChildren(...LEIS.filter((l) => l.concursos.includes(c)).map((l) => cartaLei(l, c, true)));
    });
    atualizarPlacarLeis();
  }).catch(() => $$('[id^=leis-hub-]').forEach((b) => { b.textContent = 'Não foi possível carregar as leis agora.'; }));
}

const quiz = $('[data-concurso]');
if (quiz) iniciarQuiz(quiz);
const indice = $('[data-indice]');
if (indice) iniciarIndice(indice);
