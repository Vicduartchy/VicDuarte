// Gera o sitemap a partir das mesmas listas que montam as páginas (sem pacote extra).
import ferramentas from "../data/ferramentas.json";
import concursos from "../data/concursos.json";

const SITE = "https://vicduarte.com.br";

export function GET() {
  const caminhos = [
    "/",
    "/experimentacoes/",
    ...ferramentas.map((t) => `/experimentacoes/${t.slug}/`),
    "/livro/",
    "/concursos/",
    ...concursos.map((c) => `/concursos/${c.id}/`),
    "/simulador-sprint/",
    "/quickflow/",
    "/publicacoes/",
    "/alunos/",
    "/consultorias/",
    "/palestras/",
    "/contato/",
    "/professor-enade.html",
  ];
  const corpo = caminhos.map((c) => `  <url><loc>${SITE}${c}</loc></url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${corpo}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
