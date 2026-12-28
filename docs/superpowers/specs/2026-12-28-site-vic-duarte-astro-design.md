# Site Vic Duarte 2027: documento de design

Data: 28/12/2026. Status: rascunho para aprovação da Vic. Nada do site novo foi publicado.
Local final no repositório: `docs/superpowers/specs/2026-12-28-site-vic-duarte-astro-design.md` (entrar por branch e PR).

## 1. Intenção e motivo

Vic segue como professora e Agile Coach e quer renovar a imagem para 2027. O site precisa funcionar como **portfólio para empregadores e contratantes** e como **ponto de apoio para alunos**, com cara profissional, sem aparência de página feita por IA, de modelo comprado ou de currículo online. O foco é o **livro** e as **experimentações com IA** (ferramentas que ela criou). Segurança é prioridade máxima.

## 2. Objetivos, não objetivos e antiobjetivos

Objetivos
- Reproduzir no código final o protótipo aprovado (pasta `prototipos-site`), com identidade nova: logo "E" (post-it "vd"), fonte Bricolage Grotesque, paleta navy #092140, coral #BF452A, #D99789, #F2C5BB e fundo #F2F2F2.
- Manter no ar tudo que existe hoje (nada é arquivado), na aba "Experimentações com IA".
- Cabeçalhos de segurança aplicados, CSP em modo bloqueio, sem código de terceiros e sem dependência de CDN.
- Carregamento rápido, acessível (teclado, contraste, `prefers-reduced-motion`) e bom no celular.

Não objetivos
- Não criar logins nem áreas restritas novas. Não criar banco de dados novo.
- Não comprar domínio nem contratar plano pago.
- Não migrar as ferramentas (QuickFlow, Lean game) para dentro do site; elas continuam em seus endereços.

Antiobjetivos (seria falha mesmo que "funcionasse")
- Publicar dado interno da Hapvida, dado da CPA, dado pessoal (treino, finanças, vida pessoal) ou comparação entre squads.
- Mostrar rostos de alunos ou colegas sem confirmação da Vic.
- Voltar a usar a palavra "coacheia".
- Subir direto para a `main`.

## 3. Restrições

- Planos gratuitos, sem cartão. Perguntar antes de qualquer opção paga.
- Repositório `Vicduartchy/VicDuarte`, hospedagem Vercel. Fluxo obrigatório: branch, pull request, testes Playwright (`Testes (Playwright)`), e só então merge, com a permissão da Vic a cada merge.
- Ao renomear arquivos, atualizar o `vercel.json`.
- Nunca gravar token, senha ou chave no código ou na memória. A chave web do Firebase é pública por natureza, mas deve ser restrita por domínio pela Vic.
- Domínios vicduarte.site e vicduarte.com estão expirados. O site responde em vic-duarte-site.vercel.app até a Vic recomprar.
- Ferramentas mantêm a restrição original (login Unichristus, código de sessão etc.). Links só para ferramentas abertas criadas por ela; itens institucionais, o hub da Hapvida e o app de treino entram apenas como descrição.

## 4. Abordagens consideradas

| Opção | Vantagem | Custo |
|---|---|---|
| A. Astro estático (escolhida) | Gera HTML puro sem JavaScript por padrão, bom para CSP rígida e desempenho; componentes e dados reaproveitados (cabeçalho, rodapé, cartões); superfície de ataque mínima | Etapa de build e aprendizado de uma ferramenta nova |
| B. HTML escrito à mão (como o protótipo) | Nenhuma ferramenta nova | Cabeçalho e rodapé repetidos em cada página; fácil gerar inconsistência |
| C. Next.js | Muito recurso | Pesado demais para um site estático e mais código de terceiros para manter |

Vic escolheu o Astro. Como ela não é desenvolvedora, cada comando é explicado em linguagem simples e nada é alterado no código sem confirmação.

## 5. Estrutura de páginas

Menu: Início · O quadro · Experimentações com IA · Livro · Publicações · Alunos · botão Contato.

| Página | Conteúdo |
|---|---|
| Início | Hero, "O quadro" (Ensina / Orienta / Constrói), Experimentações com IA, Livro, faixa de fotos, Trajetória |
| Experimentações com IA | Portfólio com filtro "Para usar" e "Só descrição" |
| 8 páginas de ferramenta | QuickFlow, Simulador de Sprint, Concursos CE 2026, Lean Construction Game (com link); PROFESSOR-ENADE, painéis da CPA, hub interno de demandas, Treino da Vic (só descrição) |
| Livro e Obrigada | Opções de leitura, formulário de download (Google Form existente), PDFs PT-BR e EN-US |
| Contato | Formulário ligado ao Google Form de contato |
| Consultorias, Palestras | Textos do site antigo, botões levam ao Contato com o assunto escolhido |
| Publicações | 12 posts do LinkedIn com filtro por tema (conferidos pela Vic como reais) |
| Alunos | Página simples que levará ao NotebookLM; botão "Em breve" até a Vic informar o link |

Ficam de fora: AgileManager (inacabado), Jogo ENADE Civil (pausado) e Vivi (a refazer).

## 6. Segurança (requisitos)

1. **CSP em modo bloqueio** (hoje está só em modo relatório): sem `unsafe-inline` em scripts. Os scripts inline do protótipo viram arquivos próprios.
2. Bootstrap, ícones e fontes hospedados no próprio site, sem CDN; nenhum script de terceiros.
3. `form-action` e `connect-src` liberam apenas `docs.google.com`, necessário para os Google Forms.
4. Cabeçalhos já existentes (HSTS, X-Content-Type-Options, frame-ancestors/X-Frame-Options, Referrer-Policy, Permissions-Policy) mantidos e conferidos.
5. Links externos com `rel="noopener noreferrer"`; parâmetros da URL (como `?assunto=`) só aceitam valores de uma lista permitida.
6. Formulários com campo-isca contra robôs; nenhuma resposta é guardada no site, tudo vai para o Google Forms da Vic.
7. Rate limiting para a função que chama o Gemini (pendente do site atual) e chave do Firebase restrita por domínio (ação da Vic).
8. Dependabot e secret scanning ativados no GitHub; `npm audit` sem vulnerabilidades altas; 2FA em GitHub, Vercel e no registro do domínio (ação da Vic).
9. Verificação de segredos antes de cada PR.

## 7. Decisões já tomadas pela Vic

- Logo "E", frase "Ensina. Orienta. Constrói.", menu no topo, efeitos dinâmicos leves.
- Seção "O quadro" antes de Experimentações, e Livro depois.
- Sem botão "Sou aluno"; sem faixa de nomes rolando; imagens menores e fluidas; prints de cada ferramenta.
- Alunos: uma página que depois aponta para o NotebookLM.
- Publicações do LinkedIn são reais.
- Formulário de contato: Google Form "Contato - Vic Duarte (site 2027)", assuntos consultoria, palestra ou workshop, livro, convite ou parceria.

## 8. Escolhas minhas (a Vic pode corrigir)

- Amazon: "Kindle" e "Comprar" usam o mesmo link, como no site antigo.
- E-mail não aparece em texto na página de contato (anti-spam); o formulário e o LinkedIn bastam.
- "Trajetória" sai do menu, permanece na página inicial e no rodapé.
- Prints de Treino, CPA e hub Hapvida são ilustrações com dados fictícios, marcadas como tal.
- Imagens convertidas para WebP, com tamanhos responsivos.
- Redirecionamentos 301 dos endereços antigos (`/livro.html`, `/disciplinas.html`, `/ferramentas.html`, `/download-livro.html` etc.) para os novos.
- Páginas que já funcionam e continuam como estão no primeiro lançamento: `simulador-sprint.html`, `/concursos/`, `professor-enade.html` e a pasta `api/`.

## 9. O que fica para quem for construir

- Estrutura de pastas do Astro, componentes, e o mapeamento exato de redirecionamentos.
- Adaptar os 132 testes Playwright existentes e criar testes para as páginas novas (menu ativo, formulários sem envio real em teste, filtro, lightbox, mobile).
- Escolher como manter os conteúdos (dados das ferramentas em um único arquivo de dados).
- Chave `ENVIAR_DE_VERDADE` ligada só no build de produção; testes nunca enviam ao Google Form real.
- Publicar os arquivos da logo e o PNG da assinatura para a assinatura de e-mail funcionar.

## 10. Pendências da Vic antes do lançamento

- Quais fotos de eventos podem aparecer (rostos de alunos e colegas).
- Confirmar textos finais e a linha do tempo da Trajetória (rascunho: 2017, 2020, 2023, 2026).
- Se "Orienta" fica (alternativas: Conduz, Facilita, Acompanha) e se "Agile Coach" fica na logo.
- Link do NotebookLM (depois).
- Decidir sobre prints reais (e não ilustrados) do Treino, CPA e hub, depois de revisar.
- Recompra do domínio (só ela autoriza); contatos da assinatura de e-mail.

## 11. Plano de entrega

1. Aprovação deste documento. 2. Plano de implementação (skill `writing-plans`). 3. Construção em branch, com PR e testes. 4. Revisão da Vic em endereço de pré-visualização da Vercel. 5. Merge com a permissão dela. 6. Verificação em produção.
