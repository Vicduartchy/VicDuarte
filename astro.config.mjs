import { defineConfig } from 'astro/config';

// Site 100% estático: o Astro gera HTML puro, sem servidor.
// Estilos e scripts saem em arquivos próprios (nada inline), para a política de segurança (CSP) poder bloquear código inline.
export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
