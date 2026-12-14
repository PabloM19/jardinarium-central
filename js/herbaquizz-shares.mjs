import { createHash, randomBytes } from 'node:crypto';
import { constants } from 'node:fs';
import { mkdir, open, realpath, rename, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

const BODY_LIMIT = 3_500_000;
const SHARE_PREFIX = '/api/herbaquizz/shares';
const TEXT_LIMIT = 5000;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;
const CATEGORIES = new Set(['all', 'interior', 'aromaticas', 'arbustos', 'plantas-de-flor', 'suculentas', 'arboles-y-trepadoras']);
const CRITERIA = new Set(['custom', 'location', 'light', 'watering', 'flowering']);
const FORWARD_HEADERS = ['forwarded', 'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-forwarded-port', 'x-real-ip', 'via', 'cf-connecting-ip', 'true-client-ip', 'x-forwarded-server'];
const PUBLIC_FILE = /^[A-Za-z0-9._+-]+$/;
const ASSET_EXT = /\.(?:png|jpe?g|webp|gif|svg|woff2?|ttf|eot|jp2|css|js)$/i;

export class HttpError extends Error {
  constructor(status, message, headers = {}) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

export function isShareApi(pathname) {
  return pathname === SHARE_PREFIX || pathname.startsWith(`${SHARE_PREFIX}/`);
}

export function defaultShareDirectory() {
  return path.join(homedir(), '.jardinarium', 'herbaquizz-shares');
}

export function normalizeIp(address) {
  if (typeof address !== 'string' || !address) return '';
  let ip = address.split('%')[0].toLowerCase();
  if (ip.startsWith('::ffff:')) {
    const mapped = ip.slice('::ffff:'.length);
    if (mapped.includes('.')) ip = mapped;
  }
  return ip;
}

export function isLoopbackAddress(address) {
  const ip = normalizeIp(address);
  if (ip === '::1') return true;
  const parts = ipv4Parts(ip);
  return Boolean(parts && parts[0] === 127);
}

export function isLanAddress(address) {
  const ip = normalizeIp(address);
  if (!ip || isLoopbackAddress(ip)) return false;
  const parts = ipv4Parts(ip);
  if (parts) {
    const [a, b] = parts;
    if (a === 10) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true;
    return false;
  }
  if (!ip.includes(':')) return false;
  return ip.startsWith('fe8') || ip.startsWith('fe9') || ip.startsWith('fea') || ip.startsWith('feb') || ip.startsWith('fc') || ip.startsWith('fd');
}

export function remoteReadAllowed(address, lanPreview) {
  if (isLoopbackAddress(address)) return true;
  return Boolean(lanPreview) && isLanAddress(address);
}

export function lanStaticAllowed(pathname) {
  if (typeof pathname !== 'string' || pathname !== path.posix.normalize(pathname) || pathname.includes('\\') || pathname.includes('\0')) return false;
  if (pathname === '/' || pathname === '/index.html' || pathname === '/web-actual.html') return true;
  if (pathname === '/cornella' || pathname === '/cornella/' || pathname === '/cornella/index.html' || pathname === '/cornella/data/site.json') return true;
  const rules = [
    /^\/css\/([^/]+)$/,
    /^\/js\/([^/]+)$/,
    /^\/frames\/([^/]+)$/,
    /^\/assets\/(images|fonts|css|collect|vendor)\/([^/]+)$/,
    /^\/herbaquizz\/build\/(app\.(?:js|css))$/,
    /^\/herbaquizz\/plants\/([^/]+\.webp)$/,
    /^\/herbaquizz\/plants\/details\/([^/]+\.webp)$/,
    /^\/cornella\/(app\.js|style\.css)$/,
    /^\/cornella\/assets\/([^/]+)$/,
    /^\/cornella\/assets\/icons\/([^/]+\.svg)$/,
  ];
  for (const rule of rules) {
    const match = rule.exec(pathname);
    if (!match) continue;
    const name = match[1];
    const file = match[2] || name;
    if (!PUBLIC_FILE.test(file) || file === '.' || file === '..' || file.startsWith('.')) return false;
    if (pathname.startsWith('/css/') && !name.endsWith('.css')) return false;
    if (pathname.startsWith('/js/') && !name.endsWith('.js')) return false;
    if (pathname.startsWith('/frames/') && !name.endsWith('.html')) return false;
    if ((pathname.startsWith('/assets/') || pathname.startsWith('/cornella/assets/')) && !ASSET_EXT.test(file)) return false;
    return sensitivePath(pathname) === false;
  }
  return false;
}

export function sensitivePath(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  const blocked = new Set(['node_modules', '.git', 'src', 'tools', 'reference', 'store']);
  if (parts.some(part => blocked.has(part) || part.startsWith('.'))) return true;
  if (parts[0] === 'server.mjs') return true;
  if (parts.at(-1) === 'herbaquizz-shares.mjs') return true;
  if (parts[0] === 'herbaquizz' && parts[1] && parts[1] !== 'build' && parts[1] !== 'plants') return true;
  return false;
}

export function resolvePublicOrigin(raw, port) {
  assertPort(port);
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) return { origin: `http://localhost:${port}`, lanPreview: false };
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('HERBAQUIZZ_PUBLIC_ORIGIN no es una URL http utilizable.');
  }
  if (url.username || url.password || url.protocol !== 'http:' || (url.pathname !== '/' && url.pathname !== '') || url.search || url.hash) {
    throw new Error('HERBAQUIZZ_PUBLIC_ORIGIN debe ser un origen http, sin usuario, ruta ni consulta.');
  }
  const explicitPort = url.port ? Number(url.port) : 80;
  if (explicitPort !== port) throw new Error('HERBAQUIZZ_PUBLIC_ORIGIN debe usar el mismo puerto que PORT.');
  if (!acceptableHost(url.hostname)) throw new Error('HERBAQUIZZ_PUBLIC_ORIGIN no tiene un host utilizable.');
  return { origin: url.origin, lanPreview: !loopbackHost(url.hostname) };
}

export function writeAuthorized({ remoteAddress, headers, port }) {
  if (!isLoopbackAddress(remoteAddress)) return false;
  if (FORWARD_HEADERS.some(name => headers?.[name] !== undefined)) return false;
  const hostName = loopbackHostName(headerValue(headers?.host), port);
  const originName = loopbackOriginName(headerValue(headers?.origin), port);
  return Boolean(hostName && originName && hostName === originName);
}

export function validateShareBody(value) {
  if (!isPlainObject(value) || Object.keys(value).some(forbiddenKey)) throw new HttpError(400, 'La configuración no es válida.');
  const keys = Object.keys(value);
  if (keys.length !== 2 || !keys.includes('projectId') || !keys.includes('config')) throw new HttpError(400, 'La configuración no es válida.');
  if (typeof value.projectId !== 'string' || !ID_PATTERN.test(value.projectId)) throw new HttpError(400, 'La configuración no es válida.');
  return validateConfig(value.config);
}

export function validateConfig(value) {
  if (!isPlainObject(value)) throw new HttpError(400, 'La configuración no es válida.');
  const allowed = ['version', 'project', 'category', 'brand', 'logo', 'cover', 'coverPosition', 'title', 'description', 'startLabel', 'resultTitle', 'resultText', 'resultCount', 'selected', 'questions', 'theme'];
  assertKeys(value, allowed);
  if (value.version !== 1) throw new HttpError(400, 'La configuración no es válida.');
  const config = {
    version: 1,
    project: text(value.project, TEXT_LIMIT),
    category: value.category,
    brand: text(value.brand, TEXT_LIMIT),
    logo: imageData(value.logo, 1_200_000, true),
    title: text(value.title, TEXT_LIMIT),
    description: text(value.description, TEXT_LIMIT),
    startLabel: text(value.startLabel, TEXT_LIMIT),
    resultTitle: text(value.resultTitle, TEXT_LIMIT),
    resultText: text(value.resultText, TEXT_LIMIT),
    resultCount: integer(value.resultCount, 1, 6),
    selected: idList(value.selected, 200),
    questions: questions(value.questions),
    theme: theme(value.theme),
  };
  if (!CATEGORIES.has(config.category)) throw new HttpError(400, 'La configuración no es válida.');
  if (Object.hasOwn(value, 'cover')) config.cover = coverImage(value.cover);
  if (Object.hasOwn(value, 'coverPosition')) config.coverPosition = coverPosition(value.coverPosition);
  return canonicalize(config);
}

export function contentAddress(config) {
  return createHash('sha256').update(JSON.stringify(canonicalize(config))).digest('hex');
}

export async function createHerbaquizzShares({ port, root, publicOrigin, directory }) {
  const published = resolvePublicOrigin(publicOrigin, port);
  const folder = path.resolve(directory || defaultShareDirectory());
  assertOutsideRoot(folder, root);
  await mkdir(folder, { recursive: true, mode: 0o700 });
  const actual = await realpath(folder);
  assertOutsideRoot(actual, root);
  const store = createShareStore(actual);
  return {
    lanPreview: published.lanPreview,
    origin: published.origin,
    directory: actual,
    async handle(request, response, { pathname, search, remoteAddress }) {
      try {
        if (search) throw new HttpError(400, 'La configuración no es válida.');
        if (pathname === SHARE_PREFIX) await collection(request, response, { store, origin: published.origin, port, remoteAddress });
        else await item(request, response, { store, pathname, remoteAddress, lanPreview: published.lanPreview });
      } catch (error) {
        if (response.headersSent) return;
        if (!error?.status) console.error('Herbaquizz shares:', error?.code || 'error');
        const status = error?.status || 500;
        sendJson(response, status, { error: error?.status ? error.message : 'No se ha podido completar la operación.' }, error?.headers);
      }
    },
  };
}

function createShareStore(directory) {
  return {
    async save(config) {
      const canonical = canonicalize(config);
      const id = contentAddress(canonical);
      const file = shareFile(directory, id);
      const tmp = path.join(directory, `.${id}.${randomBytes(8).toString('hex')}.tmp`);
      const payload = `${JSON.stringify({ config: canonical })}\n`;
      const handle = await open(tmp, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL, 0o600);
      try {
        await handle.writeFile(payload);
        await handle.sync();
      } catch (error) {
        await handle.close().catch(() => {});
        await rm(tmp, { force: true });
        throw error;
      }
      await handle.close();
      try {
        await rename(tmp, file);
      } catch (error) {
        await rm(tmp, { force: true });
        throw error;
      }
      return id;
    },
    async read(id) {
      const file = shareFile(directory, id);
      let handle;
      try {
        handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW);
      } catch (error) {
        if (error?.code === 'ENOENT') throw new HttpError(404, 'No hay un test publicado con ese enlace.');
        throw error;
      }
      try {
        const info = await handle.stat();
        if (!info.isFile() || info.size > BODY_LIMIT) throw new HttpError(404, 'No hay un test publicado con ese enlace.');
        const parsed = JSON.parse(await handle.readFile({ encoding: 'utf8' }));
        if (!isPlainObject(parsed) || Object.keys(parsed).some(key => key !== 'config')) throw new HttpError(404, 'No hay un test publicado con ese enlace.');
        const config = validateConfig(parsed.config);
        if (contentAddress(config) !== id) throw new HttpError(404, 'No hay un test publicado con ese enlace.');
        return config;
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) throw error;
        if (error instanceof HttpError) throw new HttpError(404, 'No hay un test publicado con ese enlace.');
        throw error;
      } finally {
        await handle.close();
      }
    },
  };
}

async function collection(request, response, { store, origin, port, remoteAddress }) {
  if (request.method !== 'POST') {
    request.resume();
    throw new HttpError(405, 'Método no permitido.', { Allow: 'POST' });
  }
  if (!writeAuthorized({ remoteAddress, headers: request.headers, port })) {
    request.resume();
    throw new HttpError(403, 'No se puede publicar desde este origen.');
  }
  if (!jsonType(request.headers['content-type'])) {
    request.resume();
    throw new HttpError(415, 'El tipo de contenido no es JSON.');
  }
  const body = await readJson(request, response);
  const config = validateShareBody(body);
  const id = await store.save(config);
  sendJson(response, 200, { id, url: `${origin}/?tests=1#/shared/${id}` });
}

async function item(request, response, { store, pathname, remoteAddress, lanPreview }) {
  const id = pathname.slice(`${SHARE_PREFIX}/`.length);
  if (!/^[0-9a-f]{64}$/.test(id)) throw new HttpError(404, 'No hay un test publicado con ese enlace.');
  if (request.method !== 'GET' && request.method !== 'HEAD') throw new HttpError(405, 'Método no permitido.', { Allow: 'GET, HEAD' });
  if (!remoteReadAllowed(remoteAddress, lanPreview)) throw new HttpError(403, 'No se puede publicar desde este origen.');
  const config = await store.read(id);
  sendJson(response, 200, { config }, {}, request.method === 'HEAD');
}

function readJson(request, response) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;
    const fail = (status, message) => {
      if (settled) return;
      settled = true;
      if (!response.headersSent) sendJson(response, status, { error: message }, { Connection: 'close' });
      response.on('finish', () => request.socket?.destroy());
      reject(new HttpError(status, message));
    };
    const declared = Number(request.headers['content-length']);
    if (Number.isFinite(declared) && declared > BODY_LIMIT) {
      fail(413, 'La configuración supera el tamaño permitido.');
      return;
    }
    request.on('data', chunk => {
      if (settled) return;
      size += chunk.length;
      if (size > BODY_LIMIT) {
        fail(413, 'La configuración supera el tamaño permitido.');
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new HttpError(400, 'El cuerpo no es JSON válido.'));
      }
    });
    request.on('error', () => fail(400, 'El cuerpo no es JSON válido.'));
    request.on('aborted', () => fail(400, 'El cuerpo no es JSON válido.'));
  });
}

function sendJson(response, status, body, headers = {}, head = false) {
  if (response.headersSent) return;
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(payload),
    ...headers,
  });
  response.end(head ? undefined : payload);
}

function assertOutsideRoot(directory, root) {
  const base = path.resolve(root);
  const target = path.resolve(directory);
  if (target === base || target.startsWith(base + path.sep)) {
    throw new Error('HERBAQUIZZ_SHARE_DIR debe quedar fuera de la carpeta servida.');
  }
}

function shareFile(directory, id) {
  if (!/^[0-9a-f]{64}$/.test(id)) throw new HttpError(404, 'No hay un test publicado con ese enlace.');
  return path.join(path.resolve(directory), `${id}.json`);
}

function questions(value) {
  if (!Array.isArray(value) || value.length > 25) throw new HttpError(400, 'La configuración no es válida.');
  const seen = new Set();
  return value.map(question => {
    if (!isPlainObject(question)) throw new HttpError(400, 'La configuración no es válida.');
    assertKeys(question, ['id', 'title', 'description', 'criterion', 'multiple', 'weight', 'required', 'answers']);
    const id = identifier(question.id, seen);
    if (!CRITERIA.has(question.criterion) || typeof question.multiple !== 'boolean' || typeof question.required !== 'boolean') throw new HttpError(400, 'La configuración no es válida.');
    return {
      id,
      title: text(question.title, 500),
      description: text(question.description, 2500),
      criterion: question.criterion,
      multiple: question.multiple,
      weight: integer(question.weight, 1, 3),
      required: question.required,
      answers: answers(question.answers, seen),
    };
  });
}

function answers(value, seen) {
  if (!Array.isArray(value) || value.length > 12) throw new HttpError(400, 'La configuración no es válida.');
  return value.map(answer => {
    if (!isPlainObject(answer)) throw new HttpError(400, 'La configuración no es válida.');
    assertKeys(answer, ['id', 'title', 'description', 'plants', 'excluded', 'rule']);
    return {
      id: identifier(answer.id, seen),
      title: text(answer.title, 500),
      description: text(answer.description, 2500),
      plants: idList(answer.plants, 200, false),
      excluded: idList(answer.excluded, 200, false),
      rule: text(answer.rule, 500),
    };
  });
}

function theme(value) {
  if (!isPlainObject(value)) throw new HttpError(400, 'La configuración no es válida.');
  assertKeys(value, ['name', 'primary', 'accent', 'background', 'text', 'font', 'corners', 'cards', 'format']);
  const colors = ['primary', 'accent', 'background', 'text'];
  const themeValue = {};
  if (Object.hasOwn(value, 'name')) themeValue.name = text(value.name, TEXT_LIMIT);
  for (const key of colors) {
    if (typeof value[key] !== 'string' || !/^#[a-f\d]{6}$/i.test(value[key])) throw new HttpError(400, 'La configuración no es válida.');
    themeValue[key] = value[key];
  }
  if (!['editorial', 'sans'].includes(value.font) || !['soft', 'round', 'square'].includes(value.corners) || !['cards', 'list', 'photo'].includes(value.cards) || !['steps', 'form'].includes(value.format)) {
    throw new HttpError(400, 'La configuración no es válida.');
  }
  themeValue.font = value.font;
  themeValue.corners = value.corners;
  themeValue.cards = value.cards;
  themeValue.format = value.format;
  return themeValue;
}

function idList(value, max, distinct = true) {
  if (!Array.isArray(value) || value.length > max) throw new HttpError(400, 'La configuración no es válida.');
  const list = [];
  const seen = new Set();
  for (const item of value) {
    if (typeof item !== 'string' || !ID_PATTERN.test(item)) throw new HttpError(400, 'La configuración no es válida.');
    if (distinct && seen.has(item)) continue;
    seen.add(item);
    list.push(item);
  }
  return list;
}

function identifier(value, seen) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value) || seen.has(value)) throw new HttpError(400, 'La configuración no es válida.');
  seen.add(value);
  return value;
}

function text(value, max) {
  if (typeof value !== 'string' || value.length > max || value.includes('\0')) throw new HttpError(400, 'La configuración no es válida.');
  return value;
}

function imageData(value, max, allowEmpty) {
  if (typeof value !== 'string' || value.length > max) throw new HttpError(400, 'La configuración no es válida.');
  if (!value && allowEmpty) return '';
  if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(value)) throw new HttpError(400, 'La configuración no es válida.');
  return value;
}

function coverImage(value) {
  if (typeof value !== 'string' || value.length > 1_500_000 || value.includes('\0') || value.includes('..') || value.includes('\\')) throw new HttpError(400, 'La configuración no es válida.');
  if (!value) return '';
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value;
  if (/^\/herbaquizz\/plants\/(?:details\/)?[A-Za-z0-9._+-]+\.webp$/.test(value)) return value;
  throw new HttpError(400, 'La configuración no es válida.');
}

function coverPosition(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) throw new HttpError(400, 'La configuración no es válida.');
  return value;
}

function integer(value, min, max) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) throw new HttpError(400, 'La configuración no es válida.');
  return value;
}

function assertKeys(value, allowed) {
  const permitted = new Set(allowed);
  if (Object.keys(value).some(key => forbiddenKey(key) || !permitted.has(key))) throw new HttpError(400, 'La configuración no es válida.');
}

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (!isPlainObject(value)) return value;
  const sorted = {};
  for (const key of Object.keys(value).sort()) sorted[key] = canonicalize(value[key]);
  return sorted;
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function forbiddenKey(key) {
  return key === '__proto__' || key === 'prototype' || key === 'constructor';
}

function jsonType(value) {
  const header = headerValue(value);
  if (!header) return false;
  const [type, ...params] = header.split(';').map(part => part.trim().toLowerCase());
  return type === 'application/json' && params.every(part => !part || part === 'charset=utf-8' || part === 'charset=utf8');
}

function headerValue(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes(',') || trimmed.includes('\n') || trimmed.includes('\r')) return '';
  return trimmed;
}

function loopbackHostName(host, port) {
  if (!host || host.length > 255) return '';
  let hostname = '';
  let hostPort = '';
  if (host.startsWith('[')) {
    const match = /^\[([0-9a-fA-F:]+)\]:(\d+)$/.exec(host);
    if (!match) return '';
    hostname = match[1];
    hostPort = match[2];
  } else {
    const match = /^([^:]+):(\d+)$/.exec(host);
    if (!match) return '';
    hostname = match[1];
    hostPort = match[2];
  }
  if (Number(hostPort) !== port || !loopbackHost(hostname)) return '';
  return hostname.toLowerCase();
}

function loopbackOriginName(origin, port) {
  if (!origin || origin.length > 200) return '';
  let url;
  try {
    url = new URL(origin);
  } catch {
    return '';
  }
  if (url.username || url.password || url.protocol !== 'http:' || url.pathname !== '/' || url.search || url.hash) return '';
  const explicitPort = url.port ? Number(url.port) : 80;
  if (explicitPort !== port || !loopbackHost(url.hostname)) return '';
  return url.hostname.toLowerCase();
}

function loopbackHost(hostname) {
  const host = hostname.toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

function acceptableHost(hostname) {
  if (!hostname || hostname.length > 253 || hostname === '0.0.0.0' || hostname === '::' || hostname === '255.255.255.255') return false;
  if (loopbackHost(hostname)) return true;
  const parts = ipv4Parts(hostname);
  if (parts) return true;
  if (hostname.includes(':')) return true;
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])$/i.test(hostname);
}

function ipv4Parts(ip) {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (!match) return null;
  const parts = match.slice(1).map(Number);
  if (parts.some(part => part > 255)) return null;
  return parts;
}

function assertPort(port) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT no es válido.');
}
