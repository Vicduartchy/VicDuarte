# Vic Duarte — Site Pessoal

Site estático de Victoria Duarte — professora e Agile Coach, gerado com Astro (fase 2027, desde 28/12/2026). Documento de design: `docs/superpowers/specs/2026-12-28-site-vic-duarte-astro-design.md`.

## Stack

- Astro (saída estática) + CSS e JS próprios, sem Bootstrap e sem CDN nas páginas novas
- Paleta: navy `#092140`, coral `#BF452A`, `#D99789`, `#F2C5BB`, fundo `#F2F2F2`; fonte Bricolage Grotesque hospedada no próprio site
- Concursos e Simulador de Sprint já foram refeitos em Astro (mobile first, sem Bootstrap/CDN). Só o PROFESSOR-ENADE continua em `public/` com Bootstrap/CDN até ser refeito
- Hospedagem: Vercel (domínio `vicduarte.com.br`, registrado no Registro.br; DNS na zona do Registro.br)
- Repo: `github.com/Vicduartchy/VicDuarte`

## Restrição básica do projeto: tudo em plano gratuito

**Premissa inegociável.** Este projeto não tem orçamento pra pagar por nenhum serviço — nem Firebase, nem Vercel, nem qualquer API de IA, nem qualquer outra peça de infra. Qualquer sugestão, plano ou implementação (minha, do Claude Code, ou de qualquer sessão futura) precisa verificar isso **antes** de implementar, não depois.

**Regra prática:** se a documentação oficial de um serviço mencionar que uma feature "requer" um plano pago, um cartão vinculado, ou "upgrade" pra funcionar, isso vira uma **pergunta pra Vic antes de implementar**, nunca uma decisão automática. Nunca vincular cartão de crédito a nenhuma conta/projeto novo sem confirmação explícita e por escrito da Vic.

**Checklist ao criar qualquer projeto/conta novo numa plataforma:**
1. Confirmar que o plano ativado é o gratuito (ex.: Spark no Firebase, Hobby na Vercel), nunca o pago-por-uso
2. Confirmar que nenhum cartão de crédito foi vinculado
3. Se algo exigir cartão pra sequer ser criado, parar e perguntar — não presumir que "só vai ficar dentro da cota grátis mesmo"

**O que já sabemos que exige plano pago (não usar sem aprovação explícita):**
- **Firebase Cloud Storage** — desde fev/2026 exige Blaze (cartão vinculado) mesmo dentro da cota grátis
- **Firebase Auth por SMS/telefone** — exige Blaze; usamos só e-mail/senha, que é gratuito até 50.000 usuários ativos/mês no plano Spark
- **Firebase Cloud Functions** (incluindo Blocking Functions) — geralmente exige Blaze acima de cotas mínimas
- **Vercel**: qualquer feature marcada como "Pro" ou "Enterprise" na doc — o projeto está no Hobby

**O que confirmadamente é gratuito e já está em uso:**
- Firebase Auth (e-mail/senha), Spark plan, sem cartão
- Vercel Hobby (hospedagem + função serverless)
- Gemini API via chave gratuita (`GEMINI_API_KEY`), tier gratuito do Google AI Studio

## Regra de design: mobile first

O site é pensado primeiro para o celular e depois se adapta ao desktop. CSS novo começa no estilo do celular (390 px) e só acrescenta com `@media(min-width:...)`. Alvos de toque com pelo menos 44 px, sem rolagem lateral. `tests/mobile.spec.js` confere isso em todas as páginas novas.

## Arquivos principais

```
astro.config.mjs               # Configuração do Astro (estático, sem CSS/JS inline)
src/layouts/Base.astro         # Estrutura comum: cabeçalho, rodapé, scripts
src/components/                # Header.astro (menu e item ativo) e Footer.astro
src/pages/                     # Páginas novas: index, experimentacoes/, livro/, contato/, consultorias/, palestras/, publicacoes/, alunos/, concursos/, simulador-sprint/
src/data/ferramentas.json      # Ferramentas (textos, imagens, links): uma ferramenta nova = um bloco neste arquivo
src/data/publicacoes.json      # Os 12 posts do LinkedIn
src/styles/ · src/scripts/     # CSS e JS do site novo (site.js, forms.js, filtro.js, tools.js, concursos.js, simulador.js)
src/scripts/simulador/         # Simulador de sprint: roteiro.js (todo o texto e os dados), checagem.js, acoes.js, resumo.js, dom.js
public/assets/                 # Logo, fonte, fotos e capturas em WebP (use scripts/otimizar-imagens.mjs)
public/professor-enade.html · concursos/data/ · static/   # PROFESSOR-ENADE (antigo) e os JSON de questões dos Concursos
api/                           # Funções serverless (Gemini, métricas)
tests/                         # Playwright: navegação, integridade, comportamento, segurança, PROFESSOR-ENADE
```

Formulários: o de download do livro e o de contato enviam para Google Forms (códigos `entry.*` em `src/pages/livro/index.astro` e `src/scripts/forms.js`). O envio só acontece nos endereços do site publicado; em testes e pré-visualizações nada é enviado.

## Testes

```bash
npm test              # constrói o site (astro build) e roda todos os testes sobre a pasta dist/
npm run test:nav      # só navegação e links
npm run test:html     # só integridade HTML
npm run test:behavior # só comportamento JS (filtros, lightbox, formulários)
npx playwright test seguranca   # CSP, scripts inline, links externos, redirecionamentos
npm run dev           # site local com atualização ao vivo
npm run test:report   # abre relatório HTML do último run
```

O pre-push hook bloqueia `git push` se testes falharem. O hook executa `npm run test:nav` apenas — a suite de navegação, a mais crítica para regressões.

Use `git push --no-verify` para forçar push em emergência **(só funciona em branches, `main` é protegida — ver seção CI/CD abaixo).**

## CI/CD — main protegida, deploy só via PR verde

**`main` tem branch protection ativa desde 22/08/2026.** Push direto (mesmo por admin/token) é recusado com HTTP 409. Toda mudança precisa passar por:

```
branch nova → commit(s) → push da branch → abrir PR → CI (GitHub Actions) roda
   → se "Testes (Playwright)" passar → merge do PR → main atualizado
   → Vercel detecta o push em main → build → deploy em produção (~30s)
```

Regras configuradas em `Settings → Branches → main`:
- Require status check `Testes (Playwright)` passando (workflow `.github/workflows/ci.yml`)
- `strict: true` — a branch precisa estar atualizada com `main` antes do merge
- `enforce_admins: true` — ninguém pula a fila, nem token de admin
- Sem force-push, sem deleção da branch `main`

```bash
# Fluxo manual (terminal):
git checkout -b feat/minha-mudanca
git add <arquivos> && git commit -m "tipo: descrição"
git push origin feat/minha-mudanca
gh pr create --base main --fill
gh pr checks --watch
gh pr merge --squash --delete-branch
```

```bash
# Fluxo automatizado (API do GitHub, sem gh CLI — usado pelo Claude neste repo):
# 1. GET  /repos/.../git/ref/heads/main               → sha atual
# 2. POST /repos/.../git/refs                          → cria branch nova a partir do sha
# 3. PUT  /repos/.../contents/{path}?ref=<branch>       → commit(s) na branch nova
# 4. POST /repos/.../pulls                              → abre PR branch → main
# 5. GET  /repos/.../commits/{sha}/check-runs (polling) → aguarda "Testes (Playwright)" = success
# 6. PUT  /repos/.../pulls/{n}/merge  (merge_method=squash) → merge
# 7. DELETE /repos/.../git/refs/heads/<branch>          → limpa a branch
# → Vercel detecta o push em main e publica sozinho
```

Vercel project ID: `prj_5MGmD0siE0ztl2WT2qUjxz6gxRAU`  
Team: `vic-duartes-projects` (`team_8IfJWZ6dAMniwjiT22ARaIxF`)

## Segurança

Prioridade alta do projeto (definida em 28/12/2026). Regras já aplicadas e que devem ser mantidas:

- **Cabeçalhos** em `vercel.json`: HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP. As páginas novas têm CSP completa **enforçada** (`script-src 'self'`, sem `unsafe-inline` em scripts, sem CDN; só `docs.google.com` em `connect-src` e `form-action`). A página antiga (`professor-enade`) mantém a CSP parcial + Report-Only até serem refeitas. Nunca adicionar script inline, `onclick` ou CDN em página nova: `tests/seguranca.spec.js` falha.
- **SRI**: todo `<link>`/`<script>` de CDN leva `integrity` + `crossorigin="anonymous"`, com versão fixa. Ao trocar a versão de Bootstrap ou Font Awesome, recalcular o hash (sha384).
- **Dependências**: `npm audit` zerado em 28/12/2026. Rodar `npm audit` antes de cada release.
- Nunca colocar segredos no código. A chave web do Firebase é pública por natureza; a restrição por domínio é feita no Google Cloud.

## Convenção de commits

Seguir o padrão já estabelecido no histórico:

```
feat: descrição de nova funcionalidade
fix: descrição de correção de bug
docs: atualização de documentação
style: mudança visual/CSS sem alterar comportamento
```

## Agentes disponíveis

- `ux-ui-dev-expert` — auditoria e melhorias de UX/UI com Chrome DevTools
  - Memória persistente em `.claude/agent-memory/ux-ui-dev-expert/`

## Issues conhecidos (a corrigir)

Lista revisada em 28/12/2026. Nenhum item aberto.

Resolvidos (não reabrir sem checar antes):
- ~~`.icon-box-modern` com regra mobile duplicada em `style.css`~~ — unificada em um só bloco (60px no mobile, mesmo tamanho efetivo de antes)
- ~~Hero logo com lazy-load~~ — já usa `fetchpriority="high"`, sem lazy
- ~~Tags HTML malformadas em index.html/publicacoes.html~~ — sem vazamento de tag hoje
- ~~Meta description ausente~~ — presente em todas as páginas testadas
- ~~Copyright 2025~~ — todos os footers em 2026
- ~~Back-to-top sem handler~~ — handler presente e funcional em `main.js`
- ~~3 links `href="#"` mortos em `consultorias.html` e `palestras.html`~~ — corrigido (agora abrem `#contactModal`)
