// Serves the app: public/ as static files and src/calc.js for the browser. When DEMO_EMAIL and
// DEMO_PASSWORD are set, the app asks to sign in with them first.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const port = Number(process.env.PORT) || 3000;
const account = process.env.DEMO_EMAIL && process.env.DEMO_PASSWORD ? { email: process.env.DEMO_EMAIL, password: process.env.DEMO_PASSWORD } : null;

const signedIn = request => !account || (request.headers.cookie ?? '').split(/;\s*/).includes('session=demo');

async function signIn(request, response) {
  let body = '';
  for await (const chunk of request) body += chunk;
  const form = new URLSearchParams(body);
  if (form.get('email') === account?.email && form.get('password') === account?.password) {
    response.writeHead(303, { location: '/', 'set-cookie': 'session=demo; Path=/; HttpOnly; SameSite=Lax' }).end();
  } else {
    response.writeHead(303, { location: '/login.html?error=1' }).end();
  }
}

createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (request.method === 'POST' && path === '/login') return signIn(request, response);
  if (!signedIn(request) && !['/login.html', '/style.css'].includes(path)) return response.writeHead(303, { location: '/login.html' }).end();
  const file = path === '/calc.js' ? 'src/calc.js' : join('public', normalize(path === '/' ? '/index.html' : path));
  if (request.method === 'GET' && path === '/health') {
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ ok: true }));
    return;
  }
  try {
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`Split the bill on http://localhost:${port}`));
