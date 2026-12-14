import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  contentAddress,
  isLanAddress,
  isLoopbackAddress,
  lanStaticAllowed,
  resolvePublicOrigin,
  validateShareBody,
  writeAuthorized,
} from '../js/herbaquizz-shares.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const plant = '11111111-1111-4111-8111-111111111111';

function config(title = 'Titulo') {
  return {
    version: 1,
    project: 'Test',
    category: 'all',
    brand: 'Berroa',
    logo: '',
    title,
    description: 'Desc',
    startLabel: 'Empezar',
    resultTitle: 'Resultado',
    resultText: 'Texto',
    resultCount: 3,
    selected: [plant],
    questions: [{
      id: 'pregunta-1',
      title: 'Pregunta',
      description: '',
      criterion: 'custom',
      multiple: false,
      weight: 1,
      required: true,
      answers: [
        { id: 'respuesta-1', title: 'Una', description: '', plants: [plant], excluded: [], rule: '' },
        { id: 'respuesta-2', title: 'Otra', description: '', plants: [plant], excluded: [], rule: '' },
      ],
    }],
    theme: {
      name: 'Berroa',
      primary: '#006341', accent: '#c6d400', background: '#f4f6ee', text: '#173028',
      font: 'editorial', corners: 'soft', cards: 'cards', format: 'steps',
    },
  };
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
}

function request({ port, method = 'GET', path: requestPath = '/', headers = {}, body }) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, method, path: requestPath, headers, agent: false }, response => {
      response.on('error', () => {});
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => {
        settled = true;
        clearTimeout(timer);
        resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks).toString('utf8') });
      });
    });
    const timer = setTimeout(() => {
      req.destroy();
      reject(new Error(`tiempo agotado en ${method} ${requestPath}`));
    }, 2000);
    let settled = false;
    req.on('error', error => {
      if (settled) return;
      clearTimeout(timer);
      if (error?.code === 'ECONNRESET') reject(new Error(`conexión cerrada en ${method} ${requestPath}`));
      else reject(error);
    });
    if (body !== undefined) req.write(body);
    req.end();
  });
}

function localHeaders(port, extra = {}) {
  return { host: `localhost:${port}`, origin: `http://localhost:${port}`, 'content-type': 'application/json; charset=utf-8', ...extra };
}

async function startServer(env) {
  const child = spawn(process.execPath, ['server.mjs'], { cwd: root, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(output || 'el servidor no arrancó')), 5000);
    child.stdout.on('data', chunk => {
      output += chunk;
      if (output.includes('http://')) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.stderr.on('data', chunk => { output += chunk; });
    child.on('exit', code => {
      clearTimeout(timer);
      reject(new Error(`salida ${code}: ${output}`));
    });
  });
  try {
    await ready;
  } catch (error) {
    child.kill('SIGKILL');
    throw error;
  }
  return {
    child,
    async stop() {
      child.kill('SIGTERM');
      await new Promise(resolve => child.once('exit', resolve));
    },
  };
}

async function stopped(env) {
  const child = spawn(process.execPath, ['server.mjs'], { cwd: root, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.on('data', chunk => { output += chunk; });
  child.stderr.on('data', chunk => { output += chunk; });
  const code = await new Promise(resolve => {
    const timer = setTimeout(() => { child.kill('SIGKILL'); resolve(-1); }, 4000);
    child.on('exit', exitCode => { clearTimeout(timer); resolve(exitCode); });
  });
  return { code, output };
}

assert.equal(isLoopbackAddress('127.0.0.1'), true);
assert.equal(isLoopbackAddress('::ffff:127.0.0.2'), true);
assert.equal(isLoopbackAddress('::1'), true);
assert.equal(isLanAddress('192.168.1.20'), true);
assert.equal(isLanAddress('::ffff:10.1.2.3'), true);
assert.equal(isLanAddress('172.16.0.4'), true);
assert.equal(isLanAddress('172.32.0.4'), false);
assert.equal(isLanAddress('8.8.8.8'), false);
assert.equal(isLanAddress('127.0.0.1'), false);
assert.equal(isLanAddress('fe80::1'), true);
assert.equal(isLanAddress('fd00::20'), true);
assert.equal(resolvePublicOrigin('', 5173).origin, 'http://localhost:5173');
assert.equal(resolvePublicOrigin('', 5173).lanPreview, false);
assert.deepEqual(resolvePublicOrigin('http://192.168.1.20:5173', 5173), { origin: 'http://192.168.1.20:5173', lanPreview: true });
assert.throws(() => resolvePublicOrigin('http://192.168.1.20:80', 5173), /HERBAQUIZZ_PUBLIC_ORIGIN/);
assert.throws(() => resolvePublicOrigin('http://user:secret@192.168.1.20:5173', 5173), /HERBAQUIZZ_PUBLIC_ORIGIN/);
assert.equal(lanStaticAllowed('/'), true);
assert.equal(lanStaticAllowed('/index.html'), true);
assert.equal(lanStaticAllowed('/web-actual.html'), true);
assert.equal(lanStaticAllowed('/css/herbaquizz.css'), true);
assert.equal(lanStaticAllowed('/js/collect.js'), true);
assert.equal(lanStaticAllowed('/assets/images/logo.png'), true);
assert.equal(lanStaticAllowed('/assets/collect/planta.jp2'), true);
assert.equal(lanStaticAllowed('/frames/banner.html'), true);
assert.equal(lanStaticAllowed('/herbaquizz/build/app.js'), true);
assert.equal(lanStaticAllowed('/herbaquizz/build/app.css'), true);
assert.equal(lanStaticAllowed('/herbaquizz/plants/foto.webp'), true);
assert.equal(lanStaticAllowed('/herbaquizz/plants/details/foto.webp'), true);
assert.equal(lanStaticAllowed('/cornella/'), true);
assert.equal(lanStaticAllowed('/cornella/app.js'), true);
assert.equal(lanStaticAllowed('/cornella/data/site.json'), true);
assert.equal(lanStaticAllowed('/cornella/assets/icons/icono.svg'), true);
assert.equal(lanStaticAllowed('/package.json'), false);
assert.equal(lanStaticAllowed('/server.mjs'), false);
assert.equal(lanStaticAllowed('/js/herbaquizz-shares.mjs'), false);
assert.equal(lanStaticAllowed('/herbaquizz/src/main.tsx'), false);
assert.equal(lanStaticAllowed('/herbaquizz/node_modules/vite/index.js'), false);
assert.equal(lanStaticAllowed('/node_modules/x.js'), false);
assert.equal(lanStaticAllowed('/.git/config'), false);
assert.equal(lanStaticAllowed('/tools/check-collect.mjs'), false);
assert.equal(lanStaticAllowed('/reference/CONTENIDO.md'), false);
assert.equal(lanStaticAllowed('/cornella/tools/extraer_paginas.py'), false);
assert.equal(lanStaticAllowed('/cornella/README.md'), false);
assert.equal(lanStaticAllowed('/css/../server.mjs'), false);
assert.equal(lanStaticAllowed('/store/share.json'), false);
assert.equal(writeAuthorized({ remoteAddress: '127.0.0.1', port: 5173, headers: { host: 'localhost:5173', origin: 'http://localhost:5173' } }), true);
assert.equal(writeAuthorized({ remoteAddress: '192.168.1.20', port: 5173, headers: { host: 'localhost:5173', origin: 'http://localhost:5173' } }), false);
assert.equal(writeAuthorized({ remoteAddress: '127.0.0.1', port: 5173, headers: { host: 'evil.test:5173', origin: 'http://localhost:5173' } }), false);
assert.equal(writeAuthorized({ remoteAddress: '127.0.0.1', port: 5173, headers: { host: 'localhost:5173', origin: 'http://127.0.0.1:5173', 'x-forwarded-for': '127.0.0.1' } }), false);

const sample = validateShareBody({ projectId: 'planta-perfecta', config: config() });
assert.equal(Object.hasOwn(sample, 'projectId'), false);
assert.equal(contentAddress(sample), contentAddress(validateShareBody({ projectId: 'otro-id', config: config() })));
assert.notEqual(contentAddress(sample), contentAddress(validateShareBody({ projectId: 'planta-perfecta', config: config('Otro') })));
assert.equal(sample.theme.name, 'Berroa');
assert.throws(() => validateShareBody({ projectId: 'planta-perfecta', config: config(), extra: true }), /no es válida/);
const unnamed = config();
delete unnamed.theme.name;
assert.equal(Object.hasOwn(validateShareBody({ projectId: 'planta-perfecta', config: unnamed }).theme, 'name'), false);
const badThemeName = config();
badThemeName.theme = { ...badThemeName.theme, name: 'x'.repeat(5001) };
assert.throws(() => validateShareBody({ projectId: 'planta-perfecta', config: badThemeName }), /no es válida/);

const directory = await mkdtemp(path.join(tmpdir(), 'herbaquizz-shares-'));
const port = await freePort();
const server = await startServer({
  PORT: String(port),
  HOST: '127.0.0.1',
  HERBAQUIZZ_SHARE_DIR: directory,
  HERBAQUIZZ_PUBLIC_ORIGIN: '',
});

try {
  const body = JSON.stringify({ projectId: 'proyecto-local', config: config() });
  const denied = await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: { host: `localhost:${port}`, 'content-type': 'application/json' }, body });
  assert.equal(denied.status, 403);
  assert.equal(denied.headers['x-content-type-options'], 'nosniff');
  assert.deepEqual(JSON.parse(denied.body), { error: 'No se puede publicar desde este origen.' });

  const forwarded = await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port, { 'x-forwarded-for': '127.0.0.1' }), body });
  assert.equal(forwarded.status, 403);
  const poisoned = await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port, { host: `evil.test:${port}` }), body });
  assert.equal(poisoned.status, 403);
  const crossOrigin = await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port, { origin: `http://127.0.0.1:${port}` }), body });
  assert.equal(crossOrigin.status, 403);

  const published = await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port), body });
  assert.equal(published.status, 200);
  assert.equal(published.headers['x-content-type-options'], 'nosniff');
  assert.equal(published.headers['content-type'], 'application/json; charset=utf-8');
  const created = JSON.parse(published.body);
  assert.deepEqual(Object.keys(created), ['id', 'url']);
  assert.equal(created.id, contentAddress(sample));
  assert.equal(created.url, `http://localhost:${port}/?tests=1#/shared/${created.id}`);
  assert.equal((await readdir(directory)).length, 1);
  const stored = JSON.parse(await readFile(path.join(directory, `${created.id}.json`), 'utf8'));
  assert.deepEqual(Object.keys(stored), ['config']);
  assert.equal(stored.config.theme.name, 'Berroa');
  assert.equal(JSON.stringify(stored).includes('proyecto-local'), false);
  assert.equal(path.relative(root, directory).startsWith('..'), true);

  const again = JSON.parse((await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port), body })).body);
  assert.equal(again.id, created.id);
  const reordered = JSON.stringify({ config: config(), projectId: 'proyecto-local' });
  const stable = JSON.parse((await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port), body: reordered })).body);
  assert.equal(stable.id, created.id);

  const loaded = await request({ port, path: `/api/herbaquizz/shares/${created.id}` });
  assert.equal(loaded.status, 200);
  assert.equal(loaded.headers['x-content-type-options'], 'nosniff');
  const share = JSON.parse(loaded.body);
  assert.deepEqual(Object.keys(share), ['config']);
  assert.equal(share.config.title, 'Titulo');
  assert.equal(share.config.theme.name, 'Berroa');
  assert.equal(Object.hasOwn(share, 'projectId'), false);
  const head = await request({ port, method: 'HEAD', path: `/api/herbaquizz/shares/${created.id}` });
  assert.equal(head.status, 200);
  assert.equal(head.body, '');
  assert.equal(Number(head.headers['content-length']), Buffer.byteLength(loaded.body));

  const missing = await request({ port, path: `/api/herbaquizz/shares/${'a'.repeat(64)}` });
  assert.equal(missing.status, 404);
  assert.equal(JSON.parse(missing.body).error.length > 0, true);
  const traversal = await request({ port, path: '/api/herbaquizz/shares/../package.json' });
  assert.notEqual(traversal.body.includes('"name"'), true);
  const badJson = await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port), body: '{' });
  assert.equal(badJson.status, 400);
  const badType = await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port, { 'content-type': 'text/plain' }), body });
  assert.equal(badType.status, 415);
  const queried = await request({ port, method: 'POST', path: '/api/herbaquizz/shares?host=evil.test', headers: localHeaders(port), body });
  assert.equal(queried.status, 400);
  const listing = await request({ port, path: '/api/herbaquizz/shares' });
  assert.equal(listing.status, 405);
  assert.equal(listing.headers.allow, 'POST');
  const oversized = await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port, { 'content-length': '4000000' }) });
  assert.equal(oversized.status, 413);

  const home = await request({ port, path: '/package.json' });
  assert.equal(home.status, 200);
  const absent = await request({ port, path: '/no-existe' });
  assert.equal(absent.status, 404);
  assert.equal(absent.body, 'Página no incluida: la réplica contiene únicamente la home.');
  const form = await request({ port, method: 'POST', path: '/', headers: { 'content-type': 'text/plain' }, body: 'hola' });
  assert.equal(form.status, 405);
  assert.equal(form.body, 'Esta maqueta no recibe formularios.');
  assert.equal((await readdir(directory)).length, 1);

  const repeated = '22222222-2222-4222-8222-222222222222';
  const preserved = config('Mayusculas');
  preserved.theme.primary = '#AABBCC';
  preserved.theme.accent = '#DDEEFF';
  preserved.theme.background = '#112233';
  preserved.theme.text = '#445566';
  preserved.questions[0].answers[0].plants = [plant, repeated, plant];
  preserved.questions[0].answers[0].excluded = [repeated, plant, repeated];
  preserved.questions[0].answers[1].plants = [repeated, repeated];
  preserved.questions[0].answers[1].excluded = [plant, plant];
  const preservedBody = JSON.stringify({ projectId: 'proyecto-local', config: preserved });
  const preservedCreated = JSON.parse((await request({ port, method: 'POST', path: '/api/herbaquizz/shares', headers: localHeaders(port), body: preservedBody })).body);
  const preservedLoaded = JSON.parse((await request({ port, path: `/api/herbaquizz/shares/${preservedCreated.id}` })).body).config;
  const preservedAnswer = preserved.questions[0].answers;
  const loadedAnswer = preservedLoaded.questions[0].answers;
  assert.equal(preservedLoaded.theme.primary, '#AABBCC');
  assert.equal(preservedLoaded.theme.accent, '#DDEEFF');
  assert.equal(preservedLoaded.theme.background, '#112233');
  assert.equal(preservedLoaded.theme.text, '#445566');
  assert.deepEqual(loadedAnswer[0].plants, preservedAnswer[0].plants);
  assert.deepEqual(loadedAnswer[0].excluded, preservedAnswer[0].excluded);
  assert.deepEqual(loadedAnswer[1].plants, preservedAnswer[1].plants);
  assert.deepEqual(loadedAnswer[1].excluded, preservedAnswer[1].excluded);
  assert.equal(JSON.stringify(preservedLoaded.theme.primary), JSON.stringify(preserved.theme.primary));
  assert.equal(JSON.stringify(loadedAnswer[0].plants), JSON.stringify(preservedAnswer[0].plants));
  assert.equal(JSON.stringify(loadedAnswer[0].excluded), JSON.stringify(preservedAnswer[0].excluded));
  const invalidRepeat = config();
  invalidRepeat.questions[0].answers[0].plants = [plant, 'no es un id'];
  assert.throws(() => validateShareBody({ projectId: 'planta-perfecta', config: invalidRepeat }), /no es válida/);
  const tooMany = config();
  tooMany.questions[0].answers[0].excluded = Array.from({ length: 201 }, () => plant);
  assert.throws(() => validateShareBody({ projectId: 'planta-perfecta', config: tooMany }), /no es válida/);
} finally {
  await server.stop();
}

const lanPort = await freePort();
const lanDir = await mkdtemp(path.join(tmpdir(), 'herbaquizz-shares-'));
const lan = await startServer({
  PORT: String(lanPort),
  HOST: '127.0.0.1',
  HERBAQUIZZ_SHARE_DIR: lanDir,
  HERBAQUIZZ_PUBLIC_ORIGIN: `http://10.0.0.8:${lanPort}`,
});
try {
  const created = JSON.parse((await request({
    port: lanPort,
    method: 'POST',
    path: '/api/herbaquizz/shares',
    headers: localHeaders(lanPort),
    body: JSON.stringify({ projectId: 'proyecto-local', config: config('Red') }),
  })).body);
  assert.equal(created.url, `http://10.0.0.8:${lanPort}/?tests=1#/shared/${created.id}`);
  assert.equal(created.url.includes('localhost'), false);
} finally {
  await lan.stop();
  await rm(lanDir, { recursive: true, force: true });
}

const badOrigin = await stopped({ PORT: '5191', HOST: '127.0.0.1', HERBAQUIZZ_SHARE_DIR: directory, HERBAQUIZZ_PUBLIC_ORIGIN: 'http://192.168.1.20:80' });
assert.notEqual(badOrigin.code, 0);
assert.match(badOrigin.output, /HERBAQUIZZ_PUBLIC_ORIGIN/);
const inside = await stopped({ PORT: '5192', HOST: '127.0.0.1', HERBAQUIZZ_SHARE_DIR: root, HERBAQUIZZ_PUBLIC_ORIGIN: '' });
assert.notEqual(inside.code, 0);
assert.match(inside.output, /HERBAQUIZZ_SHARE_DIR/);
assert.equal(inside.output.includes('http://'), false);

await rm(directory, { recursive: true, force: true });
console.log('Herbaquizz shares: publicación local, enlace estable y vista de red verificadas.');
