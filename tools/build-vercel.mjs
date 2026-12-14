import { cp, mkdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);
const entries = [
  'index.html', 'web-actual.html', 'assets', 'css', 'frames',
  'js/main.js', 'js/site-refinements.js', 'js/collect.js', 'js/collect-actual.js',
  'js/collect-data.js', 'js/collect-context.js', 'js/collect-care.js',
  'cornella/index.html', 'cornella/app.js', 'cornella/style.css', 'cornella/data',
  'cornella/assets', 'cornella/original', 'catalogo-assets', 'carteleria',
  'herbaquizz/build', 'herbaquizz/plants',
  'reference/home-original.html', 'reference/banner-original.html', 'reference/products-original.html'
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of entries) {
  await cp(new URL(entry, root), new URL(entry, output), {
    recursive: true,
    filter: (source) => !source.split('/').at(-1).startsWith('.')
  });
}
console.log('Vistas preparadas en dist/.');
