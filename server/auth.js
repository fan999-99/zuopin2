const crypto = require('crypto');

function hashPassword(password, N = 16384) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, 32, { N, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
  return `scrypt$${N}$${salt.toString('hex')}$${key.toString('hex')}`;
}

function verifyPassword(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 4 || parts[0] !== 'scrypt') return false;
  const N = Number(parts[1]);
  if (!Number.isInteger(N) || N < 2) return false;
  const salt = Buffer.from(parts[2], 'hex');
  const expect = Buffer.from(parts[3], 'hex');
  const key = crypto.scryptSync(password, salt, expect.length, { N, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
  if (key.length !== expect.length) return false;
  return crypto.timingSafeEqual(key, expect);
}

function createLimiter({ max = 5, windowMs = 10 * 60 * 1000 } = {}) {
  const hits = new Map();
  function row(ip) {
    const now = Date.now();
    let item = hits.get(ip);
    if (!item || now - item.start > windowMs) {
      item = { fails: 0, start: now };
      hits.set(ip, item);
    }
    return item;
  }
  return {
    allowed(ip) {
      return row(ip).fails < max;
    },
    fail(ip) {
      row(ip).fails += 1;
    },
    reset() {
      hits.clear();
    }
  };
}

module.exports = { hashPassword, verifyPassword, createLimiter };
