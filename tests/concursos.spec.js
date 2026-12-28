import { test, expect } from '@playwright/test';

const erros = (page) => {
  const lista = [];
  page.on('pageerror', (e) => lista.push(e.message));
  // o script do Vercel Web Analytics só existe na Vercel; o 404 local não conta como erro
  page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.includes('/_vercel/insights')) lista.push(m.text()); });
  return lista;
};

test('índice dos concursos: 3 cards com totais reais e leis do edital', async ({ page }) => {
  const e = erros(page);
  await page.goto('/concursos/');
  await expect(page.locator('a.cd')).toHaveCount(3);
  await expect(page.locator('a.cd').first()).toContainText('60 questões');
  await page.locator('summary', { hasText: 'ALECE 2026' }).click();
  await expect(page.locator('#leis-hub-alece .lei')).toHaveCount(6);
  expect(e).toEqual([]);
});

test('progresso salvo de antes continua valendo no índice', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('quiz_alece_seen', JSON.stringify(Array.from({ length: 30 }, (_, i) => 'x' + i))));
  await page.goto('/concursos/');
  await expect(page.locator('#hub-prog-alece-label')).toHaveText('50% respondidas');
});

test('quiz: responder dá feedback e pontos, não repete a questão e guarda o progresso', async ({ page }) => {
  const e = erros(page);
  await page.goto('/concursos/alece/');
  await expect(page.locator('.questao')).toBeVisible();
  const enunciado1 = await page.locator('.enunciado').textContent();
  await page.locator('.alt').first().click();
  await expect(page.locator('#feedback .fb')).toBeVisible();
  await expect(page.locator('.alt.certa')).toHaveCount(1);
  await expect(page.locator('#respondidas')).toHaveText('1');
  expect(Number(await page.locator('#pontos').textContent())).toBeGreaterThanOrEqual(5);
  const vistas = await page.evaluate(() => JSON.parse(localStorage.getItem('quiz_alece_seen')));
  expect(vistas).toHaveLength(1);
  await page.locator('#btn-proxima').click();
  await expect(page.locator('.enunciado')).not.toHaveText(enunciado1);
  await page.reload();
  const pts = Number(await page.locator('#pontos').textContent());
  expect(pts).toBeGreaterThanOrEqual(5);
  expect(e).toEqual([]);
});

test('quiz: filtro por matéria, aba de resumos e marcar para revisão', async ({ page }) => {
  await page.goto('/concursos/tjce/');
  await expect(page.locator('.questao')).toBeVisible();
  await page.locator('.chip', { hasText: 'Informática' }).count();
  const chips = page.locator('.chip');
  expect(await chips.count()).toBeGreaterThan(5);
  await chips.nth(1).click();
  const materia = (await chips.nth(1).textContent()).trim();
  await expect(page.locator('.questao .materia')).toHaveText(materia);
  await page.locator('#btn-revisao').click();
  await expect(page.locator('#btn-revisao')).toContainText('Na revisão');
  await page.locator('#tab-resumos').click();
  await expect(page.locator('#resumos')).toBeVisible();
  await expect(page.locator('#praticar')).toBeHidden();
  await page.locator('#resumos summary').first().click();
  await expect(page.locator('#resumos details[open] .conteudo')).toBeVisible();
});

test('leis: marcar como lida soma pontos, dá conquista e atualiza o placar', async ({ page }) => {
  await page.goto('/concursos/sefaz/');
  await page.locator('#tab-leis').click();
  await expect(page.locator('#leis-root .lei').first()).toBeVisible();
  const placar0 = await page.locator('.leis-placar').textContent();
  await page.locator('#leis-root .lei-btn').first().click();
  await expect(page.locator('#leis-root .lei.lida')).toHaveCount(1);
  await expect(page.locator('.leis-placar')).not.toHaveText(placar0);
  await expect(page.locator('#aviso')).toContainText('Primeira lei lida');
  expect(Number(await page.locator('#pontos').textContent())).toBeGreaterThan(0);
  // desmarcar devolve os pontos
  await page.locator('#leis-root .lei-btn').first().click();
  await expect(page.locator('#leis-root .lei.lida')).toHaveCount(0);
  await expect(page.locator('#pontos')).toHaveText('0');
});

test('pontos de leitura não são apagados ao responder questões (defeito corrigido)', async ({ page }) => {
  await page.goto('/concursos/alece/');
  await page.locator('#tab-leis').click();
  await page.locator('#leis-root .lei-btn').first().click();
  const depoisLei = Number(await page.locator('#pontos').textContent());
  await page.locator('#tab-praticar').click();
  await page.locator('.alt').first().click();
  expect(Number(await page.locator('#pontos').textContent())).toBeGreaterThanOrEqual(depoisLei + 5);
});

test('endereços antigos dos concursos existem como redirecionamento no vercel.json', async () => {
  const fs = await import('fs');
  const v = JSON.parse(fs.readFileSync('vercel.json', 'utf-8'));
  const origens = v.redirects.map((r) => r.source);
  expect(origens).toContain('/concursos/index.html');
  expect(origens.some((o) => o.includes('alece|tjce|sefaz'))).toBe(true);
});

test.describe('celular (390px, mobile first)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  for (const url of ['/concursos/', '/concursos/alece/', '/concursos/sefaz/']) {
    test(`${url}: sem rolagem lateral e controles com pelo menos 44px de altura`, async ({ page }) => {
      await page.goto(url);
      await page.waitForTimeout(500);
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(sobra, 'rolagem horizontal').toBeLessThanOrEqual(0);
      const pequenos = await page.evaluate(() => [...document.querySelectorAll('main button, main summary, .abas [role=tab]')]
        .filter((b) => b.offsetParent && b.getBoundingClientRect().height < 43)
        .map((b) => (b.textContent || '').trim().slice(0, 30)));
      expect(pequenos, 'alvos de toque pequenos').toEqual([]);
    });
  }

  test('quiz no celular: responder e avançar com toque, painel de progresso vem depois', async ({ page }) => {
    await page.goto('/concursos/alece/');
    await expect(page.locator('.questao')).toBeVisible();
    const yQuiz = (await page.locator('#quiz-root').boundingBox()).y;
    const yPainel = (await page.locator('.lateral').boundingBox()).y;
    expect(yPainel).toBeGreaterThan(yQuiz);
    await page.locator('.alt').first().tap();
    await expect(page.locator('#feedback .fb')).toBeVisible();
    await page.locator('#btn-proxima').tap();
    await expect(page.locator('#respondidas')).toHaveText('1');
  });
});
