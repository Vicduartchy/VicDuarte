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
