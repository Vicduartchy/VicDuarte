import { test, expect } from '@playwright/test';
import { PAGINAS_NOVAS, PAGINAS_ANTIGAS } from './paginas.js';

for (const url of [...PAGINAS_NOVAS, ...PAGINAS_ANTIGAS]) {
  test(`${url}: abre sem erro de JS e com título`, async ({ page }) => {
    const erros = [];
    page.on('pageerror', (e) => {
      if (e.message === "Unexpected token '<'") return;
      if (e.message.includes('/_vercel/') || e.stack?.includes('/_vercel/')) return;
      erros.push(e.message);
    });
    await page.goto(url);
    expect(erros, `Erros JS em ${url}: ${erros.join(', ')}`).toHaveLength(0);
    expect((await page.title()).trim().length).toBeGreaterThan(0);
  });
}

for (const url of PAGINAS_NOVAS) {
  test(`${url}: cabeçalho visível e links internos existem`, async ({ page, request }) => {
    await page.goto(url);
    await expect(page.locator('header.site')).toBeVisible();
    // el.href já vem resolvido pelo navegador: pega também links relativos (ex.: "contato.html"), que quebram fora da raiz
    const hrefs = await page.locator('header.site a[href], footer.foot a[href], main a[href]').evaluateAll(
      (els) => els.map((el) => el.href),
    );
    const origem = new URL(page.url()).origin;
    // /quickflow/ é servido por rewrite da Vercel (vercel.json), que o servidor local de teste não tem
    const internos = [...new Set(
      hrefs
        .filter((h) => h && h.startsWith(origem))
        .map((h) => h.slice(origem.length).split('#')[0] || '/')
        .filter((h) => !h.startsWith('/quickflow')),
    )];
    for (const href of internos) {
      const resp = await request.get(href);
      expect(resp.status(), `Link quebrado: ${href} (em ${url})`).toBeLessThan(400);
    }
  });
}

test('nenhuma página nova tem link href="#" morto', async ({ page }) => {
  for (const url of PAGINAS_NOVAS) {
    await page.goto(url);
    expect(await page.locator('a[href="#"]').count(), `${url}: link morto`).toBe(0);
  }
});

test('menu: item ativo correto em cada seção', async ({ page }) => {
  const esperado = {
    '/experimentacoes/': 'Experimentações com IA',
    '/experimentacoes/quickflow/': 'Experimentações com IA',
    '/livro/': 'Livro',
    '/livro/obrigada/': 'Livro',
    '/publicacoes/': 'Publicações',
    '/alunos/': 'Alunos',
  };
  for (const [url, item] of Object.entries(esperado)) {
    await page.goto(url);
    const ativos = await page.locator('header.site nav a.on').allInnerTexts();
    expect(ativos, `${url}`).toEqual([item]);
  }
  for (const url of ['/contato/', '/consultorias/', '/palestras/']) {
    await page.goto(url);
    expect(await page.locator('header.site nav a.on').count(), `${url}: nenhum item deve ficar ativo`).toBe(0);
  }
});

test('menu do celular abre e fecha', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/livro/');
  await page.click('.burger');
  await expect(page.locator('header.site nav')).toHaveClass(/open/);
  await page.click('header.site nav a >> nth=0');
  await expect(page.locator('header.site nav')).not.toHaveClass(/open/);
});

test('celular: nenhuma página nova tem rolagem horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const url of PAGINAS_NOVAS) {
    await page.goto(url);
    const largura = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    expect(largura[0], `${url}: rolagem horizontal`).toBeLessThanOrEqual(largura[1] + 1);
  }
});
