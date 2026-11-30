const CATEGORIES = new Set(['poster', 'illust', 'ecom', 'interactive']);

function bad(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

function clip(value, max) {
  return String(value ?? '').trim().slice(0, max);
}

function cleanTags(tags) {
  const list = Array.isArray(tags) ? tags : String(tags || '').split(/[,，]/);
  return list.map((tag) => clip(tag, 24)).filter(Boolean).slice(0, 12);
}

function cleanLink(value) {
  const link = clip(value, 500);
  if (!link) return '';
  if (/^(javascript|data):/i.test(link)) throw bad('链接不安全');
  if (/^https?:\/\//i.test(link)) return link;
  if ((link.startsWith('/') || /^[a-z0-9._/-]+$/i.test(link)) && !link.includes('..')) return link;
  throw bad('链接请填写 http(s) 地址，或站内相对路径');
}

function cleanVideo(value) {
  const link = cleanLink(value);
  if (!link) return '';
  if (/^https?:\/\//i.test(link) || link.startsWith('/video/')) return link;
  if (link.startsWith('video/')) return `/${link}`;
  throw bad('视频请填站内 /video/ 路径，或 http(s) 地址');
}

function idOk(id) {
  return typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,80}$/.test(id);
}

function loadImages(db, workId) {
  return db.prepare('SELECT * FROM images WHERE work_id = ? ORDER BY sort_order ASC, id ASC').all(workId);
}

function loadWorks(db, { publishedOnly = false } = {}) {
  const sql = publishedOnly
    ? 'SELECT * FROM works WHERE published = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM works ORDER BY sort_order ASC, id ASC';
  const works = db.prepare(sql).all();
  const images = db.prepare('SELECT * FROM images ORDER BY sort_order ASC, id ASC').all();
  const byWork = new Map();
  for (const image of images) {
    if (!byWork.has(image.work_id)) byWork.set(image.work_id, []);
    byWork.get(image.work_id).push(image);
  }
  return works.map((work) => ({ work, images: byWork.get(work.id) || [] }));
}

function mapPicture(image) {
  const picture = {
    url: image.url,
    thumb: image.thumb_url || image.url,
    w: image.width,
    h: image.height,
    cap: image.caption || ''
  };
  if (image.poster_url) picture.poster = image.poster_url;
  return picture;
}

function toPublic(work, images) {
  const covers = images.filter((image) => image.role === 'cover');
  const gallery = images.filter((image) => image.role === 'gallery');
  const out = {
    id: work.id,
    t: work.title,
    type: work.type_label,
    year: work.year,
    f: work.category,
    desc: work.description,
    tags: JSON.parse(work.tags || '[]'),
    imgs: [...covers, ...gallery].map(mapPicture),
    cut: !!work.cut
  };
  if (work.video_path) out.video = work.video_path;
  if (work.external_url) out.url = work.external_url;
  if (work.play_url) out.play = work.play_url;
  if (work.extra_json) {
    const extra = JSON.parse(work.extra_json);
    const els = images.filter((image) => image.role === 'element');
    const social = images.find((image) => image.role === 'social');
    if (extra && els.length && social) {
      out.extra = {
        pal: extra.pal || [],
        cr: extra.cr || '',
        els: els.map((image) => ({
          url: image.url,
          thumb: image.thumb_url || image.url,
          w: image.width,
          h: image.height,
          l: image.label || ''
        })),
        so: { url: social.url, w: social.width, h: social.height }
      };
    }
  }
  return out;
}

function toAdmin(work, images) {
  const pictures = images
    .filter((image) => image.role === 'cover' || image.role === 'gallery')
    .sort((a, b) => {
      if (a.role !== b.role) return a.role === 'cover' ? -1 : 1;
      return a.sort_order - b.sort_order || a.id - b.id;
    });
  return {
    id: work.id,
    title: work.title,
    category: work.category,
    type: work.type_label,
    year: work.year,
    description: work.description,
    tags: JSON.parse(work.tags || '[]'),
    externalUrl: work.external_url,
    playUrl: work.play_url,
    videoPath: work.video_path,
    cut: !!work.cut,
    published: !!work.published,
    sort: work.sort_order,
    hasExtra: !!work.extra_json,
    images: pictures.map((image) => ({
      id: image.id,
      role: image.role,
      url: image.url,
      thumb: image.thumb_url || image.url,
      w: image.width,
      h: image.height,
      caption: image.caption || ''
    })),
    createdAt: work.created_at,
    updatedAt: work.updated_at
  };
}

function getWork(db, id) {
  if (!idOk(id)) return null;
  const work = db.prepare('SELECT * FROM works WHERE id = ?').get(id);
  if (!work) return null;
  return { work, images: loadImages(db, id) };
}

function fieldsFrom(body, { creating }) {
  const title = body.title !== undefined || creating ? clip(body.title, 120) : undefined;
  if (creating && !title) throw bad('请填写标题');
  if (title !== undefined && !title) throw bad('请填写标题');
  let category;
  if (body.category !== undefined || creating) {
    category = clip(body.category, 32);
    if (!CATEGORIES.has(category)) throw bad('请选择分区');
  }
  const next = {};
  if (title !== undefined) next.title = title;
  if (category !== undefined) next.category = category;
  if (body.type !== undefined || creating) next.type_label = clip(body.type, 60);
  if (body.year !== undefined || creating) next.year = clip(body.year, 20);
  if (body.description !== undefined || creating) next.description = clip(body.description, 20000);
  if (body.tags !== undefined || creating) next.tags = JSON.stringify(cleanTags(body.tags));
  if (body.externalUrl !== undefined || creating) next.external_url = cleanLink(body.externalUrl);
  if (body.playUrl !== undefined || creating) next.play_url = cleanLink(body.playUrl);
  if (body.videoPath !== undefined || creating) next.video_path = cleanVideo(body.videoPath);
  if (body.cut !== undefined || creating) next.cut = body.cut ? 1 : 0;
  if (body.published !== undefined || creating) next.published = body.published ? 1 : 0;
  return next;
}

function createWork(db, body) {
  const crypto = require('crypto');
  const fields = fieldsFrom(body, { creating: true });
  const id = 'w' + crypto.randomBytes(4).toString('hex');
  const now = new Date().toISOString();
  const sort = db.prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM works').get().n;
  db.prepare(`
    INSERT INTO works (
      id, title, category, type_label, year, description, tags,
      external_url, play_url, video_path, cut, extra_json, published,
      sort_order, created_at, updated_at
    ) VALUES (
      @id, @title, @category, @type_label, @year, @description, @tags,
      @external_url, @play_url, @video_path, @cut, '', @published,
      @sort_order, @created_at, @updated_at
    )
  `).run({
    id,
    sort_order: sort,
    created_at: now,
    updated_at: now,
    ...fields
  });
  return getWork(db, id);
}

function updateWork(db, id, body) {
  const current = getWork(db, id);
  if (!current) return null;
  const fields = fieldsFrom(body, { creating: false });
  const keys = Object.keys(fields);
  if (!keys.length) return current;
  const sets = keys.map((key) => `${key} = @${key}`).join(', ');
  db.prepare(`UPDATE works SET ${sets}, updated_at = @updated_at WHERE id = @id`).run({
    ...fields,
    updated_at: new Date().toISOString(),
    id
  });
  return getWork(db, id);
}

function deleteWork(db, uploadDir, id, unlinkUpload) {
  const current = getWork(db, id);
  if (!current) return false;
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM images WHERE work_id = ?').run(id);
    db.prepare('DELETE FROM works WHERE id = ?').run(id);
  });
  tx();
  for (const image of current.images) {
    unlinkUpload(uploadDir, image.url);
    unlinkUpload(uploadDir, image.thumb_url);
  }
  return true;
}

function reorderWorks(db, ids) {
  if (!Array.isArray(ids) || ids.some((id) => !idOk(id))) throw bad('排序数据不对');
  const rows = db.prepare('SELECT id FROM works').all().map((row) => row.id);
  const unique = new Set(ids);
  if (unique.size !== ids.length || unique.size !== rows.length || rows.some((id) => !unique.has(id))) {
    throw bad('排序数据不对');
  }
  const stmt = db.prepare('UPDATE works SET sort_order = ? WHERE id = ?');
  db.transaction(() => {
    ids.forEach((id, index) => stmt.run(index, id));
  })();
}

function addImage(db, workId, { role, caption, file }) {
  const current = getWork(db, workId);
  if (!current) return null;
  if (role !== 'cover' && role !== 'gallery') throw bad('请选择封面或更多画面');
  const pictures = current.images.filter((image) => image.role === 'cover' || image.role === 'gallery');
  if (pictures.length >= 40) throw bad('画面太多了，一件作品最多 40 张');
  const sort = role === 'cover'
    ? 0
    : (current.images.filter((image) => image.role === 'gallery').reduce((max, image) => Math.max(max, image.sort_order), -1) + 1);
  const info = db.prepare(`
    INSERT INTO images (work_id, role, url, thumb_url, poster_url, width, height, caption, label, sort_order)
    VALUES (@work_id, @role, @url, @thumb_url, '', @width, @height, @caption, '', @sort_order)
  `).run({
    work_id: workId,
    role,
    url: file.url,
    thumb_url: file.thumb,
    width: file.w,
    height: file.h,
    caption: clip(caption, 80),
    sort_order: sort
  });
  return db.prepare('SELECT * FROM images WHERE id = ?').get(info.lastInsertRowid);
}

function replaceCover(db, uploadDir, workId, unlinkUpload) {
  const old = db.prepare(`SELECT * FROM images WHERE work_id = ? AND role = 'cover'`).all(workId);
  db.prepare(`DELETE FROM images WHERE work_id = ? AND role = 'cover'`).run(workId);
  for (const image of old) {
    unlinkUpload(uploadDir, image.url);
    unlinkUpload(uploadDir, image.thumb_url);
  }
}

function deleteImage(db, uploadDir, imageId, unlinkUpload) {
  const id = Number(imageId);
  if (!Number.isInteger(id)) return null;
  const image = db.prepare('SELECT * FROM images WHERE id = ?').get(id);
  if (!image || (image.role !== 'cover' && image.role !== 'gallery')) return null;
  db.prepare('DELETE FROM images WHERE id = ?').run(id);
  unlinkUpload(uploadDir, image.url);
  unlinkUpload(uploadDir, image.thumb_url);
  return image;
}

function updateCaption(db, imageId, caption) {
  const id = Number(imageId);
  if (!Number.isInteger(id)) return null;
  const image = db.prepare('SELECT * FROM images WHERE id = ?').get(id);
  if (!image || (image.role !== 'cover' && image.role !== 'gallery')) return null;
  db.prepare('UPDATE images SET caption = ? WHERE id = ?').run(clip(caption, 80), id);
  return db.prepare('SELECT * FROM images WHERE id = ?').get(id);
}

function reorderGallery(db, workId, ids) {
  const current = getWork(db, workId);
  if (!current) return null;
  const gallery = current.images.filter((image) => image.role === 'gallery');
  const wanted = (ids || []).map(Number);
  if (wanted.some((id) => !Number.isInteger(id))) throw bad('排序数据不对');
  const have = gallery.map((image) => image.id);
  const unique = new Set(wanted);
  if (unique.size !== wanted.length || unique.size !== have.length || have.some((id) => !unique.has(id))) {
    throw bad('排序数据不对');
  }
  const stmt = db.prepare('UPDATE images SET sort_order = ? WHERE id = ? AND work_id = ?');
  db.transaction(() => {
    wanted.forEach((id, index) => stmt.run(index, id, workId));
  })();
  return getWork(db, workId);
}

function imageJson(image) {
  return {
    id: image.id,
    role: image.role,
    url: image.url,
    thumb: image.thumb_url || image.url,
    w: image.width,
    h: image.height,
    caption: image.caption || ''
  };
}

module.exports = {
  CATEGORIES,
  loadWorks,
  toPublic,
  toAdmin,
  getWork,
  createWork,
  updateWork,
  deleteWork,
  reorderWorks,
  addImage,
  replaceCover,
  deleteImage,
  updateCaption,
  reorderGallery,
  imageJson
};
