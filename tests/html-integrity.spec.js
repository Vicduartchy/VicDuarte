import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PAGINAS_NOVAS } from './paginas.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '..', 'dist');
const TAG_LEAK = /\/h[1-6]>|\/p>|\/div>|\/span>|\/li>|\/a>/;
const arquivo = (url) => path.join(DIST, url, 'index.html');

for (const url of PAGINAS_NOVAS) {
  test(`${url}: sem texto de tag vazado`, async () => {
    const bruto = fs.readFileSync(arquivo(url), 'utf-8');
    const texto = bruto.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
    expect(TAG_LEAK.test(texto), `Texto de tag HTML vazado em ${url}`).toBe(false);
  });

  test(`${url}: meta description presente`, async ({ page }) => {
    await page.goto(url);
    const c = await page.locator('meta[name="description"]').getAttribute('content');
    expect((c ?? '').trim().length).toBeGreaterThan(10);
  });

  test(`${url}: estrutura única (1 cabeçalho, 1 main, 1 rodapé, 1 h1)`, async ({ page }) => {
    await page.goto(url);
    expect(await page.locator('header.site').count()).toBe(1);
    expect(await page.locator('main#conteudo').count()).toBe(1);
    expect(await page.locator('footer.foot').count()).toBe(1);
    expect(await page.locator('h1').count(), `${url}: deve ter exatamente um h1`).toBe(1);
  });

  test(`${url}: todas as imagens têm alt e carregam`, async ({ page }) => {
    await page.goto(url);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
    });
    await page.waitForTimeout(300);
    const problemas = await page.evaluate(() => [...document.images]
      .filter((i) => i.getAttribute('src') && (!i.hasAttribute('alt') || (i.complete && i.naturalWidth === 0)))
      .map((i) => i.getAttribute('src')));
    expect(problemas, `${url}: imagens com problema`).toEqual([]);
  });
}

test('palavra proibida "coacheia" não aparece em nenhuma página', async () => {
  for (const url of PAGINAS_NOVAS) {
    expect(fs.readFileSync(arquivo(url), 'utf-8').toLowerCase()).not.toContain('coacheia');
  }
});
