import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { createStaticServer, ROOT } from '../scripts/serve.mjs';

const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');

function rawRequest(port, path, method = 'GET') {
  return new Promise((resolvePromise, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path, method }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolvePromise({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString('utf8'),
      }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('backup archive and legacy single-file build are preserved', () => {
  const zip = readFileSync(resolve(ROOT, 'grand-prix-3d-project.zip'));
  assert.equal(zip.subarray(0, 4).toString('hex'), '504b0304', 'original ZIP must remain a valid archive');
  const legacyPath = resolve(ROOT, 'legacy/grand-prix-3d.single-file.html');
  const legacy = statSync(legacyPath);
  assert.equal(legacy.size, 85150, 'legacy build must remain unchanged');
  assert.match(readFileSync(legacyPath, 'utf8'), /<title>Grand Prix 3D<\/title>/i);
});

test('index uses local browser assets and contains the required UI controls', () => {
  const html = read('index.html');
  assert.match(html, /<script src="vendor\/three\.min\.js"><\/script>/);
  assert.doesNotMatch(html, /cdnjs\.cloudflare\.com|https?:\/\/[^"']+\.js/);
  for (const id of ['hq', 'hqr', 'ht', 'menu', 'pad', 'pz', 'pit', 'msg', 'boot-error']) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
  assert.match(html, /viewport-fit=cover/);
});

test('core regression guards in main.js are present', () => {
  const js = read('js/main.js');
  assert.equal((js.match(/\$\('go'\)\.onclick=/g) || []).length, 1, 'race start handler must be registered once');
  assert.match(js, /pitT>1\.2&&!pitDone/, 'pit service must count one stop even on the same compound');
  assert.match(js, /function togglePause\(\)/, 'pause must close a pit modal before pausing');
  assert.match(js, /if\(v&&pitOpen\(\)\)closePit\(\)/, 'opening pause must close the pit modal');
  assert.match(js, /if\(e\.code==='Escape'&&!e\.repeat\)togglePause\(\)/, 'Escape must use the coordinated pause toggle');
  assert.match(js, /if\(state!=='menu'&&compactHud\(\)\)/, 'hidden HUD must not update on every frame');
  assert.doesNotMatch(js, /buildCarOld|carOld/, 'unused legacy car builder copy must be gone');
  assert.match(js, /matchMedia\('\(pointer:coarse\)'\)\.matches\?0:2/, 'coarse pointers default to the mobile quality tier');
  assert.match(js, /getBoundingClientRect\(\)/, 'touch layout must account for the safe-area pad');
});

test('static server serves only browser files and rejects unsafe requests', async () => {
  const server = createStaticServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    const index = await rawRequest(port, '/');
    assert.equal(index.status, 200);
    assert.match(index.headers['content-type'], /text\/html/);
    assert.match(index.body, /Grand Prix 3D/);

    const game = await rawRequest(port, '/js/main.js');
    assert.equal(game.status, 200);
    assert.match(game.headers['content-type'], /javascript/);
    assert.match(game.body, /WebGLRenderer/);

    const three = await rawRequest(port, '/vendor/three.min.js');
    assert.equal(three.status, 200);
    assert.ok(three.body.length > 100000);

    const head = await rawRequest(port, '/css/styles.css', 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.body, '');

    for (const privatePath of ['/README.md', '/grand-prix-3d-project.zip', '/package.json', '/scripts/serve.mjs']) {
      assert.equal((await rawRequest(port, privatePath)).status, 404, `${privatePath} must not be public`);
    }
    assert.equal((await rawRequest(port, '/%2e%2e/package.json')).status, 404, 'encoded traversal must be rejected');
    assert.equal((await rawRequest(port, '/js/..%2fpackage.json')).status, 404, 'nested traversal must be rejected');
    assert.equal((await rawRequest(port, '/', 'POST')).status, 405, 'writes must not be accepted');
  } finally {
    await new Promise((r) => server.close(r));
  }
});
