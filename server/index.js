const path = require('path');
const { loadEnv } = require('./env');
const { createApp } = require('./app');

loadEnv(path.join(__dirname, '..', '.env'));

const password = process.env.ADMIN_PASSWORD || '';
const secret = process.env.SESSION_SECRET || '';
if (password.length < 8) {
  console.error('请在 .env 里设置 ADMIN_PASSWORD（至少 8 位）');
  process.exit(1);
}
if (secret.length < 16) {
  console.error('请在 .env 里设置 SESSION_SECRET（至少 16 位随机字符串）');
  process.exit(1);
}

const dataDir = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const app = createApp({
  rootDir: path.join(__dirname, '..'),
  dataDir,
  adminPassword: password,
  sessionSecret: secret,
  production: process.env.NODE_ENV === 'production'
});

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const server = app.listen(port, host, () => {
  console.log(`FAN 作品集已启动 http://${host}:${port}`);
  console.log(`后台 http://${host}:${port}/admin`);
});

function shutdown() {
  server.close(() => {
    app.closeDb();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
