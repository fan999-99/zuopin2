const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createApp } = require('../server/app');

const PASSWORD = 'test-password-123';
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

describe('fanwc api', { concurrency: 1 }, () => {
let server;
let base;
let dataDir;
let app;

function jar() {
  const cookies = new Map();
  return {
    take(res) {
      const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
      for (const line of list) {
        const pair = line.split(';')[0];
        const i = pair.indexOf('=');
        if (i > 0) cookies.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
      }
    },
    header() {
      return [...cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    },
    clear() { cookies.clear(); }
  };
}

async function api(pathname, opts = {}, cookies) {
  const headers = new Headers(opts.headers || {});
  if (cookies && cookies.header()) headers.set('cookie', cookies.header());
  if (opts.json !== undefined) {
    headers.set('content-type', 'application/json');
    opts.body = JSON.stringify(opts.json);
  }
  const res = await fetch(base + pathname, { ...opts, headers });
  if (cookies) cookies.take(res);
  const text = await res.text();
  let body = text;
  const ctype = res.headers.get('content-type') || '';
  if (ctype.includes('json') && text) body = JSON.parse(text);
  return { status: res.status, body, headers: res.headers };
}

before(async () => {
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fanwc-'));
  app = createApp({
    rootDir: path.join(__dirname, '..'),
    dataDir,
    adminPassword: PASSWORD,
    sessionSecret: 'test-secret-test-secret',
    production: false,
    loginMax: 5,
    loginWindowMs: 60_000,
    maxUploadBytes: 1024,
    scryptN: 1024
  });
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  if (app.closeDb) app.closeDb();
  fs.rmSync(dataDir, { recursive: true, force: true });
});

test('public site serves the existing page and seeded works', async () => {
  const home = await api('/');
  assert.equal(home.status, 200);
  assert.match(home.body, /樊文财/);
  assert.match(home.body, /site\.js/);
  assert.match(home.body, /app\.js/);
  assert.doesNotMatch(home.body, /src="data\.js"/);

  const poster = await api('/img/w/posters-01.webp');
  assert.equal(poster.status, 200);

  const works = await api('/api/works');
  assert.equal(works.status, 200);
  assert.equal(works.body.length, 13);
  assert.equal(works.body[0].id, 'monster-jazz');
  assert.equal(works.body[0].t, '怪物爵士');
  assert.equal(works.body[0].f, 'poster');
  assert.equal(works.body[0].imgs.length, 1);
  assert.equal(works.body[0].imgs[0].url, '/img/w/posters-01.webp');
  assert.equal(works.body[0].imgs[0].thumb, '/img/t/posters-01.webp');
  assert.equal(works.body[0].imgs[0].w, 1270);
  assert.ok(works.body[0].extra);
  assert.equal(works.body[0].extra.els.length, 8);
  assert.equal(works.body[0].extra.els[0].url, '/img/w/el-monster-jazz-01.webp');
  assert.equal(works.body[0].extra.so.url, '/img/w/social-monster-jazz.webp');

  const durian = works.body.find((w) => w.id === 'durian');
  assert.equal(durian.imgs.length, 3);
  assert.equal(durian.imgs[2].cap, '冻干榴莲');

  const people = works.body.find((w) => w.id === 'yuansu-people');
  assert.equal(people.cut, true);
  assert.equal(people.imgs.length, 5);

  const bose = works.body.find((w) => w.id === 'bose');
  assert.equal(bose.f, 'interactive');
  assert.equal(bose.video, '/video/bose.mp4');
  assert.equal(bose.url, 'https://fan999-99.github.io/ai/bose-jingjie/');
  assert.equal(bose.play, 'interactive/bose-anjing.html');
  assert.match(bose.imgs[0].poster, /interactive-bose-poster\.jpg$/);

  assert.deepEqual(works.body.slice(-3).map((w) => w.id), ['yuansu-jue', 'bose', 'fanta']);
  assert.equal(works.body.every((w) => w.published === undefined), true);

  const adminPage = await api('/admin');
  assert.equal(adminPage.status, 200);
  assert.match(adminPage.body, /登录/);
  assert.match(adminPage.body, /作品/);
});

test('drafts stay off the public site; admin CRUD, order, upload and rate limit work', async () => {
  const cookies = jar();
  const hidden = await api('/api/admin/works');
  assert.equal(hidden.status, 401);

  const badOrigin = await api('/api/admin/login', {
    method: 'POST',
    json: { password: PASSWORD },
    headers: { origin: 'https://evil.example' }
  });
  assert.equal(badOrigin.status, 403);

  const wrong = await api('/api/admin/login', { method: 'POST', json: { password: 'not-the-password' } }, cookies);
  assert.equal(wrong.status, 401);

  const ok = await api('/api/admin/login', { method: 'POST', json: { password: PASSWORD } }, cookies);
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get('set-cookie') || '', /HttpOnly/i);
  const me = await api('/api/admin/me', {}, cookies);
  assert.equal(me.status, 200);
  assert.equal(me.body.ok, true);

  const created = await api('/api/admin/works', {
    method: 'POST',
    json: {
      title: '测试海报',
      category: 'poster',
      type: '练习',
      year: '2026',
      description: '一张用来测试的海报。',
      tags: ['测试'],
      externalUrl: 'https://example.com/work',
      published: false
    }
  }, cookies);
  assert.equal(created.status, 201);
  const id = created.body.id;
  assert.equal(created.body.published, false);

  const pub = await api('/api/works');
  assert.equal(pub.body.some((w) => w.id === id), false);

  const listed = await api('/api/admin/works', {}, cookies);
  assert.equal(listed.body.some((w) => w.id === id), true);

  const patched = await api('/api/admin/works/' + id, {
    method: 'PATCH',
    json: { title: '测试海报改', published: true, cut: true }
  }, cookies);
  assert.equal(patched.status, 200);
  assert.equal(patched.body.title, '测试海报改');
  assert.equal(patched.body.published, true);
  assert.equal(patched.body.cut, true);

  const fd = new FormData();
  fd.append('role', 'cover');
  fd.append('file', new Blob([PNG], { type: 'image/png' }), 'dot.png');
  const up = await fetch(base + '/api/admin/works/' + id + '/images', {
    method: 'POST',
    body: fd,
    headers: { cookie: cookies.header() }
  });
  cookies.take(up);
  const upBody = await up.json();
  assert.equal(up.status, 201, JSON.stringify(upBody));
  assert.equal(upBody.role, 'cover');
  assert.match(upBody.url, /^\/uploads\/.+\.webp$/);
  assert.ok(upBody.w >= 1 && upBody.h >= 1);
  const file = await api(upBody.url);
  assert.equal(file.status, 200);
  assert.match(file.headers.get('content-type') || '', /image\/webp/);
  assert.ok(fs.existsSync(path.join(dataDir, 'uploads', path.basename(upBody.url))));

  const fd2 = new FormData();
  fd2.append('role', 'gallery');
  fd2.append('caption', '第二张');
  fd2.append('file', new Blob([PNG], { type: 'image/png' }), 'dot2.png');
  const up2 = await fetch(base + '/api/admin/works/' + id + '/images', {
    method: 'POST',
    body: fd2,
    headers: { cookie: cookies.header() }
  });
  assert.equal(up2.status, 201);
  const gallery = await up2.json();
  assert.equal(gallery.caption, '第二张');

  const shown = await api('/api/works');
  const row = shown.body.find((w) => w.id === id);
  assert.ok(row);
  assert.equal(row.t, '测试海报改');
  assert.equal(row.cut, true);
  assert.equal(row.imgs.length, 2);
  assert.equal(row.imgs[0].url, upBody.url);
  assert.equal(row.url, 'https://example.com/work');

  const junk = new FormData();
  junk.append('role', 'gallery');
  junk.append('file', new Blob(['hello'], { type: 'text/plain' }), 'a.txt');
  const badFile = await fetch(base + '/api/admin/works/' + id + '/images', {
    method: 'POST',
    body: junk,
    headers: { cookie: cookies.header() }
  });
  assert.equal(badFile.status, 400);

  const big = new FormData();
  big.append('role', 'gallery');
  big.append('file', new Blob([Buffer.alloc(2048)], { type: 'image/png' }), 'big.png');
  const tooBig = await fetch(base + '/api/admin/works/' + id + '/images', {
    method: 'POST',
    body: big,
    headers: { cookie: cookies.header() }
  });
  assert.equal(tooBig.status, 413);

  const ids = listed.body.map((w) => w.id);
  const from = ids.indexOf(id);
  assert.ok(from > 0);
  const neighbor = ids[from - 1];
  ids.splice(from, 1);
  ids.splice(from - 1, 0, id);
  const moved = await api('/api/admin/works/reorder', { method: 'POST', json: { ids } }, cookies);
  assert.equal(moved.status, 200);
  const again = await api('/api/admin/works', {}, cookies);
  const order = again.body.map((w) => w.id);
  assert.ok(order.indexOf(id) < order.indexOf(neighbor));

  const removedImg = await api('/api/admin/images/' + gallery.id, { method: 'DELETE' }, cookies);
  assert.equal(removedImg.status, 200);
  const afterImg = await api('/api/works');
  assert.equal(afterImg.body.find((w) => w.id === id).imgs.length, 1);

  const removed = await api('/api/admin/works/' + id, { method: 'DELETE' }, cookies);
  assert.equal(removed.status, 200);
  const after = await api('/api/works');
  assert.equal(after.body.some((w) => w.id === id), false);
  assert.equal(after.body.length, 13);
  assert.equal(fs.existsSync(path.join(dataDir, 'uploads', path.basename(upBody.url))), false);

  const out = await api('/api/admin/logout', { method: 'POST' }, cookies);
  assert.equal(out.status, 200);
  cookies.clear();
  const lockedOut = await api('/api/admin/works', {}, cookies);
  assert.equal(lockedOut.status, 401);

  for (let i = 0; i < 4; i++) {
    const fail = await api('/api/admin/login', { method: 'POST', json: { password: 'nope-nope-nope' } });
    assert.equal(fail.status, 401);
  }
  const limited = await api('/api/admin/login', { method: 'POST', json: { password: PASSWORD } });
  assert.equal(limited.status, 429);
});

test('seeding again does not duplicate or wipe edits', async () => {
  app.resetLoginLimits();
  const cookies = jar();
  await api('/api/admin/login', { method: 'POST', json: { password: PASSWORD } }, cookies);
  await api('/api/admin/works/monster-jazz', {
    method: 'PATCH',
    json: { title: '怪物爵士（已改）' }
  }, cookies);

  const second = createApp({
    rootDir: path.join(__dirname, '..'),
    dataDir,
    adminPassword: PASSWORD,
    sessionSecret: 'another-secret-value',
    production: false,
    scryptN: 1024
  });
  const srv = second.listen(0, '127.0.0.1');
  await new Promise((resolve) => srv.once('listening', resolve));
  const url = `http://127.0.0.1:${srv.address().port}/api/works`;
  const res = await fetch(url);
  const body = await res.json();
  await new Promise((resolve, reject) => srv.close((err) => (err ? reject(err) : resolve())));
  second.closeDb();

  assert.equal(body.length, 13);
  assert.equal(body[0].t, '怪物爵士（已改）');
});
});
