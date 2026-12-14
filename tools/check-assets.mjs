import { readFile, access, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
let count = 0;

async function verify(value, owner) {
  const url = value.trim();
  if (!url || /^(?:https?:|data:|about:|#|mailto:|tel:|javascript:)/i.test(url)) return;
  const clean = decodeURIComponent(url.split(/[?#]/)[0]);
  if (!clean) return;
  const filename = path.resolve(path.dirname(owner), clean);
  try { await access(filename); count++; }
  catch { failures.push(`${path.relative(root, owner)} → ${url}`); }
}

for (const filename of ['index.html', 'web-actual.html', 'frames/banner.html', 'frames/products.html']) {
  const owner = path.join(root, filename);
  const html = await readFile(owner, 'utf8');
  for (const match of html.matchAll(/\b(?:src|href|poster)="([^"]*)"/g)) await verify(match[1], owner);
  for (const match of html.matchAll(/\bsrcset="([^"]*)"/g)) {
    for (const candidate of match[1].split(',')) await verify(candidate.trim().split(/\s+/)[0], owner);
  }
}
for (const filename of await readdir(path.join(root, 'assets/css'))) {
  const owner = path.join(root, 'assets/css', filename);
  const css = await readFile(owner, 'utf8');
  for (const match of css.matchAll(/url\(\s*['"]?([^)'"\s]+)['"]?\s*\)/g)) await verify(match[1], owner);
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else console.log(`${count} referencias a archivos locales verificadas.`);
