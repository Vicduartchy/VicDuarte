import { test, expect } from '@playwright/test';
import fs from 'fs';

const DOMINIO = 'vicduarte.com.br';

test('forms.js envia formulários de verdade no domínio novo (e no www)', () => {
  const js = fs.readFileSync('src/scripts/forms.js', 'utf-8');
  const lista = js.match(/ENVIAR_DE_VERDADE=\[(.*?)\]/)[1];
  expect(lista).toContain(`"${DOMINIO}"`);
  expect(lista).toContain(`"www.${DOMINIO}"`);
});

test('vercel.json redireciona o endereço antigo da Vercel para o domínio novo', () => {
  const v = JSON.parse(fs.readFileSync('vercel.json', 'utf-8'));
  const r = v.redirects.find((x) => x.has?.some((h) => h.type === 'host' && h.value === 'vic-duarte-site.vercel.app'));
  expect(r, 'regra de redirecionamento por host').toBeTruthy();
  expect(r.destination).toBe(`https://${DOMINIO}/$1`);
});

test('links das ferramentas apontam para o domínio novo', () => {
  const f = fs.readFileSync('src/data/ferramentas.json', 'utf-8');
  expect(f).not.toContain('vic-duarte-site.vercel.app');
  expect(f).toContain(`https://${DOMINIO}/`);
});

test('QuickFlow é servido como subpágina por rewrite (vercel.json)', () => {
  const cfg = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const destinos = cfg.rewrites.map((r) => `${r.source} -> ${r.destination}`);
  expect(destinos).toContain('/quickflow/ -> https://vicduartchy.github.io/quickflow/');
  expect(destinos).toContain('/quickflow/:path* -> https://vicduartchy.github.io/quickflow/:path*');
});
