// Runs the app on this computer: the files in public/ and the functions in api/.
// Vercel does the same thing online without this file.

import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile();
} catch {
  // No .env file. The key may already be in the environment.
}
if (!process.env.SARVAM_API_KEY) {
  console.error('SARVAM_API_KEY is missing. Copy .env.example to .env and put your key in it.');
  process.exit(1);
}

const PUBLIC = fileURLToPath(new URL('../public', import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};
const FUNCTIONS = new Set(['page', 'tell', 'speak', 'tomorrow', 'wonder', 'remind', 'calendar', 'picture']);

async function runFunction(name, incoming, outgoing, url) {
  const handlers = await import(`../api/${name}.js`);
  const handler = handlers[incoming.method];
  if (!handler) {
    outgoing.writeHead(405).end();
    return;
  }
  const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD';
  const request = new Request(url, {
    method: incoming.method,
    headers: incoming.headers,
    body: hasBody ? Readable.toWeb(incoming) : undefined,
    duplex: 'half',
  });
  const response = await handler(request);
  outgoing.writeHead(response.status, Object.fromEntries(response.headers));
  if (response.body) await pipeline(Readable.fromWeb(response.body), outgoing);
  else outgoing.end();
}

async function sendFile(path, outgoing) {
  const file = normalize(join(PUBLIC, path.endsWith('/') ? `${path}index.html` : path));
  const found = file.startsWith(PUBLIC + sep) && (await stat(file).catch(() => null));
  if (!found || !found.isFile()) {
    outgoing.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    return;
  }
  outgoing.writeHead(200, {
    'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    'content-length': found.size,
    'cache-control': 'no-cache',
  });
  await pipeline(createReadStream(file), outgoing);
}

createServer(async (incoming, outgoing) => {
  try {
    const url = new URL(incoming.url, `http://localhost:${PORT}`);
    const [, name] = url.pathname.match(/^\/api\/([a-z]+)$/) ?? [];
    if (FUNCTIONS.has(name)) await runFunction(name, incoming, outgoing, url);
    else await sendFile(decodeURIComponent(url.pathname), outgoing);
  } catch (error) {
    // A browser that closes the connection early is not worth reporting.
    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error(error);
    if (!outgoing.headersSent) outgoing.writeHead(500);
    outgoing.end();
  }
}).listen(PORT, () => {
  console.log(`Aryan is waiting at http://localhost:${PORT}`);
});
