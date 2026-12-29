import { test, expect } from '@playwright/test';

const URL = '/simulador-sprint/';
const NOMES = ['Product backlog', 'Sprint planning', 'Sprint backlog', 'Daily', 'Sprint review', 'Retrospectiva'];

// Celular de 390 px e de 320 px: nenhuma etapa pode gerar rolagem lateral.
for (const largura of [390, 320]) {
  test.describe(`celular de ${largura} px`, () => {
    test.use({ viewport: { width: largura, height: 844 } });

    test(`sem rolagem lateral nas 6 etapas`, async ({ page }) => {
      await page.goto(URL);
      for (let i = 0; i < 6; i++) {
        await page.locator(`#passos .passo[data-i="${i}"]`).click();
        const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(sobra, `rolagem lateral na etapa ${i + 1}`).toBeLessThanOrEqual(0);
      }
    });
  });
}

test.describe('celular de 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('6 marcadores de etapa cabem na largura e têm 44 px', async ({ page }) => {
    await page.goto(URL);
    const passos = page.locator('#passos .passo');
    await expect(passos).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      const box = await passos.nth(i).boundingBox();
      expect(box.width, `largura do marcador ${i + 1}`).toBeGreaterThanOrEqual(44);
      expect(box.height, `altura do marcador ${i + 1}`).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width, `marcador ${i + 1} passa da tela`).toBeLessThanOrEqual(390);
      await expect(passos.nth(i).locator('.passo-n')).toHaveText(String(i + 1));
      await expect(passos.nth(i)).toHaveAttribute('aria-label', NOMES[i]);
    }
    // faixa compacta: os 6 marcadores ocupam uma linha só
    const faixa = await page.locator('#passos').boundingBox();
    expect(faixa.height).toBeLessThanOrEqual(64);
  });

  test('Avançar fica na tela sem rolar a página inteira', async ({ page }) => {
    await page.goto(URL);
    await page.locator('.painel').scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const topo = document.querySelector('.painel').getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, topo - 100);
    });
    const posicao = await page.locator('.nav').evaluate((n) => getComputedStyle(n).position);
    expect(posicao).toBe('sticky');
    const box = await page.locator('#avancar').boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(844);
    expect(box.y).toBeGreaterThan(0);
  });
});

test('filtro de papéis não existe mais', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#filtro-papeis')).toHaveCount(0);
  await expect(page.locator('.chip-papel')).toHaveCount(0);
});

test('indicador mostra a etapa atual', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#indicador')).toHaveText('Etapa 1 de 6 · Product backlog');
  await page.locator('#avancar').click();
  await expect(page.locator('#indicador')).toHaveText('Etapa 2 de 6 · Sprint planning');
});

test('setas do teclado trocam de etapa', async ({ page }) => {
  await page.goto(URL);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#indicador')).toHaveText(`Etapa 2 de 6 · ${NOMES[1]}`);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#indicador')).toHaveText(`Etapa 1 de 6 · ${NOMES[0]}`);
});

test.describe('computador de 1280 px', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('anel maior e rótulos com pelo menos 14 px', async ({ page }) => {
    await page.goto(URL);
    const fonte = await page.locator('.passo-txt').first().evaluate((n) => parseFloat(getComputedStyle(n).fontSize));
    expect(fonte).toBeGreaterThanOrEqual(14);
    const box = await page.locator('.anel-box').boundingBox();
    expect(Math.round(box.width)).toBe(520);
  });
});

// ---- Checagem de entendimento (Task 2) ----
const opcao = (page, texto) => page.locator('.checagem .opcao').filter({ hasText: new RegExp(`^${texto}$`) });

test('cada etapa tem uma checagem com 3 opções', async ({ page }) => {
  await page.goto(URL);
  for (let i = 0; i < 6; i++) {
    await page.locator(`#passos .passo[data-i="${i}"]`).click();
    await expect(page.locator('.checagem .pergunta'), `pergunta da etapa ${i + 1}`).not.toBeEmpty();
    await expect(page.locator('.checagem .opcao'), `opções da etapa ${i + 1}`).toHaveCount(3);
  }
});

test('resposta certa destaca e explica', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('.checagem .devolutiva')).toBeHidden();
  await opcao(page, 'Product Owner').click();
  await expect(opcao(page, 'Product Owner')).toHaveClass(/certa/);
  await expect(page.locator('.checagem .opcao.errada')).toHaveCount(0);
  const dev = page.locator('.checagem .devolutiva');
  await expect(dev).toBeVisible();
  await expect(dev).not.toBeEmpty();
});

test('resposta errada explica, mostra a certa e não trava o avanço', async ({ page }) => {
  await page.goto(URL);
  await opcao(page, 'Time de desenvolvimento').click();
  await expect(opcao(page, 'Time de desenvolvimento')).toHaveClass(/errada/);
  await expect(opcao(page, 'Product Owner')).toHaveClass(/certa/);
  await expect(page.locator('.checagem .devolutiva')).toBeVisible();
  await expect(page.locator('#avancar')).toBeEnabled();
  await page.locator('#avancar').click();
  await expect(page.locator('#indicador')).toHaveText('Etapa 2 de 6 · Sprint planning');
});

test('resposta é mantida ao voltar para a etapa', async ({ page }) => {
  await page.goto(URL);
  await opcao(page, 'Agile Master').click();
  await page.locator('#avancar').click();
  await page.locator('#voltar').click();
  await expect(opcao(page, 'Agile Master')).toHaveClass(/errada/);
  await expect(opcao(page, 'Product Owner')).toHaveClass(/certa/);
  await expect(page.locator('.checagem .devolutiva')).toBeVisible();
});

test('setas do teclado não trocam de etapa com o foco numa opção', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.checagem .opcao').first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#indicador')).toHaveText('Etapa 1 de 6 · Product backlog');
});

// ---- Ações das etapas 1 e 2 (Task 3) ----
const acao = (page, chave) => page.locator(`.acao[data-acao="${chave}"]`);
const TURNOVER = 'Reduzir turnover na equipe de vendas';

test('backlog: botões sobem e descem os itens', async ({ page }) => {
  await page.goto(URL);
  const a = acao(page, 'backlog');
  const itens = a.locator('.ordem li');
  await expect(itens).toHaveCount(5);
  await expect(itens.first().locator('.sobe')).toBeDisabled();
  await expect(itens.last().locator('.desce')).toBeDisabled();
  await expect(itens.nth(3)).toContainText(TURNOVER);
  for (let i = 0; i < 3; i++) await a.locator('.ordem li', { hasText: TURNOVER }).locator('.sobe').click();
  await expect(itens.first()).toContainText(TURNOVER);
  await a.locator('.ordem li', { hasText: TURNOVER }).locator('.desce').click();
  await expect(itens.nth(1)).toContainText(TURNOVER);
});

test('backlog: confirmar com o item certo no topo cita o Product Goal', async ({ page }) => {
  await page.goto(URL);
  const a = acao(page, 'backlog');
  await expect(a.locator('.devolutiva')).toBeHidden();
  for (let i = 0; i < 3; i++) await a.locator('.ordem li', { hasText: TURNOVER }).locator('.sobe').click();
  await a.locator('.confirmar').click();
  await expect(a.locator('.devolutiva')).toBeVisible();
  await expect(a.locator('.devolutiva')).toContainText('Product Goal');
});

test('backlog: confirmar com outro item no topo explica qual se liga ao objetivo', async ({ page }) => {
  await page.goto(URL);
  const a = acao(page, 'backlog');
  await a.locator('.confirmar').click();
  await expect(a.locator('.devolutiva')).toContainText('ajuda');
  await expect(a.locator('.devolutiva')).toContainText(TURNOVER);
  await expect(page.locator('#avancar')).toBeEnabled();
});

test('planning: soma, aviso de capacidade e Avançar sempre livre', async ({ page }) => {
  await page.goto(URL);
  await page.locator('#avancar').click();
  const a = acao(page, 'planning');
  const itens = a.locator('.item-plan');
  await expect(itens).toHaveCount(4);
  await expect(a.locator('.soma')).toContainText('0 de 18');
  await expect(a.locator('.aviso')).toBeHidden();
  for (let i = 0; i < 4; i++) await itens.nth(i).click();
  await expect(a.locator('.soma')).toContainText('26 de 18');
  await expect(a.locator('.aviso')).toBeVisible();
  for (let i = 1; i < 4; i++) await itens.nth(i).click();
  await expect(a.locator('.soma')).toContainText('8 de 18');
  await expect(a.locator('.aviso')).toBeHidden();
  await expect(page.locator('#avancar')).toBeEnabled();
});

test('planning: escolher uma lista de tarefas como meta é explicado', async ({ page }) => {
  await page.goto(URL);
  await page.locator('#avancar').click();
  const a = acao(page, 'planning');
  await expect(a.locator('.meta-opcao')).toHaveCount(3);
  await a.locator('.meta-opcao', { hasText: 'Agendar entrevistas' }).click();
  await a.locator('.confirmar').click();
  await expect(a.locator('.devolutiva')).toBeVisible();
  await expect(a.locator('.devolutiva')).toContainText('lista de tarefas');
});

test('planning: confirmar sem escolher nada não quebra', async ({ page }) => {
  await page.goto(URL);
  await page.locator('#avancar').click();
  const a = acao(page, 'planning');
  await a.locator('.confirmar').click();
  await expect(a.locator('.devolutiva')).toBeVisible();
  await expect(a.locator('.devolutiva')).toContainText('nenhum item');
});

test('escolhas das etapas 1 e 2 persistem ao voltar', async ({ page }) => {
  await page.goto(URL);
  await acao(page, 'backlog').locator('.ordem li', { hasText: TURNOVER }).locator('.sobe').click();
  await acao(page, 'backlog').locator('.confirmar').click();
  await page.locator('#avancar').click();
  await acao(page, 'planning').locator('.item-plan').first().click();
  await acao(page, 'planning').locator('.meta-opcao').first().click();
  await page.locator('#voltar').click();
  await expect(acao(page, 'backlog').locator('.ordem li').nth(2)).toContainText(TURNOVER);
  await page.locator('#avancar').click();
  await expect(acao(page, 'planning').locator('.item-plan').first()).toHaveAttribute('aria-pressed', 'true');
  await expect(acao(page, 'planning').locator('.meta-opcao').first()).toHaveAttribute('aria-pressed', 'true');
});

test('setas do teclado não trocam de etapa com o foco numa ação', async ({ page }) => {
  await page.goto(URL);
  await acao(page, 'backlog').locator('.sobe').nth(1).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#indicador')).toHaveText('Etapa 1 de 6 · Product backlog');
});

// ---- Ações das etapas 3 e 4 (Task 4) ----
const irPara = (page, i) => page.locator(`#passos .passo[data-i="${i}"]`).click();
const CERTAS = ['Criar roteiro de entrevista', 'Agendar 10 entrevistas', 'Realizar entrevistas', 'Consolidar respostas em planilha'];
const FORA = ['Aplicar pesquisa de clima organizacional', 'Redesenhar o plano de carreira comercial'];

test('sprint backlog: separa tarefas da meta', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 2);
  const a = acao(page, 'sprintBacklog');
  await expect(a.locator('.tarefa-escolha')).toHaveCount(6);
  for (const t of [FORA[0], FORA[1], CERTAS[0], CERTAS[1]]) await a.locator('.tarefa-escolha', { hasText: t }).click();
  await a.locator('.confirmar').click();
  const dev = a.locator('.devolutiva');
  await expect(dev).toBeVisible();
  await expect(dev).toContainText(CERTAS[2]);
  await expect(dev).toContainText(FORA[0]);
  await expect(dev).toContainText('Sprint backlog = Sprint Goal + itens escolhidos + plano para entregar');
  const feitas = a.locator('.tarefa-feita');
  await expect(feitas).toHaveCount(4);
  await feitas.first().click();
  await expect(feitas.first()).toHaveAttribute('aria-pressed', 'true');
});

test('sprint backlog: confirmar sem marcar nada não quebra', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 2);
  const a = acao(page, 'sprintBacklog');
  await a.locator('.confirmar').click();
  await expect(a.locator('.devolutiva')).toBeVisible();
  await expect(a.locator('.devolutiva')).toContainText('nenhuma');
  await expect(page.locator('#avancar')).toBeEnabled();
});

test('daily: três dias com 3 opções cada', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 3);
  const a = acao(page, 'daily');
  for (const dia of ['Dia 2', 'Dia 5', 'Dia 8']) {
    await a.getByRole('tab', { name: dia }).click();
    await expect(a.locator('.opcao-dia'), dia).toHaveCount(3);
  }
  await a.getByRole('tab', { name: 'Dia 2' }).click();
  await a.locator('.opcao-dia').first().click();
  await expect(a.locator('.opcao-dia.certa')).toHaveCount(1);
  await expect(a.locator('.devolutiva')).toContainText('Sprint Goal');
  await a.getByRole('tab', { name: 'Dia 5' }).click();
  await a.locator('.opcao-dia').nth(2).click();
  await expect(a.locator('.opcao-dia.errada')).toHaveCount(1);
  await expect(a.locator('.opcao-dia.certa')).toHaveCount(1);
  await expect(a.locator('.devolutiva')).toBeVisible();
});

test('daily: setas dentro da lista de dias não trocam de etapa', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 3);
  await acao(page, 'daily').getByRole('tab', { name: 'Dia 2' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#indicador')).toHaveText('Etapa 4 de 6 · Daily');
});

test('daily: não cita as 3 perguntas antigas', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 3);
  const texto = (await page.locator('#etapa-corpo').innerText()).toLowerCase();
  expect(texto).not.toContain('o que fiz ontem');
  await acao(page, 'daily').locator('.opcao-dia').first().click();
  await expect(acao(page, 'daily').locator('.devolutiva')).toContainText('15 minutos');
});

test('escolhas das etapas 3 e 4 persistem ao voltar', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 2);
  await acao(page, 'sprintBacklog').locator('.tarefa-escolha', { hasText: CERTAS[0] }).click();
  await acao(page, 'sprintBacklog').locator('.confirmar').click();
  await acao(page, 'sprintBacklog').locator('.tarefa-feita').nth(1).click();
  await irPara(page, 3);
  await acao(page, 'daily').getByRole('tab', { name: 'Dia 5' }).click();
  await acao(page, 'daily').locator('.opcao-dia').first().click();
  await irPara(page, 2);
  await expect(acao(page, 'sprintBacklog').locator('.tarefa-feita').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(acao(page, 'sprintBacklog').locator('.devolutiva')).toBeVisible();
  await irPara(page, 3);
  await acao(page, 'daily').getByRole('tab', { name: 'Dia 5' }).click();
  await expect(acao(page, 'daily').locator('.opcao-dia.certa')).toHaveCount(1);
});

// ---- Ações das etapas 5 e 6 (Task 5) ----
test('review: marcar e confirmar', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 4);
  const a = acao(page, 'review');
  await expect(a.locator('.comentario')).toHaveCount(3);
  await a.locator('.comentario').nth(0).click();
  await a.locator('.comentario').nth(1).click();
  await expect(a.locator('.comentario').nth(0)).toHaveAttribute('aria-pressed', 'true');
  await a.locator('.confirmar').click();
  await expect(a.locator('.devolutiva')).toContainText('Product Goal');
  await expect(a.locator('.devolutiva')).toContainText('sessão de trabalho');
});

test('review: confirmar sem marcar nada não quebra', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 4);
  const a = acao(page, 'review');
  await a.locator('.confirmar').click();
  await expect(a.locator('.devolutiva')).toBeVisible();
  await expect(page.locator('#avancar')).toBeEnabled();
});

const classificar = async (a, cats) => {
  for (let i = 0; i < 6; i++) await a.locator('.cartao').nth(i).locator(`.cat[data-cat="${cats[i]}"]`).click();
};
const CATS = ['funcionou', 'funcionou', 'funcionou', 'atrapalhou', 'atrapalhou', 'atrapalhou'];

test('retro: 6 cartões liberam a escolha da melhoria', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 5);
  const a = acao(page, 'retro');
  await expect(a.locator('.cartao')).toHaveCount(6);
  await expect(a.locator('.melhoria')).toBeHidden();
  for (let i = 0; i < 5; i++) await a.locator('.cartao').nth(i).locator('.cat').first().click();
  await expect(a.locator('.melhoria')).toBeHidden();
  await a.locator('.cartao').nth(5).locator('.cat').last().click();
  await expect(a.locator('.melhoria .opcao')).toHaveCount(3);
  await a.locator('.melhoria .opcao').first().click();
  await expect(a.locator('.devolutiva')).toContainText('Sprint Backlog');
});

test('retro: reclassificar troca a escolha sem duplicar', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 5);
  const a = acao(page, 'retro');
  const c = a.locator('.cartao').first();
  await c.locator('.cat[data-cat="funcionou"]').click();
  await c.locator('.cat[data-cat="atrapalhou"]').click();
  await expect(c.locator('.cat[aria-pressed="true"]')).toHaveCount(1);
  await expect(c.locator('.cat[data-cat="atrapalhou"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(a.locator('.cartao')).toHaveCount(6);
});

test('escolhas das etapas 5 e 6 persistem ao voltar', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 4);
  await acao(page, 'review').locator('.comentario').nth(2).click();
  await acao(page, 'review').locator('.confirmar').click();
  await irPara(page, 5);
  await classificar(acao(page, 'retro'), CATS);
  await acao(page, 'retro').locator('.melhoria .opcao').first().click();
  await irPara(page, 4);
  await expect(acao(page, 'review').locator('.comentario').nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(acao(page, 'review').locator('.devolutiva')).toBeVisible();
  await irPara(page, 5);
  await expect(acao(page, 'retro').locator('.cartao').nth(4).locator('.cat[data-cat="atrapalhou"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(acao(page, 'retro').locator('.melhoria .opcao.certa')).toHaveCount(1);
});

// ---- Resumo final e recomeço (Task 6) ----
const ateOResumo = async (page) => {
  for (let i = 0; i < 6; i++) { await irPara(page, i); }
  await page.locator('#avancar').click();
};

test('última etapa leva ao resumo', async ({ page }) => {
  await page.goto(URL);
  await irPara(page, 5);
  await expect(page.locator('#avancar')).toHaveText('Ver resumo →');
  await page.locator('#avancar').click();
  await expect(page.locator('#resumo')).toBeVisible();
  await expect(page.locator('#indicador')).toHaveText('Resumo do ciclo');
  await expect(page.locator('#avancar')).toBeHidden();
});

test('resumo traz as 6 etapas e a equivalência de termos', async ({ page }) => {
  await page.goto(URL);
  await ateOResumo(page);
  await expect(page.locator('#resumo .resumo-etapa')).toHaveCount(6);
  await expect(page.locator('#resumo')).toContainText('Scrum Master');
  await expect(page.locator('#resumo')).toContainText('Developers');
});

test('resumo reflete o que o aluno fez', async ({ page }) => {
  await page.goto(URL);
  await opcao(page, 'Product Owner').click();
  await ateOResumo(page);
  const secoes = page.locator('#resumo .resumo-etapa');
  await expect(secoes.nth(0)).toContainText('Checagem: certa');
  await expect(secoes.nth(1)).toContainText('Checagem: não respondida');
});

test('recomeçar limpa tudo', async ({ page }) => {
  await page.goto(URL);
  await opcao(page, 'Agile Master').click();
  const a = acao(page, 'backlog');
  for (let i = 0; i < 3; i++) await a.locator('.ordem li', { hasText: TURNOVER }).locator('.sobe').click();
  await ateOResumo(page);
  await page.locator('#recomecar').click();
  await expect(page.locator('#indicador')).toHaveText('Etapa 1 de 6 · Product backlog');
  await expect(page.locator('.checagem .opcao.certa')).toHaveCount(0);
  await expect(page.locator('.checagem .opcao.errada')).toHaveCount(0);
  await expect(acao(page, 'backlog').locator('.ordem li').nth(3)).toContainText(TURNOVER);
  await expect(page.locator('#avancar')).toBeVisible();
});

test('clique duplo em Avançar não pula etapa', async ({ page }) => {
  await page.goto(URL);
  // dois cliques no mesmo instante (o dblclick do Playwright é lento demais para provar a trava)
  await page.locator('#avancar').evaluate((b) => { b.click(); b.click(); });
  await expect(page.locator('#indicador')).toHaveText('Etapa 2 de 6 · Sprint planning');
  await page.waitForTimeout(300);
  await page.locator('#avancar').click();
  await expect(page.locator('#indicador')).toHaveText('Etapa 3 de 6 · Sprint backlog');
});

for (const largura of [390, 320]) {
  test(`sem rolagem lateral no resumo em ${largura} px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 844 });
    await page.goto(URL);
    await ateOResumo(page);
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sobra).toBeLessThanOrEqual(0);
  });
}
