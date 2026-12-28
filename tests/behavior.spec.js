import { test, expect } from '@playwright/test';
import { FERRAMENTAS } from './paginas.js';

// Nenhum teste envia dados de verdade: fora do site publicado o envio fica desligado.
function vigiarGoogle(page) {
  const pedidos = [];
  page.on('request', (r) => { if (/docs\.google\.com|drive\.google\.com/.test(r.url())) pedidos.push(r.url()); });
  return pedidos;
}

test.describe('Cabeçalho', () => {
  test('na home ganha fundo ao rolar a página', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header.site')).not.toHaveClass(/scrolled/);
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(page.locator('header.site')).toHaveClass(/scrolled/, { timeout: 3000 });
  });
  test('na home o menu mostra a seção visível', async ({ page }) => {
    await page.goto('/#quadro');
    await page.waitForTimeout(800);
    await expect(page.locator('header.site nav a.on')).toHaveText('O quadro');
  });
});

test.describe('Experimentações com IA', () => {
  test('lista todas as ferramentas e filtra por tipo', async ({ page }) => {
    await page.goto('/experimentacoes/');
    await expect(page.locator('.pc')).toHaveCount(FERRAMENTAS.length);
    await page.click('button[data-f=desc]');
    const descritas = FERRAMENTAS.filter((t) => t.tipo === 'desc').length;
    await expect(page.locator('.pc:not(.fora)')).toHaveCount(descritas);
    await page.click('button[data-f=open]');
    await expect(page.locator('.pc:not(.fora)')).toHaveCount(FERRAMENTAS.length - descritas);
  });

  test('só as ferramentas abertas têm botão de acesso externo', async ({ page }) => {
    for (const t of FERRAMENTAS) {
      await page.goto(`/experimentacoes/${t.slug}/`);
      const externos = page.locator('.btns a[target="_blank"]');
      await expect(externos, t.slug).toHaveCount(t.url ? 1 : 0);
    }
  });

  test('imagem ampliada abre, navega com setas e fecha com Esc devolvendo o foco', async ({ page }) => {
    await page.goto('/experimentacoes/quickflow/');
    const botao = page.locator('.gal .zoom').nth(1);
    await botao.click();
    const lb = page.locator('#lb');
    await expect(lb).toHaveJSProperty('open', true);
    const legenda1 = await page.locator('#lbc').innerText();
    await page.keyboard.press('ArrowRight');
    expect(await page.locator('#lbc').innerText()).not.toBe(legenda1);
    await page.keyboard.press('Escape');
    await expect(lb).toHaveJSProperty('open', false);
    await expect(botao).toBeFocused();
  });

  test('o anterior e o próximo percorrem todas as ferramentas', async ({ page }) => {
    let url = `/experimentacoes/${FERRAMENTAS[0].slug}/`;
    const vistos = new Set();
    for (let i = 0; i < FERRAMENTAS.length; i++) {
      await page.goto(url); vistos.add(url);
      url = await page.locator('.nav2 a').last().getAttribute('href');
    }
    expect(vistos.size).toBe(FERRAMENTAS.length);
  });
});

test.describe('Publicações', () => {
  test('mostra 12 posts e filtra por tema', async ({ page }) => {
    await page.goto('/publicacoes/');
    await expect(page.locator('.pu')).toHaveCount(12);
    await page.click('button[data-f=Kanban]');
    const visiveis = await page.locator('.pu:not(.fora)').count();
    expect(visiveis).toBeGreaterThan(0);
    expect(visiveis).toBeLessThan(12);
    for (const a of await page.locator('.pu .go').all()) expect(await a.getAttribute('href')).toMatch(/^https:\/\/www\.linkedin\.com\//);
  });
});

test.describe('Livro e download', () => {
  test('os links de compra apontam para a Amazon', async ({ page }) => {
    await page.goto('/livro/');
    const amazon = await page.locator('a[href*="amzn.to"], a[href*="amazon.com"]').count();
    expect(amazon).toBeGreaterThan(0);
  });

  test('janela de download abre pelo endereço #baixar e bloqueia envio vazio', async ({ page }) => {
    const google = vigiarGoogle(page);
    await page.goto('/livro/#baixar');
    await expect(page.locator('#dlg')).toHaveJSProperty('open', true);
    await page.click('#formLivro button[type=submit]');
    await expect(page).toHaveURL(/\/livro\/#baixar$/);
    expect(google).toHaveLength(0);
  });

  test('formulário preenchido leva à página de obrigada sem enviar nada fora do site publicado', async ({ page }) => {
    const google = vigiarGoogle(page);
    await page.goto('/livro/#baixar');
    await page.fill('input[name="entry.1746462435"]', 'Pessoa de Teste');
    await page.fill('input[name="entry.846743974"]', 'teste@example.com');
    await page.fill('input[name="entry.820066556"]', '85999999999');
    await page.check('input[name="entry.1299440820"][value="Sim - yes"]');
    await page.click('#formLivro button[type=submit]');
    await expect(page).toHaveURL(/\/livro\/obrigada\/$/);
    expect(google, 'Nenhum envio real em teste').toHaveLength(0);
    const links = await page.locator('main a[href*="drive.google.com"]').count();
    expect(links).toBeGreaterThanOrEqual(2);
  });

  test('campo-isca preenchido (robô) não envia nada', async ({ page }) => {
    const google = vigiarGoogle(page);
    await page.goto('/livro/#baixar');
    await page.evaluate(() => { document.querySelector('#formLivro input[name=website]').value = 'spam'; });
    await page.fill('input[name="entry.1746462435"]', 'Robô');
    await page.fill('input[name="entry.846743974"]', 'r@example.com');
    await page.fill('input[name="entry.820066556"]', '85999999999');
    await page.check('input[name="entry.1299440820"][value="Não - No"]');
    await page.click('#formLivro button[type=submit]');
    expect(google).toHaveLength(0);
  });
});

test.describe('Contato', () => {
  test('assunto pelo endereço só aceita valores da lista', async ({ page }) => {
    await page.goto('/contato/?assunto=palestra');
    await expect(page.locator('#c-ass')).toHaveValue('palestra');
    await page.goto('/contato/?assunto=%3Cscript%3Ealert(1)%3C/script%3E');
    await expect(page.locator('#c-ass')).toHaveValue('');
  });

  test('o assunto "outro" não existe (não está no Google Form)', async ({ page }) => {
    await page.goto('/contato/');
    const valores = await page.locator('#c-ass option').evaluateAll((o) => o.map((x) => x.value));
    expect(valores).toEqual(['', 'consultoria', 'palestra', 'livro', 'parceria']);
  });

  test('envio válido mostra aviso e não chama o Google fora do site publicado', async ({ page }) => {
    const google = vigiarGoogle(page);
    await page.goto('/contato/');
    await page.fill('#c-nome', 'Pessoa de Teste');
    await page.fill('#c-email', 'teste@example.com');
    await page.selectOption('#c-ass', 'consultoria');
    await page.fill('#c-msg', 'Mensagem de teste');
    await page.check('input[name=consentimento]');
    await page.click('#formContato button[type=submit]');
    await expect(page.locator('#stContato')).toContainText('Prévia');
    expect(google).toHaveLength(0);
  });
});

test.describe('Alunos', () => {
  test('botão do caderno fica desativado até existir o link', async ({ page }) => {
    await page.goto('/alunos/');
    const botao = page.locator('main a.btn[aria-disabled="true"]');
    await expect(botao).toHaveCount(1);
    expect(await botao.getAttribute('href')).toBeNull();
  });
});

test('teclado: o primeiro Tab leva ao link "Pular para o conteúdo"', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('a.skip')).toBeFocused();
});
