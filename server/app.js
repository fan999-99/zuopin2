const path = require('path');
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const { openDb } = require('./db');
const { seedIfEmpty } = require('./seed');
const { hashPassword, verifyPassword, createLimiter } = require('./auth');
const { saveImage, unlinkUpload } = require('./images');
const works = require('./works');

function createApp(opts) {
  const password = opts.adminPassword || '';
  const secret = opts.sessionSecret || '';
  if (password.length < 8) throw new Error('ADMIN_PASSWORD too short');
  if (secret.length < 16) throw new Error('SESSION_SECRET too short');

  const rootDir = opts.rootDir;
  const dataDir = opts.dataDir;
  const uploadDir = path.join(dataDir, 'uploads');
  const db = openDb(dataDir);
  seedIfEmpty(db, rootDir);
  const passwordHash = hashPassword(password, opts.scryptN || 16384);
  const limiter = createLimiter({
    max: opts.loginMax || 5,
    windowMs: opts.loginWindowMs || 10 * 60 * 1000
  });
  const maxUploadBytes = opts.maxUploadBytes || 8 * 1024 * 1024;
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxUploadBytes, files: 1 }
  });

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '1mb' }));
  app.use(session({
    name: 'fanwc.sid',
    secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: !!opts.production,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/'
    }
  }));

  function wrap(fn) {
    return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
  }

  function sameOrigin(req, res, next) {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
    const origin = req.get('origin');
    if (!origin) return next();
    let host = '';
    try { host = new URL(origin).host; } catch { return res.status(403).json({ error: '来源不对' }); }
    if (host !== req.get('host')) return res.status(403).json({ error: '来源不对' });
    next();
  }

  function requireAdmin(req, res, next) {
    if (req.session && req.session.admin) return next();
    res.status(401).json({ error: '请先登录' });
  }

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/works', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const list = works.loadWorks(db, { publishedOnly: true }).map(({ work, images }) => works.toPublic(work, images));
    res.json(list);
  });

  const admin = express.Router();
  admin.use(sameOrigin);
  admin.post('/login', wrap(async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'local';
    if (!limiter.allowed(ip)) return res.status(429).json({ error: '试太多次了，请 10 分钟后再来' });
    const given = req.body && typeof req.body.password === 'string' ? req.body.password : '';
    if (!verifyPassword(given, passwordHash)) {
      limiter.fail(ip);
      return res.status(401).json({ error: '密码不对' });
    }
    req.session.admin = true;
    req.session.save((err) => {
      if (err) return res.status(500).json({ error: '服务器出错了' });
      res.json({ ok: true });
    });
  }));
  admin.post('/logout', (req, res) => {
    const finish = () => {
      res.clearCookie('fanwc.sid', { path: '/' });
      res.json({ ok: true });
    };
    if (!req.session) return finish();
    req.session.destroy(() => finish());
  });
  admin.get('/me', (req, res) => {
    if (req.session && req.session.admin) return res.json({ ok: true });
    res.status(401).json({ error: '请先登录' });
  });

  admin.use(requireAdmin);
  admin.get('/works', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(works.loadWorks(db).map(({ work, images }) => works.toAdmin(work, images)));
  });
  admin.post('/works/reorder', (req, res) => {
    works.reorderWorks(db, req.body && req.body.ids);
    res.json({ ok: true });
  });
  admin.post('/works', (req, res) => {
    const created = works.createWork(db, req.body || {});
    res.status(201).json(works.toAdmin(created.work, created.images));
  });
  admin.get('/works/:id', (req, res) => {
    const found = works.getWork(db, req.params.id);
    if (!found) return res.status(404).json({ error: '没有这件作品' });
    res.json(works.toAdmin(found.work, found.images));
  });
  admin.patch('/works/:id', (req, res) => {
    const updated = works.updateWork(db, req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: '没有这件作品' });
    res.json(works.toAdmin(updated.work, updated.images));
  });
  admin.delete('/works/:id', (req, res) => {
    const ok = works.deleteWork(db, uploadDir, req.params.id, unlinkUpload);
    if (!ok) return res.status(404).json({ error: '没有这件作品' });
    res.json({ ok: true });
  });
  admin.post('/works/:id/images/reorder', (req, res) => {
    const updated = works.reorderGallery(db, req.params.id, req.body && req.body.ids);
    if (!updated) return res.status(404).json({ error: '没有这件作品' });
    res.json(works.toAdmin(updated.work, updated.images));
  });
  admin.post('/works/:id/images', (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err && err.code === 'LIMIT_FILE_SIZE') {
        err.status = 413;
        err.publicMessage = '图片太大，单张请小于 8MB';
      }
      next(err);
    });
  }, wrap(async (req, res) => {
    if (!works.getWork(db, req.params.id)) return res.status(404).json({ error: '没有这件作品' });
    if (!req.file) return res.status(400).json({ error: '请选择图片' });
    const role = req.body && req.body.role === 'cover' ? 'cover' : (req.body && req.body.role === 'gallery' ? 'gallery' : '');
    if (!role) return res.status(400).json({ error: '请选择封面或更多画面' });
    const file = await saveImage(req.file.buffer, uploadDir);
    if (role === 'cover') works.replaceCover(db, uploadDir, req.params.id, unlinkUpload);
    const image = works.addImage(db, req.params.id, {
      role,
      caption: req.body.caption || '',
      file
    });
    res.status(201).json(works.imageJson(image));
  }));
  admin.patch('/images/:imageId', (req, res) => {
    const image = works.updateCaption(db, req.params.imageId, req.body && req.body.caption);
    if (!image) return res.status(404).json({ error: '没有这张图' });
    res.json(works.imageJson(image));
  });
  admin.delete('/images/:imageId', (req, res) => {
    const image = works.deleteImage(db, uploadDir, req.params.imageId, unlinkUpload);
    if (!image) return res.status(404).json({ error: '没有这张图' });
    res.json({ ok: true });
  });
  app.use('/api/admin', admin);

  app.use('/uploads', express.static(uploadDir, {
    index: false,
    fallthrough: false,
    maxAge: opts.production ? '30d' : 0
  }));

  const sendPage = (file) => (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(path.join(rootDir, file));
  };
  app.get('/', sendPage('index.html'));
  app.get(['/admin', '/admin/'], sendPage(path.join('admin', 'index.html')));

  const publicFiles = express.static(rootDir, {
    index: false,
    dotfiles: 'ignore',
    maxAge: opts.production ? '7d' : 0
  });
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const ok = /^\/(app\.js|site\.js)$/.test(req.path)
      || /^\/(img|video|fonts|interactive|admin)\//.test(req.path);
    if (!ok) return next();
    return publicFiles(req, res, next);
  });

  app.use((req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: '没有这个接口' });
    res.status(404).type('text/plain; charset=utf-8').send('没有这个页面');
  });

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(err);
    const message = err.publicMessage || (status >= 500 ? '服务器出错了' : (err.message || '没有成功'));
    if (req.path.startsWith('/api/') || (req.originalUrl || '').startsWith('/api/')) {
      return res.status(status).json({ error: message });
    }
    res.status(status).type('text/plain; charset=utf-8').send(message);
  });

  app.closeDb = () => {
    try { db.close(); } catch { /* already closed */ }
  };
  app.resetLoginLimits = () => limiter.reset();
  return app;
}

module.exports = { createApp };
