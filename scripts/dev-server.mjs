import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.cwd(), process.env.POFTIOA_ROOT || '.');
const publicRoot = process.env.POFTIOA_ROOT ? root : resolve(root, 'public');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
};

function resolveRequestPath(urlPath) {
  const pathname = decodeURIComponent(urlPath.split('?')[0]);
  if (pathname === '/') return resolve(root, 'index.html');
  if (pathname.startsWith('/src/')) return resolve(root, `.${pathname}`);
  if (pathname.startsWith('/images/') || pathname.startsWith('/videos/') || pathname === '/favicon.svg') {
    return resolve(publicRoot, `.${pathname}`);
  }
  return null;
}

const server = createServer(async (req, res) => {
  try {
    const filePath = resolveRequestPath(req.url || '/');
    if (!filePath) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const allowedRoots = [root + sep, publicRoot + sep];
    if (filePath !== resolve(root, 'index.html') && !allowedRoots.some((base) => filePath.startsWith(base))) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    const info = await stat(filePath);
    if (!info.isFile()) throw new Error('Not a file');
    const type = mimeTypes[extname(filePath).toLowerCase()] || 'application/octet-stream';
    const headers = {
      'Content-Type': type,
      'Accept-Ranges': 'bytes',
      'Cache-Control': type === 'text/html; charset=utf-8' ? 'no-cache' : 'public, max-age=3600',
    };

    const range = req.headers.range;
    if (range && extname(filePath).toLowerCase() === '.mp4') {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match) {
        res.writeHead(416, { 'Content-Range': `bytes */${info.size}` });
        res.end();
        return;
      }
      const start = match[1]
        ? Number(match[1])
        : Math.max(0, info.size - Number(match[2] || 0));
      const end = match[1] && match[2]
        ? Math.min(Number(match[2]), info.size - 1)
        : info.size - 1;
      if (start > end || start >= info.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${info.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        ...headers,
        'Content-Length': end - start + 1,
        'Content-Range': `bytes ${start}-${end}/${info.size}`,
      });
      if (req.method === 'HEAD') return res.end();
      createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, { ...headers, 'Content-Length': info.size });
    if (req.method === 'HEAD') return res.end();
    createReadStream(filePath).pipe(res);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

const port = Number(process.env.PORT || 5173);
server.listen(port, '0.0.0.0', () => {
  console.log(`poftioa is running at http://localhost:${port}`);
});