const fs = require('fs');
const path = require('path');
const vm = require('vm');

const CATEGORIES = new Set(['poster', 'illust', 'ecom', 'interactive']);

function loadLegacy(rootDir) {
  const file = path.join(rootDir, 'data.js');
  const code = fs.readFileSync(file, 'utf8');
  const sandbox = {};
  vm.runInNewContext(code, sandbox, { filename: 'data.js' });
  if (!Array.isArray(sandbox.WORKS) || !sandbox.EXTRA) {
    throw new Error('data.js 没有导出作品数据');
  }
  return sandbox;
}

function posterFor(rootDir, key) {
  const rel = path.join('img', 'w', `${key}.jpg`);
  return fs.existsSync(path.join(rootDir, rel)) ? `/img/w/${key}.jpg` : '';
}

function videoPath(value) {
  if (!value) return '';
  if (/^https?:\/\//i.test(value) || value.startsWith('/')) return value;
  return `/${value}`;
}

function seedIfEmpty(db, rootDir) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM works').get().n;
  if (count > 0) return { seeded: false, count };
  const { WORKS, EXTRA } = loadLegacy(rootDir);
  const now = new Date().toISOString();
  const insertWork = db.prepare(`
    INSERT INTO works (
      id, title, category, type_label, year, description, tags,
      external_url, play_url, video_path, cut, extra_json, published,
      sort_order, created_at, updated_at
    ) VALUES (
      @id, @title, @category, @type_label, @year, @description, @tags,
      @external_url, @play_url, @video_path, @cut, @extra_json, 1,
      @sort_order, @created_at, @updated_at
    )
  `);
  const insertImage = db.prepare(`
    INSERT INTO images (
      work_id, role, url, thumb_url, poster_url, width, height, caption, label, sort_order
    ) VALUES (
      @work_id, @role, @url, @thumb_url, @poster_url, @width, @height, @caption, @label, @sort_order
    )
  `);

  const tx = db.transaction(() => {
    WORKS.forEach((work, index) => {
      if (!CATEGORIES.has(work.f)) throw new Error(`未知分区：${work.id} ${work.f}`);
      const extra = EXTRA[work.id];
      insertWork.run({
        id: work.id,
        title: work.t,
        category: work.f,
        type_label: work.type || '',
        year: work.year || '',
        description: work.desc || '',
        tags: JSON.stringify(work.tags || []),
        external_url: work.url || '',
        play_url: work.play || '',
        video_path: videoPath(work.video),
        cut: work.cut ? 1 : 0,
        extra_json: extra ? JSON.stringify({ pal: extra.pal || [], cr: extra.cr || '' }) : '',
        sort_order: index,
        created_at: now,
        updated_at: now
      });
      (work.imgs || []).forEach((im, i) => {
        insertImage.run({
          work_id: work.id,
          role: i === 0 ? 'cover' : 'gallery',
          url: `/img/w/${im.k}.webp`,
          thumb_url: `/img/t/${im.k}.webp`,
          poster_url: posterFor(rootDir, im.k),
          width: im.w,
          height: im.h,
          caption: im.cap || '',
          label: '',
          sort_order: i
        });
      });
      if (!extra) return;
      (extra.els || []).forEach((el, i) => {
        insertImage.run({
          work_id: work.id,
          role: 'element',
          url: `/img/w/${el.k}.webp`,
          thumb_url: `/img/t/${el.k}.webp`,
          poster_url: '',
          width: el.w,
          height: el.h,
          caption: '',
          label: el.l || '',
          sort_order: i
        });
      });
      if (extra.so) {
        insertImage.run({
          work_id: work.id,
          role: 'social',
          url: `/img/w/${extra.so.k}.webp`,
          thumb_url: `/img/t/${extra.so.k}.webp`,
          poster_url: '',
          width: extra.so.w,
          height: extra.so.h,
          caption: '',
          label: '',
          sort_order: 0
        });
      }
    });
  });
  tx();
  return { seeded: true, count: WORKS.length };
}

module.exports = { seedIfEmpty, loadLegacy };
