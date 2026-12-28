// Converte as imagens usadas pelo site para WebP (menores e mais rápidas).
// Uso: node scripts/otimizar-imagens.mjs <pasta-de-origem> <pasta-de-destino> <lista.txt>
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const [src, dst, lista] = process.argv.slice(2);
const arquivos = fs.readFileSync(lista, 'utf-8').split('\n').filter(Boolean);
let antes = 0, depois = 0;
for (const rel of arquivos) {
  const de = path.join(src, rel);
  const ext = path.extname(rel).toLowerCase();
  fs.mkdirSync(path.dirname(path.join(dst, rel)), { recursive: true });
  if (['.png', '.jpg', '.jpeg'].includes(ext)) {
    const para = path.join(dst, rel.slice(0, -ext.length) + '.webp');
    await sharp(de).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(para);
    antes += fs.statSync(de).size; depois += fs.statSync(para).size;
  } else {
    fs.copyFileSync(de, path.join(dst, rel));
  }
}
console.log(`${arquivos.length} arquivos; imagens: ${(antes/1e6).toFixed(1)} MB -> ${(depois/1e6).toFixed(1)} MB`);
