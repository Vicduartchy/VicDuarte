import { defineConfig } from 'astro/config';

// Site 100% estático: o Astro gera HTML puro, sem servidor.
export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
