import { readdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const folders = [
  ['cornella/assets', 'cornella'],
  ['assets', 'berroa'],
  ['css', 'berroa'],
  ['herbaquizz/plants', 'quiz'],
  ['herbaquizz/build', 'quiz']
];
const types = {
  '.png': 'photo', '.jpg': 'photo', '.jpeg': 'photo', '.webp': 'photo', '.gif': 'photo',
  '.jp2': 'photo', '.avif': 'photo', '.svg': 'icon', '.ico': 'icon',
  '.woff': 'font', '.woff2': 'font', '.eot': 'font', '.ttf': 'font', '.otf': 'font',
  '.css': 'css', '.mp4': 'media', '.webm': 'media', '.mp3': 'media'
};

async function scan(folder, scope) {
  const entries = await readdir(new URL(folder + '/', root), { withFileTypes: true });
  const results = await Promise.all(entries.map(async (entry) => {
    const path = folder + '/' + entry.name;
    if (entry.isDirectory()) return scan(path, scope);
    const type = types[extname(entry.name).toLowerCase()];
    return entry.isFile() && type ? [{ path, type, scope }] : [];
  }));
  return results.flat();
}

const rows = (await Promise.all(folders.map(([folder, scope]) => scan(folder, scope)))).flat();
rows.sort((a, b) => a.path.localeCompare(b.path, 'es'));
await writeFile(new URL('./recursos.json', import.meta.url), JSON.stringify(rows) + '\n');
console.log(rows.length + ' recursos indexados.');
