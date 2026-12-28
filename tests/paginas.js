// Lista única das páginas do site, usada por todos os testes.
import ferramentas from '../src/data/ferramentas.json' with { type: 'json' };

export const PAGINAS_NOVAS = [
  '/',
  '/experimentacoes/',
  ...ferramentas.map((t) => `/experimentacoes/${t.slug}/`),
  '/livro/',
  '/livro/obrigada/',
  '/contato/',
  '/consultorias/',
  '/palestras/',
  '/publicacoes/',
  '/alunos/',
];

// Páginas antigas que continuam como estavam no primeiro lançamento.
export const PAGINAS_ANTIGAS = ['/professor-enade.html', '/simulador-sprint.html', '/concursos/'];

export const FERRAMENTAS = ferramentas;
