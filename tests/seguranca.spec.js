import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PAGINAS_NOVAS } from './paginas.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const vercel = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'vercel.json'), 'utf-8'));
const cspRegra = vercel.headers.find((h) => h.headers.some((x) => x.key === 'Content-Security-Policy' && x.value.includes("script-src 'self';")));
const CSP = cspRegra.headers.find((x) => x.key === 'Content-Security-Policy').value;

test('a CSP das páginas novas não permite script inline nem CDN', () => {
  expect(CSP).toContain("script-src 'self';");
  expect(CSP).not.toMatch(/script-src[^;]*unsafe-inline/);
  expect(CSP).not.toMatch(/https:\/\/cdn|jsdelivr|cloudflare|googleapis\.com\/css/);
  expect(CSP).toContain("object-src 'none'");
});

test('a regra da CSP rígida não cobre as páginas antigas', () => {
  const re = new RegExp('^' + cspRegra.source.replace(/\(\.\*\)$/, '.*') + '$');
  for (const antiga of ['/professor-enade.html', '/api/admin-metrics']) {
    expect(re.test(antiga), `${antiga} não deve receber a CSP rígida`).toBe(false);
  }
  for (const nova of ['/', '/livro/', '/experimentacoes/quickflow/', '/concursos/', '/concursos/alece/', '/simulador-sprint/']) {
    expect(re.test(nova), `${nova} deve receber a CSP rígida`).toBe(true);
  }
});

test('páginas novas respeitam a CSP rígida (nenhuma violação) e só falam com o próprio site', async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.route('**/*', async (route) => {
    const r = await route.fetch();
    await route.fulfill({ response: r, headers: { ...r.headers(), 'content-security-policy': CSP } });
  });
  const page = await ctx.newPage();
  const violacoes = [], externos = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) violacoes.push(m.text()); });
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith('http://localhost') && !u.startsWith('data:')) externos.push(u); });
  for (const url of PAGINAS_NOVAS) {
    await page.goto(url);
    await page.waitForTimeout(250);
  }
  await ctx.close();
  expect(violacoes, violacoes.join('\n')).toEqual([]);
  expect(externos, `Pedidos externos: ${externos.join(', ')}`).toEqual([]);
});

test('nenhuma página nova tem script inline executável nem manipulador onclick', async ({ page }) => {
  for (const url of PAGINAS_NOVAS) {
    await page.goto(url);
    const r = await page.evaluate(() => ({
      inline: [...document.scripts].filter((s) => !s.src && s.type !== 'application/json').length,
      handlers: document.querySelectorAll('[onclick],[onload],[onerror],[onmouseover]').length,
    }));
    expect(r, url).toEqual({ inline: 0, handlers: 0 });
  }
});

test('links externos abrem com rel="noopener noreferrer"', async ({ page }) => {
  for (const url of PAGINAS_NOVAS) {
    await page.goto(url);
    const ruins = await page.locator('a[target="_blank"]').evaluateAll(
      (els) => els.filter((a) => !/noopener/.test(a.rel) || !/noreferrer/.test(a.rel)).map((a) => a.href));
    expect(ruins, `${url}: links sem noopener`).toEqual([]);
  }
});

test('vercel.json: cabeçalhos de segurança presentes e redirecionamentos das páginas antigas', () => {
  const chaves = vercel.headers[0].headers.map((h) => h.key);
  for (const k of ['Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy']) {
    expect(chaves).toContain(k);
  }
  const origens = vercel.redirects.map((r) => r.source);
  for (const o of ['/livro.html', '/consultorias.html', '/palestras.html', '/publicacoes.html', '/disciplinas.html', '/ferramentas.html', '/download-livro.html', '/index.html', '/concursos/index.html', '/simulador-sprint.html']) {
    expect(origens).toContain(o);
  }
});

test('medição de visitas usa só o script do próprio site (Vercel Web Analytics)', async ({ page }) => {
  for (const url of PAGINAS_NOVAS) {
    await page.goto(url);
    const srcs = await page.evaluate(() => [...document.scripts].filter((s) => s.src).map((s) => new URL(s.src).origin + new URL(s.src).pathname));
    expect(srcs.some((u) => u.endsWith('/_vercel/insights/script.js')), `${url} deve carregar o Web Analytics`).toBe(true);
    const externos = await page.evaluate(() => [...document.scripts].filter((s) => s.src && new URL(s.src).origin !== location.origin).map((s) => s.src));
    expect(externos, `${url} não pode ter script de terceiros`).toEqual([]);
  }
});
