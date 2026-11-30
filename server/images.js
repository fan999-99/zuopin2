const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

sharp.cache(false);
sharp.concurrency(1);

function unlinkUpload(uploadDir, url) {
  if (!url || !url.startsWith('/uploads/')) return;
  const base = path.basename(url);
  if (base !== url.slice('/uploads/'.length)) return;
  const full = path.join(uploadDir, base);
  if (full !== path.join(uploadDir, base)) return;
  if (fs.existsSync(full)) fs.unlinkSync(full);
}

async function saveImage(buf, uploadDir) {
  const id = crypto.randomBytes(16).toString('hex');
  const largeName = `${id}.webp`;
  const thumbName = `${id}-t.webp`;
  const largePath = path.join(uploadDir, largeName);
  const thumbPath = path.join(uploadDir, thumbName);
  try {
    const input = sharp(buf, { animated: false, limitInputPixels: 40_000_000, failOn: 'error' }).rotate();
    const meta = await input.clone()
      .resize({ width: 1600, height: 2400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(largePath);
    await input.clone()
      .resize({ width: 720, height: 1080, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(thumbPath);
    return { url: `/uploads/${largeName}`, thumb: `/uploads/${thumbName}`, w: meta.width, h: meta.height };
  } catch {
    for (const file of [largePath, thumbPath]) {
      try { if (fs.existsSync(file)) fs.unlinkSync(file); } catch { /* ignore */ }
    }
    const err = new Error('请上传 jpg、png 或 webp 图片');
    err.status = 400;
    throw err;
  }
}

module.exports = { unlinkUpload, saveImage };
