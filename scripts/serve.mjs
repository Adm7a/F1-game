#!/usr/bin/env node
/**
 * Zero-dependency static server for Grand Prix 3D.
 * Usage: npm start  (PORT defaults to 8080, HOST defaults to 0.0.0.0)
 * Only the browser-facing game directories are exposed.
 */
import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};
const PUBLIC = ['index.html', 'css', 'js', 'vendor', 'legacy'];

function isAllowed(pathname) {
  const rel = pathname.replace(/^\/+/, '');
  if (!rel) return true;
  if (rel.includes('\0') || rel.includes('..') || rel.startsWith('.')) return false;
  const first = rel.split('/')[0];
  return PUBLIC.includes(rel) || PUBLIC.includes(first);
}

export function createStaticServer(root = ROOT) {
  return http.createServer((req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' });
        res.end('Method Not Allowed');
        return;
      }
      const url = new URL(req.url || '/', 'http://localhost');
      let pathname;
      try {
        pathname = decodeURIComponent(url.pathname);
      } catch {
        res.writeHead(400).end('Bad Request');
        return;
      }
      if (pathname === '/') pathname = '/index.html';
      if (!isAllowed(pathname)) {
        res.writeHead(404).end('Not Found');
        return;
      }
      const file = resolve(root, '.' + pathname);
      if (file !== root && !file.startsWith(root + sep)) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      let stat;
      try {
        stat = statSync(file);
      } catch {
        res.writeHead(404).end('Not Found');
        return;
      }
      if (!stat.isFile()) {
        res.writeHead(404).end('Not Found');
        return;
      }
      const headers = {
        'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      };
      res.writeHead(200, headers);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      createReadStream(file).on('error', () => res.destroy()).pipe(res);
    } catch (error) {
      res.writeHead(500).end('Internal Server Error');
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 8080;
  const host = process.env.HOST || '0.0.0.0';
  const server = createStaticServer();
  server.listen(port, host, () => {
    console.log(`Grand Prix 3D available on http://localhost:${port} (bound to ${host})`);
  });
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
