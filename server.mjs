import http from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHerbaquizzShares, isLoopbackAddress, isShareApi, lanStaticAllowed, remoteReadAllowed, sensitivePath } from './js/herbaquizz-shares.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';
const shares = await createHerbaquizzShares({
  port,
  root,
  publicOrigin: process.env.HERBAQUIZZ_PUBLIC_ORIGIN,
  directory: process.env.HERBAQUIZZ_SHARE_DIR,
});
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.ico': 'image/x-icon',
};

function denyPreview(response) {
  response.writeHead(403, {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  });
  response.end('Esta vista no está disponible desde la red local.');
}

http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const remoteAddress = request.socket.remoteAddress;
    if (isShareApi(pathname)) {
      await shares.handle(request, response, { pathname, search: url.search, remoteAddress });
      return;
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      response.end('Esta maqueta no recibe formularios.');
      return;
    }
    const loopback = isLoopbackAddress(remoteAddress);
    if (!loopback && (!remoteReadAllowed(remoteAddress, shares.lanPreview) || !lanStaticAllowed(pathname))) {
      denyPreview(response);
      return;
    }
    let filename = path.resolve(root, '.' + pathname);
    if (filename !== root && !filename.startsWith(root + path.sep)) throw new Error('invalid path');
    if ((await stat(filename)).isDirectory()) filename = path.join(filename, 'index.html');
    if (!loopback) {
      const real = await realpath(filename);
      const relative = path.relative(root, real);
      if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('invalid path');
      const publicPath = `/${relative.split(path.sep).join('/')}`;
      if (!lanStaticAllowed(publicPath) || sensitivePath(publicPath)) throw new Error('invalid path');
      filename = real;
    }
    const content = await readFile(filename);
    response.writeHead(200, { 'Content-Type': mime[path.extname(filename)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    if (response.headersSent) return;
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Página no incluida: la réplica contiene únicamente la home.');
  }
}).listen(port, host, () => console.log(`Berroa Garden · http://${host}:${port}`));
