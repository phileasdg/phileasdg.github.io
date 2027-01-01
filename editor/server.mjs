// Starts the editor: preview site (127.0.0.1:8102), the rebuild watcher and decap-server (127.0.0.1:8081).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createPublisher } from './publish.mjs';

const EDITOR = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(EDITOR, '..');
const SITE_URL = 'http://127.0.0.1:8102';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.yml': 'text/yaml', '.xml': 'application/xml', '.xsl': 'text/xsl', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf', '.wasm': 'application/wasm' };

/* ---------- rebuild when a source file changes ---------- */
const WATCHED = ['markdown', 'data', 'content/custom-pages'];
function signature() {
  const hash = crypto.createHash('md5');
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (!e.name.startsWith('.') && !p.endsWith('custom-pages/publications.html')) hash.update(p).update(fs.readFileSync(p));
    }
  };
  for (const d of WATCHED) if (fs.existsSync(path.join(SITE, d))) walk(path.join(SITE, d));
  return hash.digest('hex');
}
const build = () => new Promise((resolve) => {
  execFile(process.execPath, ['scripts/build-posts.js'], { cwd: SITE, env: { ...process.env, ORCID_OFFLINE: '1', NODE_ENV: 'production' }, maxBuffer: 1 << 24 }, (err, out, errOut) => {
    if (err) console.error('BUILD FAILED. The site shows the last good version.\n' + errOut);
    else {
      const warnings = errOut.split('\n').filter((l) => l && !l.includes('(offline build)')).join('\n');
      if (warnings) console.warn(warnings);
      console.log(`${new Date().toLocaleTimeString()}  site rebuilt`);
    }
    resolve(err ? errOut || err.message : null);
  });
});
let last = '';
let publishing = false;
async function tick() {
  try {
    const now = signature();
    if (!publishing && now !== last) { last = now; await build(); }
  } catch (e) { console.error(e.message); }
  setTimeout(tick, 1000);
}

/* ---------- static site, behaving like GitHub Pages ---------- */
function send(req, res, file, status = 200) {
  const stat = fs.statSync(file);
  const headers = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
  let start = 0; let end = stat.size - 1;
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  if (range && status === 200 && Number(range[1]) < stat.size) {
    start = Number(range[1]); if (range[2]) end = Math.min(Number(range[2]), end);
    status = 206; headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
  }
  headers['Content-Length'] = Math.max(0, end - start + 1);
  res.writeHead(status, headers);
  if (req.method === 'HEAD' || !stat.size) return res.end();
  fs.createReadStream(file, { start, end }).pipe(res);
}
const publisher = createPublisher({ site: SITE, build });
function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}
const server = http.createServer(async (req, res) => {
  try {
    if (!['127.0.0.1:8102', 'localhost:8102'].includes(req.headers.host)) { res.writeHead(403); return res.end(); }
    const url = decodeURIComponent(new URL(req.url, SITE_URL).pathname);
    if (url === '/api/publish') {
      // Only the editor page itself may look at or publish changes, not other web pages.
      if (req.headers['x-editor'] !== '1' || (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`)) return json(res, 403, { error: 'Forbidden' });
      if (publishing) return json(res, 409, { error: 'Already publishing. Please wait.' });
      publishing = true;
      const work = req.method === 'POST' ? publisher.publish() : publisher.status();
      work.then((r) => json(res, 200, r), (e) => json(res, 200, { ok: false, message: e.message }))
        .finally(() => { publishing = false; last = ''; });
      return;
    }
    if (url === '/admin') { res.writeHead(301, { Location: '/admin/' }); return res.end(); }
    // Editor files live in editor/; the editor shows existing pictures as /admin/media/...
    let base = SITE;
    let rel = url.replace(/^\/admin\/media\//, '/media/');
    if (rel.startsWith('/admin/vendor/')) { base = path.join(EDITOR, 'node_modules/decap-cms/dist'); rel = rel.slice('/admin/vendor'.length); }
    else if (rel.startsWith('/admin/')) { base = path.join(EDITOR, 'admin'); rel = rel.slice('/admin'.length); }
    // A local scratch page for trying designs. It sits outside the site folder, so it is never published.
    if (url === '/scratch') { res.writeHead(301, { Location: '/scratch/' }); return res.end(); }
    if (rel.startsWith('/scratch/')) { base = path.resolve(SITE, '..', 'design-tries'); rel = rel.slice('/scratch'.length); }
    // A local dashboard, also outside the site folder. It re-reads the site each time it is opened.
    if (url === '/dashboard') { res.writeHead(301, { Location: '/dashboard/' }); return res.end(); }
    if (rel.startsWith('/dashboard/')) {
      base = path.resolve(SITE, '..', 'dashboard'); rel = rel.slice('/dashboard'.length);
      const make = path.join(base, 'build.mjs');
      if (rel === '/' && fs.existsSync(make)) await new Promise((done) => execFile(process.execPath, [make], { env: { ...process.env, ADDRESS: `http://${req.headers.host}` } }, done));
    }
    let file = path.join(base, rel);
    const hidden = rel.split('/').some((p) => p.startsWith('.')) || (base === SITE && /^\/(node_modules|editor)(\/|$)/.test(rel));
    if (!hidden && (file === base || file.startsWith(base + path.sep)) && fs.existsSync(file)) {
      if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (fs.existsSync(file)) return send(req, res, file);
    }
    return send(req, res, path.join(SITE, '404.html'), 404);
  } catch (e) {
    res.writeHead(500); res.end('Server error');
  }
});

const openBrowser = () => { if (!process.env.NO_OPEN) spawn('open', [`${SITE_URL}/admin/`], { stdio: 'ignore' }); };
let decap;
const stop = () => { if (decap) decap.kill(); process.exit(0); };
['SIGINT', 'SIGTERM', 'SIGHUP'].forEach((s) => process.on(s, stop));

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { console.log('Something is already using port 8102, probably this editor in another window. Opening it.'); openBrowser(); process.exit(0); }
  throw e;
});
server.listen(8102, '127.0.0.1', async () => {
  console.log('Building the site...');
  last = signature();
  await build();
  decap = spawn(process.execPath, [path.join(EDITOR, 'node_modules/decap-server/dist/index.js')], {
    cwd: SITE, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '8081', BIND_HOST: '127.0.0.1', ORIGIN: SITE_URL, GIT_REPO_DIRECTORY: SITE, MODE: 'fs', LOG_LEVEL: 'warn' },
  });
  // Decap also looks for every existing picture in media/uploads and logs an error when it is
  // elsewhere. That is harmless, so keep it out of the window.
  const relay = (stream, out) => readline.createInterface({ input: stream }).on('line', (line) => {
    if (!(line.includes('"getMediaFile"') && line.includes('ENOENT'))) out.write(`${line}\n`);
  });
  relay(decap.stdout, process.stdout);
  relay(decap.stderr, process.stderr);
  decap.on('exit', (code) => { if (code) { console.error('The file server (decap-server) stopped. Is port 8081 in use?'); decap = null; stop(); } });
  console.log(`\nEditor:  ${SITE_URL}/admin/\nSite:    ${SITE_URL}/\nLeave this window open while editing. Press Control-C to stop.\n`);
  setTimeout(openBrowser, 800);
  tick();
});
