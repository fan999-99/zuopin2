const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

function openDb(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true, mode: 0o755 });
  fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true, mode: 0o755 });
  const file = path.join(dataDir, 'portfolio.sqlite');
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.exec(`
    CREATE TABLE IF NOT EXISTS works (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      type_label TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '[]',
      external_url TEXT NOT NULL DEFAULT '',
      play_url TEXT NOT NULL DEFAULT '',
      video_path TEXT NOT NULL DEFAULT '',
      cut INTEGER NOT NULL DEFAULT 0,
      extra_json TEXT NOT NULL DEFAULT '',
      published INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      work_id TEXT NOT NULL REFERENCES works(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      url TEXT NOT NULL,
      thumb_url TEXT NOT NULL,
      poster_url TEXT NOT NULL DEFAULT '',
      width INTEGER NOT NULL,
      height INTEGER NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      label TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_works_sort ON works(sort_order, id);
    CREATE INDEX IF NOT EXISTS idx_images_work ON images(work_id, role, sort_order);
  `);
  try { fs.chmodSync(file, 0o600); } catch { /* 权限不够时仍可运行 */ }
  return db;
}

module.exports = { openDb };
