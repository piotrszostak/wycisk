/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type Plugin } from 'vite';

/** Zapisuje dist/sw.js z listą gotowych plików: to one działają potem bez internetu. */
function bezInternetu(): Plugin {
  let folder = '';
  return {
    name: 'bez-internetu',
    apply: 'build',
    configResolved: (config) => {
      folder = join(config.root, config.build.outDir);
    },
    closeBundle: () => {
      const pliki = readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((p) => p.isFile() && p.name !== 'sw.js' && p.name !== 'licencje.md')
        .map((p) => join(p.parentPath, p.name))
        .sort()
        .map((sciezka) => {
          const nazwa = relative(folder, sciezka).split(sep).join('/');
          const suma = createHash('sha256').update(readFileSync(sciezka)).digest('base64');
          return { adres: nazwa === 'index.html' ? './' : `./${nazwa}`, suma: `sha256-${suma}` };
        });
      const wzor = readFileSync('src/sw.js', 'utf8');
      const wersja = createHash('sha256')
        .update(wzor + JSON.stringify(pliki))
        .digest('hex')
        .slice(0, 12);
      writeFileSync(
        join(folder, 'sw.js'),
        wzor.replace('__PLIKI__', JSON.stringify({ wersja, pliki })),
      );
    },
  };
}

export default defineConfig({
  // Adresy względne: aplikacja działa w podfolderze (…github.io/wycisk/) i pod każdym innym adresem.
  base: './',
  // Chwila zbudowania; Historia pokazuje ją jako „Wersja z …”.
  define: { __ZBUDOWANO__: JSON.stringify(new Date().toISOString()) },
  build: { license: { fileName: 'licencje.md' } },
  plugins: [svelte(), bezInternetu()],
  // Bez tego testy klikania dostają serwerową wersję Svelte, która nie umie pokazać ekranu.
  resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined,
  test: { include: ['src/**/*.test.ts'] },
});
