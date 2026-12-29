import { test, expect } from '@playwright/test';
import { PAGINAS_NOVAS } from './paginas.js';

const DOMINIO = 'https://vicduarte.com.br';

for (const url of PAGINAS_NOVAS) {
  test(`${url}: canonical e cartão de compartilhamento`, async ({ page, request }) => {
    await page.goto(url);
    // páginas noindex (ex.: agradecimento do livro) ficam de fora do canonical de propósito
    test.skip((await page.locator('meta[name=robots][content=noindex]').count()) > 0, 'página noindex');
    const meta = (sel) => page.locator(sel).first().getAttribute('content');
    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(DOMINIO + url);
    expect(await meta('meta[property="og:url"]')).toBe(DOMINIO + url);
    expect((await meta('meta[property="og:title"]'))?.length).toBeGreaterThan(5);
    expect((await meta('meta[property="og:description"]'))?.length).toBeGreaterThan(20);
    expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    // a imagem precisa ser endereço absoluto do domínio e existir no site
    const imagem = await meta('meta[property="og:image"]');
    expect(imagem.startsWith(DOMINIO + '/assets/')).toBe(true);
    expect((await request.get(imagem.replace(DOMINIO, ''))).status(), `og:image ausente em ${url}`).toBe(200);
  });
}

test('livro usa a imagem própria de compartilhamento', async ({ page }) => {
  await page.goto('/livro/');
  expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toBe(DOMINIO + '/assets/og-livro.png');
});

test('robots.txt aponta para o sitemap', async ({ request }) => {
  const r = await request.get('/robots.txt');
  expect(r.status()).toBe(200);
  expect(await r.text()).toContain(`Sitemap: ${DOMINIO}/sitemap.xml`);
});

test('sitemap.xml lista só páginas que existem', async ({ request }) => {
  const r = await request.get('/sitemap.xml');
  expect(r.status()).toBe(200);
  const locs = [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.length).toBeGreaterThan(15);
  for (const loc of locs) {
    expect(loc.startsWith(DOMINIO)).toBe(true);
    // /quickflow/ é servido por rewrite da Vercel (vercel.json), que o servidor local de teste não tem
    if (loc.includes('/quickflow/')) continue;
    const resp = await request.get(loc.replace(DOMINIO, ''));
    expect(resp.status(), `sitemap lista página inexistente: ${loc}`).toBeLessThan(400);
  }
});

test('ícones: favicon.ico e apple-touch-icon existem', async ({ request }) => {
  for (const f of ['/favicon.ico', '/apple-touch-icon.png', '/assets/favicon.svg']) {
    expect((await request.get(f)).status(), f).toBe(200);
  }
});

test('página inexistente mostra o 404 com a marca', async ({ page }) => {
  const resp = await page.goto('/nao-existe-xyz/');
  expect(resp.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Página não encontrada');
  await expect(page.locator('header.site')).toBeVisible();
  expect(await page.locator('meta[name=robots]').getAttribute('content')).toBe('noindex');
});
