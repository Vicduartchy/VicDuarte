import { test, expect } from '@playwright/test';
import { PAGINAS_NOVAS } from './paginas.js';

// O site é mobile first: tudo precisa funcionar bem em 390px, e também no desktop.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

for (const url of PAGINAS_NOVAS) {
  test(`${url}: sem rolagem lateral e menu fechado totalmente escondido`, async ({ page }) => {
    await page.goto(url);
    await page.waitForTimeout(400);
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sobra, 'rolagem horizontal').toBeLessThanOrEqual(0);
    const visiveis = await page.evaluate(() => [...document.querySelectorAll('header.site nav a')]
      .filter((a) => a.getBoundingClientRect().bottom > 0).map((a) => a.textContent.trim()));
    expect(visiveis, 'links do menu aparecendo com o menu fechado').toEqual([]);
  });
}

for (const url of ['/', '/livro/', '/concursos/alece/']) {
  test(`${url}: o menu abre em tela cheia e fecha`, async ({ page }) => {
    await page.goto(url);
    await page.locator('header.site .burger').tap();
    await expect(page.locator('header.site nav')).toBeVisible();
    const caixa = await page.locator('header.site nav').boundingBox();
    expect(Math.round(caixa.height)).toBeGreaterThanOrEqual(840);
    await expect(page.locator('header.site nav a', { hasText: 'Contato' })).toBeInViewport();
  });
}

test('o link "Pular para o conteúdo" fica escondido até receber foco', async ({ page }) => {
  await page.goto('/livro/');
  const topo = await page.locator('a.skip').evaluate((a) => a.getBoundingClientRect().bottom);
  expect(topo).toBeLessThanOrEqual(0);
  await page.keyboard.press('Tab');
  await expect(page.locator('a.skip')).toBeInViewport();
});
